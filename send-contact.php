<?php
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

function respond($status, $data) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'Metoda niedozwolona']);
}

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) {
    respond(413, ['error' => 'Wiadomość jest zbyt duża']);
}

$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType === 'application/json') {
    $json = file_get_contents('php://input', false, null, 0, 16385);
    if ($json === false || strlen($json) > 16384) {
        respond(413, ['error' => 'Wiadomość jest zbyt duża']);
    }
    $data = json_decode($json, true);
} elseif ($contentType === 'application/x-www-form-urlencoded') {
    $data = $_POST;
} else {
    respond(415, ['error' => 'Nieobsługiwany format danych']);
}

if (!is_array($data)) {
    respond(400, ['error' => 'Nieprawidłowe dane formularza']);
}

foreach (['name', 'email', 'phone', 'subject', 'message', 'website'] as $field) {
    if (isset($data[$field]) && !is_string($data[$field])) {
        respond(400, ['error' => 'Nieprawidłowe dane formularza']);
    }
}

$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$formSubject = trim($data['subject'] ?? 'Brak tematu');
$message = trim($data['message'] ?? '');

if (!empty($data['website'])) {
    respond(400, ['error' => 'Nieprawidłowe dane formularza']);
}
if ($name === '' || $email === '' || $message === '' || $formSubject === '') {
    respond(400, ['error' => 'Brak wymaganych pól']);
}
if (strlen($name) > 400 || strlen($email) > 254 || strlen($phone) > 200 ||
    strlen($formSubject) > 400 || strlen($message) > 8000 ||
    !preg_match('//u', $message) || preg_match_all('/./us', $message) > 2000 ||
    preg_match('/[\x00-\x1F\x7F]/', $name . $email . $phone . $formSubject)) {
    respond(400, ['error' => 'Nieprawidłowe lub zbyt długie dane formularza']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, ['error' => 'Nieprawidłowy adres email']);
}

$to = 'motelikzagrosik@gmail.com';
$subject = "Formularz WWW [{$formSubject}]: {$name}";
$body = "Temat: {$formSubject}\nImię i nazwisko: {$name}\nEmail: {$email}\nTelefon: " .
    ($phone !== '' ? $phone : 'Nie podano') . "\n\nWiadomość:\n{$message}";
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Reply-To: ' . $email,
];

if (!mail($to, $subject, $body, implode("\r\n", $headers))) {
    error_log('Nie udało się przekazać wiadomości z formularza kontaktowego do systemu pocztowego.');
    respond(500, ['error' => 'Błąd wysyłania wiadomości']);
}

respond(200, ['success' => true, 'message' => 'Wiadomość wysłana pomyślnie']);
