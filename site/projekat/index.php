<?php
declare(strict_types=1);
$api = defined('JAVNI_UVID_PODACI');
$origin = 'https://javni-uvid-arhiva-srbije.ypfvg4byv8.chatgpt.site';
$fileTypes = ['/projekat/zahtev-za-kopije.pdf' => 'application/pdf', '/projekat/zahtev-pregled.jpg' => 'image/jpeg'];
$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
$isFile = is_string($requestPath) && isset($fileTypes[$requestPath]);
$path = $isFile ? $requestPath : ($api ? '/api/projekat-evidencija' : '/projekat');
if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD'], true)) {
    http_response_code(405);
    header('Allow: GET, HEAD');
    exit;
}
$filters = [];
foreach (['q','grupa','status','strana','ustanova'] as $name) {
    if (isset($_GET[$name]) && is_string($_GET[$name])) $filters[$name] = substr($_GET[$name], 0, 600);
}
$url = $origin . $path . (!$isFile && $filters ? '?' . http_build_query($filters, '', '&', PHP_QUERY_RFC3986) : '');
$accept = $isFile ? $fileTypes[$path] : ($api ? 'application/json' : 'text/html');
$body = false;
$code = 0;
if (function_exists('curl_init')) {
    $handle = curl_init($url);
    curl_setopt_array($handle, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 12, CURLOPT_HTTPHEADER => ['Accept: '.$accept], CURLOPT_USERAGENT => 'Javni-uvid-portal/1',
    ]);
    $body = curl_exec($handle);
    $code = (int)curl_getinfo($handle, CURLINFO_HTTP_CODE);
    curl_close($handle);
}
if ($body === false && ini_get('allow_url_fopen')) {
    $context = stream_context_create(['http' => ['timeout' => 12, 'follow_location' => 0, 'ignore_errors' => true, 'header' => 'Accept: '.$accept."\r\nUser-Agent: Javni-uvid-portal/1\r\n"]]);
    $body = @file_get_contents($url, false, $context);
    if (isset($http_response_header[0]) && preg_match('/^HTTP\/\S+\s+(\d{3})/', $http_response_header[0], $found)) $code = (int)$found[1];
}
header($isFile ? 'Cache-Control: public, max-age=300' : 'Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
if ($body === false || $code !== 200) {
    if (!$api) { header('Location: '.$url, true, 302); exit; }
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"greska":"Evidencija je privremeno nedostupna."}';
    exit;
}
header('Content-Type: '.$accept.($isFile ? '' : '; charset=utf-8'));
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') echo $body;
