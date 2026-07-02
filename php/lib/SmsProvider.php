<?php
/**
 * Deploy to: /home/host1888047/dagmaster05.ru/php-lib/SmsProvider.php
 */

interface SmsProviderInterface {
    public function send(string $phone, string $message): bool;
    public function getLastError(): ?string;
}

// ── SMS.ru ───────────────────────────────────────────────────────────────────
class SmsRuProvider implements SmsProviderInterface {
    private ?string $lastError = null;

    public function __construct(private string $apiKey) {}

    public function send(string $phone, string $message): bool {
        $url = 'https://sms.ru/sms/send?' . http_build_query([
            'api_id' => $this->apiKey,
            'to'     => ltrim($phone, '+'),
            'msg'    => $message,
            'json'   => 1,
        ]);
        $ctx    = stream_context_create(['http' => ['timeout' => 10]]);
        $result = @file_get_contents($url, false, $ctx);
        if ($result === false) {
            $this->lastError = 'Ошибка соединения с SMS.ru';
            return false;
        }
        $data = json_decode($result, true);
        if (($data['status'] ?? '') !== 'OK') {
            $this->lastError = $data['status_text'] ?? 'Неизвестная ошибка SMS.ru';
            return false;
        }
        return true;
    }

    public function getLastError(): ?string { return $this->lastError; }
}

// ── SMS Aero ─────────────────────────────────────────────────────────────────
// API key format: "email:apikey:sign"
class SmsAeroProvider implements SmsProviderInterface {
    private string $email;
    private string $key;
    private string $sign;
    private ?string $lastError = null;

    public function __construct(string $apiKey) {
        [$this->email, $this->key, $this->sign] = array_pad(explode(':', $apiKey, 3), 3, '');
    }

    public function send(string $phone, string $message): bool {
        $url = 'https://gate.smsaero.ru/v2/sms/send?' . http_build_query([
            'number'  => ltrim($phone, '+'),
            'text'    => $message,
            'sign'    => $this->sign ?: 'SMS Aero',
            'channel' => 'DIRECT',
        ]);
        $ctx = stream_context_create(['http' => [
            'timeout' => 10,
            'header'  => 'Authorization: Basic ' . base64_encode("{$this->email}:{$this->key}\r\n"),
        ]]);
        $result = @file_get_contents($url, false, $ctx);
        if ($result === false) {
            $this->lastError = 'Ошибка соединения с SMS Aero';
            return false;
        }
        $data = json_decode($result, true);
        if (!($data['success'] ?? false)) {
            $this->lastError = $data['message'] ?? 'Неизвестная ошибка SMS Aero';
            return false;
        }
        return true;
    }

    public function getLastError(): ?string { return $this->lastError; }
}

// ── SMSC.ru ──────────────────────────────────────────────────────────────────
// API key format: "login:password"
class SmscProvider implements SmsProviderInterface {
    private string $login;
    private string $password;
    private ?string $lastError = null;

    public function __construct(string $apiKey, private string $sender = 'Dagmaster05') {
        [$this->login, $this->password] = array_pad(explode(':', $apiKey, 2), 2, '');
    }

    public function send(string $phone, string $message): bool {
        $url = 'https://smsc.ru/sys/send.php?' . http_build_query([
            'login'   => $this->login,
            'psw'     => $this->password,
            'phones'  => ltrim($phone, '+'),
            'mes'     => $message,
            'sender'  => $this->sender,
            'fmt'     => 3,
            'charset' => 'utf-8',
        ]);
        $ctx    = stream_context_create(['http' => ['timeout' => 10]]);
        $result = @file_get_contents($url, false, $ctx);
        if ($result === false) {
            $this->lastError = 'Ошибка соединения с SMSC.ru';
            return false;
        }
        $data = json_decode($result, true);
        if (isset($data['error'])) {
            $this->lastError = 'Код ' . ($data['error_code'] ?? '') . ': ' . $data['error'];
            return false;
        }
        return true;
    }

    public function getLastError(): ?string { return $this->lastError; }
}

// ── MTS Exolve ───────────────────────────────────────────────────────────────
class MtsExolveProvider implements SmsProviderInterface {
    private ?string $lastError = null;

    public function __construct(private string $apiKey, private string $sender = 'Dagmaster05') {}

    public function send(string $phone, string $message): bool {
        $normalized = '+' . ltrim($phone, '+');
        $payload    = json_encode([
            'number'      => $normalized,
            'destination' => $normalized,
            'text'        => $message,
        ]);
        $ctx = stream_context_create(['http' => [
            'method'  => 'POST',
            'timeout' => 10,
            'header'  => "Authorization: Bearer {$this->apiKey}\r\nContent-Type: application/json\r\n",
            'content' => $payload,
        ]]);
        $result = @file_get_contents('https://api.exolve.ru/messaging/v1/SendSMS', false, $ctx);
        if ($result === false) {
            $this->lastError = 'Ошибка соединения с MTS Exolve';
            return false;
        }
        $data = json_decode($result, true);
        if (!empty($data['error'])) {
            $this->lastError = $data['error']['message'] ?? 'Неизвестная ошибка MTS Exolve';
            return false;
        }
        return true;
    }

    public function getLastError(): ?string { return $this->lastError; }
}

// ── Dev stub — logs instead of sending ───────────────────────────────────────
class DevSmsProvider implements SmsProviderInterface {
    public string $lastCode = '';

    public function send(string $phone, string $message): bool {
        preg_match('/\d{6}/', $message, $m);
        $this->lastCode = $m[0] ?? '';
        error_log("[DEV SMS] To: $phone | $message");
        return true;
    }

    public function getLastError(): ?string { return null; }
}

// ── Factory ───────────────────────────────────────────────────────────────────
function createSmsProvider(): SmsProviderInterface {
    if (APP_ENV === 'development') {
        return new DevSmsProvider();
    }
    return match (SMS_PROVIDER) {
        'smsaero' => new SmsAeroProvider(SMS_API_KEY),
        'smsc'    => new SmscProvider(SMS_API_KEY, SMS_SENDER_NAME),
        'exolve'  => new MtsExolveProvider(SMS_API_KEY, SMS_SENDER_NAME),
        default   => new SmsRuProvider(SMS_API_KEY),
    };
}
