<?php
/**
 * Penghitung pengunjung S.NET
 * - GET  api/visitors.php        -> baca angka (tidak menambah)
 * - POST api/visitors.php        -> catat kunjungan (1x per pengunjung per hari)
 * Data disimpan di folder "data/" di luar folder api, dalam file JSON.
 * Tidak ada IP yang disimpan mentah; hanya hash harian.
 */

date_default_timezone_set('Asia/Jayapura'); // WIT (Maluku Utara)
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$dir  = dirname(__DIR__) . '/data';
$file = $dir . '/visitors.json';

if (!is_dir($dir)) {
    @mkdir($dir, 0755, true);
}

$fp = @fopen($file, 'c+');
if (!$fp) {
    http_response_code(500);
    echo json_encode(['error' => 'storage']);
    exit;
}

flock($fp, LOCK_EX);
$raw  = stream_get_contents($fp);
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    $data = ['total' => 0, 'date' => '', 'today' => 0, 'seen' => [], 'salt' => bin2hex(random_bytes(16))];
}

$today = date('Y-m-d');
if (($data['date'] ?? '') !== $today) {
    $data['date']  = $today;
    $data['today'] = 0;
    $data['seen']  = [];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ua    = $_SERVER['HTTP_USER_AGENT'] ?? '';
    $isBot = $ua === '' || preg_match('/bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|curl|wget|python|headless/i', $ua);

    if (!$isBot) {
        $ip  = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
        $key = substr(hash('sha256', $data['salt'] . $today . $ip . $ua), 0, 16);

        if (!isset($data['seen'][$key])) {
            $data['seen'][$key] = 1;
            $data['today']++;
            $data['total']++;
        }
    }

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data));
    fflush($fp);
}

flock($fp, LOCK_UN);
fclose($fp);

echo json_encode(['today' => (int) $data['today'], 'total' => (int) $data['total']]);
