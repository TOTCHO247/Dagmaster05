<?php
/**
 * Deploy to: /home/host1888047/dagmaster05.ru/project/public/api/sms/verify-code.php
 * URL:        https://dagmaster05.ru/api/sms/verify-code.php
 *
 * POST body (JSON): { "phone": "+79280000000", "code": "123456", "master_id": "uuid-or-null" }
 * Response:         { "ok": true, "message": "..." }
 */

declare(strict_types=1);

$phpLib = dirname(dirname(dirname(dirname(__DIR__)))) . '/php-lib';
require_once $phpLib . '/config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$body     = json_decode((string) file_get_contents('php://input'), true) ?? [];
$phone    = trim((string) ($body['phone'] ?? ''));
$code     = trim((string) ($body['code'] ?? ''));
$masterId = isset($body['master_id']) && $body['master_id'] !== '' && $body['master_id'] !== null
    ? (string) $body['master_id']
    : null;

if (!preg_match('/^\+7\d{10}$/', $phone)) {
    jsonResponse(['error' => 'Неверный формат номера телефона'], 422);
}

if (!preg_match('/^\d{6}$/', $code)) {
    jsonResponse(['error' => 'Код должен содержать 6 цифр'], 422);
}

$pdo = getDb();

// Find the most recent unverified record for this phone
$stmt = $pdo->prepare(
    'SELECT * FROM phone_verifications
     WHERE phone = ? AND verified_at IS NULL
     ORDER BY created_at DESC LIMIT 1'
);
$stmt->execute([$phone]);
$record = $stmt->fetch();

if (!$record) {
    jsonResponse(['error' => 'Код не найден. Запросите новый'], 404);
}

// Expired?
if (strtotime($record['expires_at']) < time()) {
    jsonResponse(['error' => 'Срок действия кода истёк. Запросите новый', 'expired' => true], 422);
}

// Too many attempts?
if ((int) $record['attempts'] >= 5) {
    jsonResponse(['error' => 'Превышено число попыток. Запросите новый код'], 429);
}

// Wrong code — increment attempts
if (!password_verify($code, $record['code_hash'])) {
    $pdo->prepare('UPDATE phone_verifications SET attempts = attempts + 1 WHERE id = ?')
        ->execute([$record['id']]);
    $remaining = 4 - (int) $record['attempts'];
    jsonResponse([
        'error'     => 'Неверный код',
        'remaining' => max(0, $remaining),
    ], 422);
}

// ── Success ──────────────────────────────────────────────────────────────────
$pdo->prepare('UPDATE phone_verifications SET verified_at = NOW() WHERE id = ?')
    ->execute([$record['id']]);

// Update masters table if master_id provided
if ($masterId !== null) {
    $pdo->prepare(
        'UPDATE masters SET phone_verified = 1, phone_verified_at = NOW() WHERE id = ?'
    )->execute([$masterId]);
}

jsonResponse(['ok' => true, 'message' => 'Телефон успешно подтверждён']);
