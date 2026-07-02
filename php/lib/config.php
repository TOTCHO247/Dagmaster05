<?php
/**
 * Deploy to: /home/host1888047/dagmaster05.ru/php-lib/config.php
 * This file must be OUTSIDE the webroot (not inside project/public/).
 */

define('DB_HOST',        'localhost');
define('DB_NAME',        'host1888047');
define('DB_USER',        'host1888047');
define('DB_PASSWORD',    '');          // ← вставьте пароль от MySQL

define('SMS_PROVIDER',   'smsru');    // smsru | smsaero | smsc | exolve
define('SMS_API_KEY',    '');          // ← API-ключ вашего SMS-провайдера
define('SMS_SENDER_NAME','Dagmaster05');

// 'development' → код возвращается в JSON (SMS не шлются)
// 'production'  → SMS реально отправляются, код НЕ возвращается
define('APP_ENV', 'development');

// ── Singleton DB connection ──────────────────────────────────────────────────
function getDb(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASSWORD,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]
        );
    }
    return $pdo;
}

// ── JSON response helper ─────────────────────────────────────────────────────
function jsonResponse(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// ── Real client IP (works behind Cloudflare / proxies) ──────────────────────
function getClientIp(): string {
    foreach (['HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'REMOTE_ADDR'] as $h) {
        if (!empty($_SERVER[$h])) {
            return trim(explode(',', $_SERVER[$h])[0]);
        }
    }
    return '0.0.0.0';
}
