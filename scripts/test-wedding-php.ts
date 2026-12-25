import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sealMessage, openMessage } from "../api/_weddingSecurity.ts";

const root = mkdtempSync(join(tmpdir(), "wedding-php-test-"));
const admin = join(root, "bns/admin");
mkdirSync(admin, { recursive: true });
mkdirSync(join(root, "bns/include"), { recursive: true });
const key = randomBytes(32);
writeFileSync(join(admin, "customer_wedding_config.php"), `<?php define('WEDDING_PORTAL_SECRET', '${key.toString("base64")}');\n`);
copyFileSync(new URL("../server/godohosting/customer_wedding_api.php", import.meta.url), join(admin, "customer_wedding_api.php"));
copyFileSync(new URL("../server/godohosting/customer_wedding_crypto.php", import.meta.url), join(admin, "customer_wedding_crypto.php"));
function row(id: number, bride: string, bphone: string, date = "2027-05-22") {
 const r: any = { mst_seq: id, dtl_seq: id + 100, cust_seq: id + 200, play_date: date, contract_date: "2026-12-25", play_time: "12:00", play_space: "가상 예식장", play_group: "재즈 3중주 + 사회", order_name: "개인", groom_name: `가상신랑${id}`, groom_tel: "01011112222", bride_name: bride, bride_tel: bphone, emcee_last_check: "Y", cust_last_check: "N" };
 for (let i = 1; i <= 12; i++) r[`instrument${String(i).padStart(2, "0")}`] = i === 12 ? "김민수 사회" : "";
 return r;
}
let rows = [row(1, "가상신부A", "010-3333-4444"), row(2, "동일고객", "01055556666"), row(3, "동일고객", "01077776666", "2027-05-23"), row(4, "날짜중복", "01012348888"), row(5, "날짜중복", "01056788888"), { ...row(6, "취소고객", "01011119999"), play_time: "(취소) 12:00" }];
const dataFile = join(root, "data.json");
writeFileSync(dataFile, JSON.stringify(rows));
writeFileSync(join(root, "bns/include/DBConfig.inc.php"), `<?php
class WPTestResult { public $rows; public $index=0; function __construct($rows){$this->rows=$rows;} }
function mysql_real_escape_string($s){ return addslashes($s); }
function mysql_query($sql){
 if(strpos($sql,'SET NAMES')===0) return true;
 $rows=json_decode(file_get_contents('${dataFile}'),true); $selected=array();
 preg_match("/REPLACE\\(TRIM\\(c.groom_name\\),' ',' '\\)/",$sql,$unused);
 $name=null; if(preg_match("/REPLACE\\(TRIM\\(c.groom_name\\),' ',''\\)='((?:\\\\.|[^'])*)'/",$sql,$m)) $name=stripslashes($m[1]);
 foreach($rows as $r){
  if(strpos($r['play_time'],'(취소)')!==false)continue;
  if($name!==null && str_replace(' ','',$r['groom_name'])!==$name && str_replace(' ','',$r['bride_name'])!==$name)continue;
  $ok=true; foreach(array('m.mst_seq'=>'mst_seq','d.dtl_seq'=>'dtl_seq','c.cust_seq'=>'cust_seq')as$col=>$field){if(preg_match('/'.preg_quote($col,'/').'=([0-9]+)/',$sql,$m)&&$r[$field]!=(int)$m[1])$ok=false;}
  if($ok)$selected[]=$r;
 }
 return new WPTestResult($selected);
}
function mysql_fetch_assoc($result){if($result->index>=count($result->rows))return false;return $result->rows[$result->index++];}
`);
const port = 18867;
const pure = process.env.WEDDING_PURE_PHP_TEST === "1";
const options = pure ? ["-d", "disable_functions=openssl_encrypt,openssl_decrypt,openssl_random_pseudo_bytes"] : [];
const server = process.env.WEDDING_PHP_CGI
 ? spawn(process.execPath, [new URL("./wedding-php-cgi-runner.cjs", import.meta.url).pathname, root, String(port)], { stdio: "ignore" })
 : spawn("php", [...options, "-S", `127.0.0.1:${port}`, "-t", root], { stdio: "ignore" });
const url = `http://127.0.0.1:${port}/bns/admin/customer_wedding_api.php`;
const sent = (body: object) => sealMessage({ timestamp: Math.floor(Date.now() / 1000), nonce: randomBytes(16).toString("hex"), ...body }, key, "request");
async function post(message: object) { return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message) }); }
async function request(body: object) {
 const response = await post(sent(body));
 const raw = await response.text();
 assert.ok(!raw.includes("가상신부"));
 return openMessage(JSON.parse(raw), key, "response") as any;
}
const login = (name: string, pin: string, date = "") => request({ action: "login", name, pin, date, clientKey: randomBytes(32).toString("hex") });
try {
 for (let i=0; i<30; i++) { try { await fetch(url); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
 assert.equal((await fetch(url)).status, 405);
 assert.equal((await post({ action: "login", name: "ガイド", pin: "3425" })).status, 403);
 const tampered = sent({ action: "read", proof: "invalid-connection-probe" });
 tampered.body = "invalid";
 const rejected = await (await post(tampered)).json() as any;
 assert.equal(rejected.stage, "MAC");
 assert.ok(!("diagnostic" in rejected));
 const macKey = createHmac("sha256", key).update("request-mac").digest();
 for (const [body, stage] of [["****", "BODY_BASE64"], [Buffer.from("short").toString("base64"), "BODY_CIPHER"]]) {
  const malformed = sent({ action: "read", proof: "invalid-connection-probe" });
  malformed.body = body;
  malformed.mac = createHmac("sha256", macKey).update(`v1|request|${malformed.iv}|${body}`).digest("hex");
  const diagnostic = await (await post(malformed)).json() as any;
  assert.equal(diagnostic.build, "20261225-r7");
  assert.equal(diagnostic.stage, stage);
  assert.equal(diagnostic.diagnostic.encryptSelfTest, true);
  assert.equal(diagnostic.diagnostic.decryptSelfTest, true);
  assert.equal(diagnostic.diagnostic.inlineEnabled, false);
  assert.ok(!JSON.stringify(diagnostic).includes(key.toString("base64")));
 }
 const good = await login("가상신부A", "4444");
 assert.equal(good.code, "OK");
 assert.equal(good.reservation.brideName, "가상신부A");
 assert.equal(good.reservation.contractDate, "2026-12-25");
 assert.equal(good.reservation.companyEmceeChecked, true);
 assert.equal(good.reservation.companyFinalCallDone, false);
 assert.equal(good.reservation.hasEmcee, true);
 assert.ok(!("bride_tel" in good.reservation));
 assert.equal((await login("가상신랑1", "2222")).code, "OK");
 assert.equal((await login("가상신부A", "2222")).code, "AUTH");
 assert.equal((await login("가상신부A", "3425")).code, "AUTH");
 assert.equal((await login("없는고객", "4444")).code, "AUTH");
 assert.equal((await login("동일고객", "6666")).code, "DATE_REQUIRED");
 assert.equal((await login("동일고객", "6666", "2027-05-23")).reservation.groomName, "가상신랑3");
 assert.equal((await login("날짜중복", "8888", "2027-05-22")).code, "COLLISION");
 assert.equal((await login("취소고객", "9999")).code, "AUTH");
 assert.equal((await request({ action: "read", proof: good.proof })).code, "OK");
 assert.equal((await request({ action: "read", proof: good.proof + "bad" })).code, "LOGIN");
 rows[0].bride_tel = "01033335555"; writeFileSync(dataFile, JSON.stringify(rows));
 assert.equal((await request({ action: "read", proof: good.proof })).code, "LOGIN");
 const replay = sent({ action: "login", name: "재전송테스트", pin: "4444", clientKey: randomBytes(32).toString("hex") });
 assert.equal((await post(replay)).status, 200);
 assert.equal((await post(replay)).status, 403);
 assert.equal((await post(sent({ action: "login", timestamp: Math.floor(Date.now()/1000)-120, name: "가상", pin: "1234" }))).status, 403);
 for (let i=0;i<8;i++) assert.equal((await login("시도제한테스트", "1234")).code, "AUTH");
 assert.equal((await login("시도제한테스트", "1234")).code, "LIMIT");
 console.log("가상 DB 기반 PHP 인증·본인 번호 짝·동명이인·취소 제외·세션 변경·재전송·횟수 제한 테스트 통과");
} finally { server.kill(); rmSync(root, { recursive: true, force: true }); }
