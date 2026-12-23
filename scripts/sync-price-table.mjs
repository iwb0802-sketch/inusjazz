// client/src/data/priceTable.ts 를 api/_priceTable.ts 로 복사한다(서버리스 함수가 클라이언트 소스를 직접 참조하지 않도록).
// 가격을 수정한 뒤 `node scripts/sync-price-table.mjs` 를 실행한다.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = fs.readFileSync(path.join(root, "client/src/data/priceTable.ts"), "utf-8");
const header = "// 자동 생성 파일 — client/src/data/priceTable.ts 와 동일. 직접 수정하지 말고 `node scripts/sync-price-table.mjs` 로 맞춘다.\n";
fs.writeFileSync(path.join(root, "api/_priceTable.ts"), header + src, "utf-8");
console.log("api/_priceTable.ts synced");
