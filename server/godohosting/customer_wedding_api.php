<?php
/**
 * 신랑신부 전용 읽기 전용 API (PHP 5.2.6+ / 기존 mysql_* 환경)
 * 별도 회원/DB/문자 발송/기존 관리자 수정 없음.
 * Vercel에서 인증된 암호화 POST만 받으며 응답도 암호화합니다.
 */
error_reporting(0);
ini_set('display_errors', '0');
// PHP 5.2의 런타임 자동 이스케이프가 JSON/암호문을 변경하지 않도록 합니다.
if (function_exists('set_magic_quotes_runtime')) @set_magic_quotes_runtime(0);
// 구형 PHP의 mbstring 함수 오버로드가 바이너리 키/IV/암호문을 문자로 자르지 않도록 합니다.
// 현재 요청에서만 적용되며 관리자 페이지나 다른 PHP 요청의 설정은 바꾸지 않습니다.
$wp_mb_overload = (int)ini_get('mbstring.func_overload');
$wp_mb_original = function_exists('mb_internal_encoding') ? mb_internal_encoding() : '';
$wp_mb_binary = false;
if (($wp_mb_overload & 2) && function_exists('mb_internal_encoding')) {
    $wp_mb_binary = @mb_internal_encoding('8bit');
}
date_default_timezone_set('Asia/Seoul');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store, no-cache, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow, noarchive');

function wp_status($number) {
    $labels = array(200 => 'OK', 400 => 'Bad Request', 403 => 'Forbidden', 405 => 'Method Not Allowed', 503 => 'Service Unavailable');
    header('HTTP/1.1 '.$number.' '.$labels[$number]);
}
function wp_plain_error($status, $stage = 'UNAVAILABLE') {
    global $wp_crypto_diagnostics;
    wp_status($status);
    $error = array('code' => 'UNAVAILABLE', 'stage' => $stage, 'build' => '20261225-r7');
    // MAC 통과 후 암호화 실패에만 공개 시험 결과/런타임 정보 제공. 키·원문·고객정보는 제외합니다.
    if (isset($wp_crypto_diagnostics) && in_array($stage, array('DECRYPT', 'CRYPTO_SELFTEST', 'BODY_BASE64', 'BODY_CIPHER'), true)) {
        $error['diagnostic'] = $wp_crypto_diagnostics;
    }
    echo json_encode($error);
    exit;
}
if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') wp_plain_error(405);
$config = dirname(__FILE__).'/customer_wedding_config.php';
if (!is_file($config)) wp_plain_error(503);
include($config);
if (!defined('WEDDING_PORTAL_SECRET') || !preg_match('/^[A-Za-z0-9+\/]{43}=$/', WEDDING_PORTAL_SECRET)
    || !function_exists('hash_hmac')) wp_plain_error(503);
$wp_key = base64_decode(WEDDING_PORTAL_SECRET, true);
if (strlen($wp_key) !== 32) wp_plain_error(503);
// 이 호스팅은 OpenSSL 함수가 존재해도 복호화에 실패하므로 순수 PHP 엔진을 고정 사용합니다.
$wp_native_crypto = false;
if (!$wp_native_crypto) {
    $crypto_file = dirname(__FILE__).'/customer_wedding_crypto.php';
    if (!is_file($crypto_file)) wp_plain_error(503);
    include_once($crypto_file);
    if (!class_exists('Crypt_AES')) wp_plain_error(503);
}

function wp_derive($label) {
    global $wp_key;
    return hash_hmac('sha256', $label, $wp_key, true);
}
function wp_equal($a, $b) {
    if (!is_string($a) || !is_string($b) || strlen($a) !== strlen($b)) return false;
    $result = 0;
    for ($i = 0; $i < strlen($a); $i++) $result |= ord($a[$i]) ^ ord($b[$i]);
    return $result === 0;
}
function wp_random($length) {
    global $wp_request_nonce;
    static $counter = 0;
    // Vercel의 CSPRNG nonce + 비밀 PRF 키로 예측 불가능한 응답 IV를 생성합니다.
    // 이 함수는 요청별 응답 IV에만 사용하며, 재전송 nonce는 별도로 차단합니다.
    if (!isset($wp_request_nonce) || $length !== 16) wp_plain_error(503);
    $counter++;
    return substr(hash_hmac('sha256', $wp_request_nonce.'|'.$counter, wp_derive('response-iv'), true), 0, $length);
}
function wp_cipher($key, $iv) {
    $cipher = new Crypt_AES(CRYPT_AES_MODE_CBC);
    $cipher->setPreferredEngine(CRYPT_ENGINE_INTERNAL);
    // INTERNAL만 선택하면 PHP 5.2에서도 create_function 기반 인라인 경로가 남습니다.
    // 일반 AES 블록 계산으로 고정하여 생성 코드/정수 리터럴 재해석 경로를 사용하지 않습니다.
    $cipher->use_inline_crypt = false;
    $cipher->setKeyLength(256);
    $cipher->setKey($key);
    $cipher->setIV($iv);
    return $cipher;
}
function wp_encrypt($plain, $key, $iv) {
    global $wp_native_crypto;
    if ($wp_native_crypto) return openssl_encrypt($plain, 'aes-256-cbc', $key, 0, $iv);
    $cipher = wp_cipher($key, $iv);
    return base64_encode($cipher->encrypt($plain));
}
function wp_crypto_selftest() {
    global $wp_crypto_diagnostics, $wp_mb_overload, $wp_mb_original, $wp_mb_binary;
    // 아래 값은 운영 비밀키가 아닌 공개 고정 시험값이며 Node AES-256-CBC와 대조했습니다.
    $key = pack('H*', '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f');
    $iv = pack('H*', '101112131415161718191a1b1c1d1e1f');
    $plain = 'inus-wedding-crypto-self-test';
    $expected = pack('H*', 'f3361478456d9b2a40b0a0da84d7afbb3844d79a8a02317cb284978d4ea19dd2');
    $enc = wp_cipher($key, $iv);
    $dec = wp_cipher($key, $iv);
    $encrypt_ok = $enc->encrypt($plain) === $expected;
    $decrypt_ok = $dec->decrypt($expected) === $plain;
    $wp_crypto_diagnostics = array(
        'phpVersion' => PHP_VERSION,
        'intSize' => defined('PHP_INT_SIZE') ? PHP_INT_SIZE : 4,
        'mbOverload' => $wp_mb_overload,
        'originalEncoding' => $wp_mb_original,
        'binaryEncodingActive' => $wp_mb_binary,
        'byteLengthProbe' => strlen("\xC3\xA9"),
        'byteSubstringProbe' => bin2hex(substr("\xC3\xA9", 0, 1)),
        'engine' => $enc->getEngine(),
        'inlineEnabled' => false,
        'encryptSelfTest' => $encrypt_ok,
        'decryptSelfTest' => $decrypt_ok
    );
    if (!$encrypt_ok || !$decrypt_ok) wp_plain_error(503, 'CRYPTO_SELFTEST');
}
function wp_decrypt($body, $key, $iv) {
    global $wp_native_crypto, $wp_crypto_diagnostics;
    if ($wp_native_crypto) return openssl_decrypt($body, 'aes-256-cbc', $key, 0, $iv);
    $cipher = wp_cipher($key, $iv);
    $raw = base64_decode($body, true);
    $wp_crypto_diagnostics['bodyBase64Valid'] = $raw !== false;
    if ($raw === false) wp_plain_error(403, 'BODY_BASE64');
    $byte_length = strlen(bin2hex($raw)) / 2;
    $wp_crypto_diagnostics['bodyByteLength'] = $byte_length;
    if ($byte_length < 16 || fmod($byte_length, 16) != 0) wp_plain_error(403, 'BODY_CIPHER');
    return $cipher->decrypt($raw);
}
function wp_reply($data) {
    global $wp_request_nonce;
    $data['requestNonce'] = isset($wp_request_nonce) ? $wp_request_nonce : '';
    $iv = base64_encode(wp_random(16));
    // 두 엔진 모두 Node와 동일한 AES-256-CBC / PKCS#7 / base64 형식입니다.
    $body = wp_encrypt(json_encode($data), wp_derive('response-enc'), base64_decode($iv));
    if ($body === false) wp_plain_error(503);
    $mac = hash_hmac('sha256', 'v1|response|'.$iv.'|'.$body, wp_derive('response-mac'));
    echo json_encode(array('v' => 1, 'iv' => $iv, 'body' => $body, 'mac' => $mac));
    exit;
}
function wp_error($code) { wp_reply(array('code' => $code)); }

$raw = file_get_contents('php://input');
if (!is_string($raw) || strlen($raw) > 16000) wp_plain_error(400, 'BODY');
$sealed = json_decode($raw, true);
if (!is_array($sealed) || !isset($sealed['v'], $sealed['iv'], $sealed['body'], $sealed['mac']) || $sealed['v'] !== 1
    || !is_string($sealed['iv']) || !is_string($sealed['body']) || !is_string($sealed['mac'])
    || !preg_match('/^[a-f0-9]{64}$/', $sealed['mac'])) wp_plain_error(403, 'ENVELOPE');
$expected = hash_hmac('sha256', 'v1|request|'.$sealed['iv'].'|'.$sealed['body'], wp_derive('request-mac'));
if (!wp_equal($expected, $sealed['mac'])) wp_plain_error(403, 'MAC');
$iv = base64_decode($sealed['iv'], true);
if ($iv === false || strlen($iv) !== 16) wp_plain_error(403, 'IV');
wp_crypto_selftest();
$plain = wp_decrypt($sealed['body'], wp_derive('request-enc'), $iv);
if (!is_string($plain)) wp_plain_error(403, 'DECRYPT');
$request = json_decode($plain, true);
if (!is_array($request) || !isset($request['timestamp'], $request['nonce'], $request['action'])) wp_plain_error(403, 'PAYLOAD');
if (!is_numeric($request['timestamp']) || abs(time() - $request['timestamp']) > 60) wp_plain_error(403, 'TIME');
if (!is_string($request['nonce']) || !preg_match('/^[a-f0-9]{32}$/', $request['nonce'])) wp_plain_error(403, 'NONCE');
if (!in_array($request['action'], array('login', 'read'), true)) wp_plain_error(403, 'ACTION');
$wp_request_nonce = $request['nonce'];

// 호스팅의 임시 디렉터리에 HMAC 키 기반 파일명만 저장: 고객 이름/번호/예약정보는 저장하지 않습니다.
$wp_state_dir = rtrim(sys_get_temp_dir(), '/').'/inus_wedding_'.substr(hash_hmac('sha256', 'state-dir', $wp_key), 0, 20);
if (!is_dir($wp_state_dir) && !@mkdir($wp_state_dir, 0700)) wp_error('SERVER');
if (!is_writable($wp_state_dir)) wp_error('SERVER');
// 인증된 요청의 재전송은 원자적 파일 생성으로 차단합니다.
$nonce_file = $wp_state_dir.'/n_'.$request['nonce'];
$nonce_handle = @fopen($nonce_file, 'x');
if (!$nonce_handle) wp_plain_error(403, 'NONCE_STORAGE');
fwrite($nonce_handle, (string)time());
fclose($nonce_handle);
@chmod($nonce_file, 0600);
// cron이나 새 스케줄 없이 요청 시 오래된 임시 상태를 정리합니다.
if (mt_rand(1, 30) === 1) {
    $old_files = glob($wp_state_dir.'/*');
    if (is_array($old_files)) foreach ($old_files as $old_file) {
        if (is_file($old_file) && @filemtime($old_file) < time() - 1800) @unlink($old_file);
    }
}
function wp_limit($label, $maximum) {
    global $wp_state_dir;
    $file = $wp_state_dir.'/l_'.hash_hmac('sha256', $label, wp_derive('limit-key'));
    $f = @fopen($file, 'c+');
    if (!$f || !flock($f, LOCK_EX)) wp_error('SERVER');
    @chmod($file, 0600);
    $s = json_decode(stream_get_contents($f), true);
    $now = time();
    if (!is_array($s) || !isset($s['start'], $s['count']) || $now - $s['start'] >= 900) $s = array('start' => $now, 'count' => 0);
    $s['count']++;
    rewind($f);
    ftruncate($f, 0);
    fwrite($f, json_encode($s));
    fflush($f);
    flock($f, LOCK_UN);
    fclose($f);
    if ($s['count'] > $maximum) wp_error('LIMIT');
}
function wp_string($data, $key) { return isset($data[$key]) && is_string($data[$key]) ? trim($data[$key]) : ''; }
function wp_normal_name($name) { return preg_replace('/\s+/u', '', trim($name)); }
function wp_phone($value) { return preg_replace('/[^0-9]/', '', $value); }
function wp_identity($row, $role) {
    return hash_hmac('sha256', wp_normal_name($row[$role.'_name']).'|'.wp_phone($row[$role.'_tel']), wp_derive('identity-key'));
}
function wp_proof($row, $role) {
    $payload = base64_encode(json_encode(array(
        'mst' => (int)$row['mst_seq'], 'dtl' => (int)$row['dtl_seq'], 'cust' => (int)$row['cust_seq'],
        'role' => $role, 'identity' => wp_identity($row, $role), 'expires' => time() + 1200
    )));
    return $payload.'.'.hash_hmac('sha256', $payload, wp_derive('proof-key'));
}
function wp_proof_data($proof) {
    $parts = explode('.', $proof);
    if (count($parts) !== 2 || !wp_equal(hash_hmac('sha256', $parts[0], wp_derive('proof-key')), $parts[1])) wp_error('LOGIN');
    $p = json_decode(base64_decode($parts[0], true), true);
    if (!is_array($p) || !isset($p['mst'], $p['dtl'], $p['cust'], $p['role'], $p['identity'], $p['expires'])
        || $p['expires'] <= time() || $p['expires'] > time() + 1205 || !in_array($p['role'], array('groom', 'bride'), true)
        || $p['mst'] < 1 || $p['dtl'] < 1 || $p['cust'] < 1) wp_error('LOGIN');
    return $p;
}

// 관리자의 common.inc.php는 포함하지 않습니다. 관리자 로그인과 고객 로그인은 별개입니다.
include(dirname(__FILE__).'/../include/DBConfig.inc.php');
if (!function_exists('mysql_query')) wp_error('SERVER');
mysql_query('SET NAMES utf8');
$columns = "m.mst_seq, d.dtl_seq, c.cust_seq, DATE_FORMAT(m.play_date, '%Y-%m-%d') AS play_date,
    DATE_FORMAT(m.create_date, '%Y-%m-%d') AS contract_date,
    m.play_time, m.play_space, m.play_group, c.groom_name, c.groom_tel, c.bride_name, c.bride_tel,
    c.emcee_last_check, c.cust_last_check";
for ($i = 1; $i <= 12; $i++) $columns .= ',d.instrument'.sprintf('%02d', $i);
$base = "SELECT $columns FROM tb_bm_play_mst m
    INNER JOIN tb_bm_play_dtl d ON m.mst_seq=d.mst_seq
    INNER JOIN tb_bm_play_customer c ON c.mst_seq=m.mst_seq AND c.dtl_seq=d.dtl_seq
    WHERE m.play_time NOT LIKE '%(취소)%'
      AND IFNULL(m.play_space,'') NOT LIKE '%(취소)%'
      AND IFNULL(m.order_name,'') NOT LIKE '%(취소)%'
      AND IFNULL(m.play_group,'') NOT LIKE '%(취소)%'";

$role = '';
if ($request['action'] === 'login') {
    $name = wp_normal_name(wp_string($request, 'name'));
    $pin = wp_string($request, 'pin');
    $date = wp_string($request, 'date');
    $client = wp_string($request, 'clientKey');
    if ($name === '' || strlen($name) > 200 || preg_match('/[\x00-\x1f\x7f]/', $name)
        || !preg_match('/^[0-9]{4}$/', $pin) || !preg_match('/^[a-f0-9]{64}$/', $client)
        || ($date !== '' && !preg_match('/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/', $date))) wp_error('AUTH');
    wp_limit('client:'.$client, 40);
    wp_limit('name:'.$name, 8);
    $name_sql = mysql_real_escape_string($name);
    // SQL과 PHP에서 각각 확인합니다. 신랑 이름은 신랑 번호, 신부 이름은 신부 번호와만 짝지어집니다.
    $sql = $base." AND (REPLACE(TRIM(c.groom_name),' ','')='$name_sql' OR REPLACE(TRIM(c.bride_name),' ','')='$name_sql')";
    $result = mysql_query($sql);
    if (!$result) wp_error('SERVER');
    $matches = array();
    while ($candidate = mysql_fetch_assoc($result)) {
        $matched_role = '';
        foreach (array('groom', 'bride') as $candidate_role) {
            $phone = wp_phone($candidate[$candidate_role.'_tel']);
            if (wp_normal_name($candidate[$candidate_role.'_name']) === $name && strlen($phone) >= 8 && substr($phone, -4) === $pin) {
                $matched_role = $candidate_role;
                break;
            }
        }
        if ($matched_role !== '') $matches[] = array('row' => $candidate, 'role' => $matched_role);
    }
    if (count($matches) === 0) wp_error('AUTH');
    // 동명이인+동일 뒷자리로 타인 예약을 함께 반환하지 않습니다.
    if (count($matches) > 1) {
        if ($date === '') wp_error('DATE_REQUIRED');
        $filtered = array();
        foreach ($matches as $match) if ($match['row']['play_date'] === $date) $filtered[] = $match;
        $matches = $filtered;
        if (count($matches) === 0) wp_error('AUTH');
        if (count($matches) > 1) wp_error('COLLISION');
    } elseif ($date !== '' && $matches[0]['row']['play_date'] !== $date) wp_error('AUTH');
    $row = $matches[0]['row'];
    $role = $matches[0]['role'];
} else {
    $proof = wp_proof_data(wp_string($request, 'proof'));
    $sql = $base.' AND m.mst_seq='.(int)$proof['mst'].' AND d.dtl_seq='.(int)$proof['dtl'].' AND c.cust_seq='.(int)$proof['cust'].' LIMIT 1';
    $result = mysql_query($sql);
    if (!$result) wp_error('SERVER');
    $row = mysql_fetch_assoc($result);
    $role = $proof['role'];
    if (!$row || !wp_equal(wp_identity($row, $role), $proof['identity'])) wp_error('LOGIN');
}

// 계약 편성과 악기구성 1~12에서 사회 역할을 확인하되, 원문 악기구성은 고객에게 반환하지 않습니다.
$has_emcee = strpos($row['play_group'], '사회') !== false;
$emcees = array('김민수','심비성','이도영','석재선','김선혁','민준호','고승범','이도건','이우영','장윤태','길상우','김범태','이상운','김한솔','김태우','손진욱','강동우','소정민','공백준','고명준','김성환','스카이웨딩','최윤아');
for ($i = 1; $i <= 12; $i++) {
    $instrument = isset($row['instrument'.sprintf('%02d', $i)]) ? $row['instrument'.sprintf('%02d', $i)] : '';
    if (strpos($instrument, '사회') !== false) $has_emcee = true;
    // 축가 겸업 인원은 이름만으로 사회 계약으로 판단하지 않습니다.
    if (strpos($instrument, '축가') === false && strpos($instrument, '싱어') === false) {
        foreach ($emcees as $emcee) if (strpos($instrument, $emcee) !== false) $has_emcee = true;
    }
}
$reservation = array(
    'date' => $row['play_date'], 'time' => trim($row['play_time']), 'venue' => trim($row['play_space']),
    'contractDate' => isset($row['contract_date']) ? $row['contract_date'] : '',
    'arrangement' => trim($row['play_group']), 'groomName' => trim($row['groom_name']), 'brideName' => trim($row['bride_name']),
    'hasEmcee' => $has_emcee, 'companyEmceeChecked' => $row['emcee_last_check'] === 'Y',
    'companyFinalCallDone' => $row['cust_last_check'] === 'Y'
);
$response = array('code' => 'OK', 'reservation' => $reservation);
if ($request['action'] === 'login') $response['proof'] = wp_proof($row, $role);
wp_reply($response);
