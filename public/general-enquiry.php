<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, string $message): void {
    http_response_code($status);
    echo json_encode(['message' => $message]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Allow: POST'); reply(405, 'Use POST.'); }
if (isset($_SERVER['HTTP_ORIGIN'])) {
    $originHost = parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST);
    $requestHost = parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!$originHost || !$requestHost || strcasecmp($originHost, $requestHost) !== 0) reply(403, 'Invalid origin.');
}
if (!preg_match('/^application\/json(?:\s*;|$)/i', $_SERVER['CONTENT_TYPE'] ?? '')) reply(415, 'Expected JSON.');
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) reply(413, 'Request too large.');
$raw = file_get_contents('php://input', false, null, 0, 16385);
if ($raw === false || strlen($raw) > 16384) reply(413, 'Request too large.');
$body = json_decode($raw, true);
if (!is_array($body)) reply(400, 'Invalid request.');
$values = [];
foreach (['name' => [120, true], 'email' => [254, true], 'phone' => [30, false], 'subject' => [200, true], 'message' => [10000, true]] as $field => [$limit, $required]) {
    if (!isset($body[$field]) || !is_string($body[$field])) reply(400, 'Invalid fields.');
    $value = trim($body[$field]);
    if (($required && $value === '') || mb_strlen($value, 'UTF-8') > $limit) reply(400, 'Invalid fields.');
    $values[] = $value === '' ? null : $value;
}
if (!filter_var($values[1], FILTER_VALIDATE_EMAIL)) reply(400, 'Invalid email.');
try {
    // This file must be outside every publicly served directory.
    $config = require dirname(__DIR__, 2) . '/pal-enquiries-config.php';
    $pdo = new PDO('mysql:host=' . $config['host'] . ';port=' . $config['port'] . ';dbname=' . $config['database'] . ';charset=utf8mb4', $config['user'], $config['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false]);
    $statement = $pdo->prepare('INSERT INTO `generalqueries` (`Full name`, `Email`, `Phone`, `Subject`, `Tell Us A Little More`) VALUES (?, ?, ?, ?, ?)');
    $statement->execute($values);
    reply(201, 'Enquiry received.');
} catch (Throwable $error) {
    error_log('General enquiry storage failed.');
    reply(500, 'Unable to save enquiry.');
}
