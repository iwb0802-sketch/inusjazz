<?php
/**
 * 신랑신부 전용 읽기 전용 API (PHP 5.3+ / 기존 mysql_* 환경)
 * 별도 회원/DB/문자 발송/기존 관리자 수정 없음.
 * Vercel에서 인증된 암호화 POST만 받으며 응답도 암호화합니다.
 */
error_reporting(0);
ini_set('display_errors', '0');
date_default_timezone_set('Asia/Seoul');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store, no-cache, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow, noarchive');

function wp_status($number) {
    $labels = array(200 => 'OK', 400 => 'Bad Request', 403 => 'Forbidden', 405 => 'Method Not Allowed', 503 => 'Service Unavailable');
    header('HTTP/1.1 '.$number.' '.$labels[$number]);
}
function wp_plain_error($status) {
    wp_status($status);
    echo '{"code":"UNAVAILABLE"}';
    exit;
}
if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') wp_plain_error(405);
$config = dirname(__FILE__).'/customer_wedding_config.php';
if (!is_file($config)) wp_plain_error(503);
include($config);
if (!defined('WEDDING_PORTAL_SECRET') || !preg_match('/^[A-Za-z0-9+\/]{43}=$/', WEDDING_PORTAL_SECRET)
    || !function_exists('openssl_encrypt') || !function_exists('openssl_decrypt') || !function_exists('hash_hmac')) wp_plain_error(503);
$wp_key = base64_decode(WEDDING_PORTAL_SECRET, true);
if (strlen($wp_key) !== 32) wp_plain_error(503);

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
    $strong = false;
    $bytes = openssl_random_pseudo_bytes($length, $strong);
    if ($bytes === false || !$strong) wp_plain_error(503);
    return $bytes;
}
function wp_reply($data) {
    global $wp_request_nonce;
    $data['requestNonce'] = isset($wp_request_nonce) ? $wp_request_nonce : '';
    $iv = base64_encode(wp_random(16));
    // openssl option 0 returns base64 and uses PKCS#7 padding, matching Node AES-CBC.
    $body = openssl_encrypt(json_encode($data), 'aes-256-cbc', wp_derive('response-enc'), 0, base64_decode($iv));
    if ($body === false) wp_plain_error(503);
    $mac = hash_hmac('sha256', 'v1|response|'.$iv.'|'.$body, wp_derive('response-mac'));
    echo json_encode(array('v' => 1, 'iv' => $iv, 'body' => $body, 'mac' => $mac));
    exit;
}
function wp_error($code) { wp_reply(array('code' => $code)); }

$raw = file_get_contents('php://input');
if (!is_string($raw) || strlen($raw) > 16000) wp_plain_error(400);
$sealed = json_decode($raw, true);
if (!is_array($sealed) || !isset($sealed['v'], $sealed['iv'], $sealed['body'], $sealed['mac']) || $sealed['v'] !== 1
    || !is_string($sealed['iv']) || !is_string($sealed['body']) || !is_string($sealed['mac'])
    || !preg_match('/^[a-f0-9]{64}$/', $sealed['mac'])) wp_plain_error(403);
$expected = hash_hmac('sha256', 'v1|request|'.$sealed['iv'].'|'.$sealed['body'], wp_derive('request-mac'));
if (!wp_equal($expected, $sealed['mac'])) wp_plain_error(403);
$iv = base64_decode($sealed['iv'], true);
if ($iv === false || strlen($iv) !== 16) wp_plain_error(403);
$plain = openssl_decrypt($sealed['body'], 'aes-256-cbc', wp_derive('request-enc'), 0, $iv);
$request = json_decode($plain, true);
if (!is_array($request) || !isset($request['timestamp'], $request['nonce'], $request['action'])
    || !is_numeric($request['timestamp']) || abs(time() - $request['timestamp']) > 60
    || !is_string($request['nonce']) || !preg_match('/^[a-f0-9]{32}$/', $request['nonce'])
    || !in_array($request['action'], array('login', 'read'), true)) wp_plain_error(403);
$wp_request_nonce = $request['nonce'];

// 호스팅의 임시 디렉터리에 HMAC 키 기반 파일명만 저장: 고객 이름/번호/예약정보는 저장하지 않습니다.
$wp_state_dir = rtrim(sys_get_temp_dir(), '/').'/inus_wedding_'.substr(hash_hmac('sha256', 'state-dir', $wp_key), 0, 20);
if (!is_dir($wp_state_dir) && !@mkdir($wp_state_dir, 0700)) wp_error('SERVER');
if (!is_writable($wp_state_dir)) wp_error('SERVER');
// 인증된 요청의 재전송은 원자적 파일 생성으로 차단합니다.
$nonce_file = $wp_state_dir.'/n_'.$request['nonce'];
$nonce_handle = @fopen($nonce_file, 'x');
if (!$nonce_handle) wp_plain_error(403);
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
    'arrangement' => trim($row['play_group']), 'groomName' => trim($row['groom_name']), 'brideName' => trim($row['bride_name']),
    'hasEmcee' => $has_emcee, 'companyEmceeChecked' => $row['emcee_last_check'] === 'Y',
    'companyFinalCallDone' => $row['cust_last_check'] === 'Y'
);
$response = array('code' => 'OK', 'reservation' => $reservation);
if ($request['action'] === 'login') $response['proof'] = wp_proof($row, $role);
wp_reply($response);
