<?php
/**
 * Deploy to: /home/host1888047/dagmaster05.ru/project/public/api/sms/send-code.php
 * URL:        https://dagmaster05.ru/api/sms/send-code.php
 *
 * POST body (JSON): { "phone": "+79280000000", "master_id": "uuid-or-null" }
 * Response:         { "ok": true, "message": "...", "dev_code": "123456" (dev only) }
 */

declare(strict_types=1);

// Path to php-lib — 4 levels up from /project/public/api/sms/
$phpLib = dirname(dirname(dirname(dirname(__DIR__)))) . '/php-lib';
require_once $phpLib . '/config.php';
require_once $phpLib . '/SmsProvider.php';

header('Content-Type: application/json; charset=utf-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$body     = json_decode((string) file_get_contents('php://input'), true) ?? [];
$phone    = trim((string) ($body['phone'] ?? ''));
$masterId = isset($body['master_id']) && $body['master_id'] !== '' && $body['master_id'] !== null
    ? (string) $body['master_id']
    : null;

// Validate phone — must be +7XXXXXXXXXX
if (!preg_match('/^\+7\d{10}$/', $phone)) {
    jsonResponse(['error' => 'Неверный формат номера. Используйте +7XXXXXXXXXX'], 422);
}

$ip  = getClientIp();
$pdo = getDb();

// Rate limit: 60 seconds between sends per phone
$stmt = $pdo->prepare(
    'SELECT id FROM phone_verifications
     WHERE phone = ? AND last_sent_at > DATE_SUB(NOW(), INTERVAL 60 SECOND)
     ORDER BY created_at DESC LIMIT 1'
);
$stmt->execute([$phone]);
if ($stmt->fetch()) {
    jsonResponse(['error' => 'Повторная отправка возможна через 60 секунд', 'retry_after' => 60], 429);
}

// Rate limit: max 5 SMS per phone per 24 hours
$stmt = $pdo->prepare(
    'SELECT COALESCE(SUM(sent_count), 0) AS total FROM phone_verifications
     WHERE phone = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)'
);
$stmt->execute([$phone]);
if ((int) $stmt->fetchColumn() >= 5) {
    jsonResponse(['error' => 'Превышен дневной лимит SMS на этот номер. Попробуйте завтра'], 429);
}

// Rate limit: max 20 SMS per IP per 24 hours
$stmt = $pdo->prepare(
    'SELECT COALESCE(SUM(sent_count), 0) AS total FROM phone_verifications
     WHERE ip_address = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)'
);
$stmt->execute([$ip]);
if ((int) $stmt->fetchColumn() >= 20) {
    jsonResponse(['error' => 'Слишком много запросов с вашего IP. Попробуйте позже'], 429);
}

// Generate 6-digit code and store its bcrypt hash
$code      = str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
$codeHash  = password_hash($code, PASSWORD_BCRYPT);
$expiresAt = date('Y-m-d H:i:s', time() + 600); // 10 minutes

$stmt = $pdo->prepare(
    'INSERT INTO phone_verifications
       (master_id, phone, code_hash, expires_at, sent_count, last_sent_at, ip_address)
     VALUES (?, ?, ?, ?, 1, NOW(), ?)'
);
$stmt->execute([$masterId, $phone, $codeHash, $expiresAt, $ip]);

// Send SMS
$message  = "Dagmaster05: ваш код $code. Никому не сообщайте.";
$provider = createSmsProvider();
$sent     = $provider->send($phone, $message);

if (!$sent) {
    error_log('[SMS SEND ERROR] ' . $provider->getLastError());
    jsonResponse(['error' => 'Не удалось отправить SMS. Попробуйте позже'], 500);
}

$response = ['ok' => true, 'message' => "Код отправлен на $phone"];

// Return code only in development mode
if (APP_ENV === 'development' && $provider instanceof DevSmsProvider) {
    $response['dev_code'] = $code;
}

jsonResponse($response);
