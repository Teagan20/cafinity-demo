<?php
/*
 * Cafinity Roasters form handler: subscriptions, event bookings and contact messages.
 * Upload next to index.html in public_html on Truehost.
 * 1) Set $TO and $FROM below (a real mailbox on your own domain, created in cPanel > Email Accounts).
 * 2) In cPanel > Email Deliverability, make sure SPF and DKIM are valid so emails do not land in spam.
 */
$TO        = 'info@cafinityroasters.co.ke';   // receives every form submission
$FROM      = 'info@cafinityroasters.co.ke';   // sender shown to customers (must be on your domain)
$FROM_NAME = 'Cafinity Roasters';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function out($ok, $error = '', $code = 200) {
    http_response_code($code);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}
function clean($v, $max = 200) {
    $v = is_string($v) ? $v : '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v);
    $v = trim(str_replace(["\r", "\n"], ' ', $v));
    return mb_substr($v, 0, $max);
}
function send($to, $subject, $body, $replyTo) {
    global $FROM, $FROM_NAME;
    $h = "From: $FROM_NAME <$FROM>\r\nReply-To: $replyTo\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    return mail($to, mb_encode_mimeheader($subject, 'UTF-8'), $body, $h, '-f' . $FROM);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'Invalid request.', 405);
$d = json_decode(file_get_contents('php://input'), true);
if (!is_array($d)) out(false, 'Invalid request.', 400);

// Spam checks: hidden field must be empty and the form must have been open a few seconds.
if (!empty($d['website']) || (int)($d['t'] ?? 0) < 3000) out(false, 'Please try again in a moment.', 400);

// Simple per-visitor rate limit (one request every 20 seconds).
$rl = sys_get_temp_dir() . '/cafinity_rl_' . md5($_SERVER['REMOTE_ADDR'] ?? 'x');
if (is_file($rl) && time() - filemtime($rl) < 20) out(false, 'Please wait a moment and try again.', 429);
@touch($rl);

$type  = clean($d['type'] ?? '', 20);
$name  = clean($d['name'] ?? '', 80);
$email = clean($d['email'] ?? '', 120);
$phone = clean($d['phone'] ?? '', 30);
$validEmail = filter_var($email, FILTER_VALIDATE_EMAIL) !== false;

if ($name === '') out(false, 'Please enter your name.', 422);

if ($type === 'subscription') {
    $address = clean($d['address'] ?? '', 200);
    $notes = clean($d['notes'] ?? '', 400);
    $plan = "Coffee: " . clean($d['coffee'] ?? '', 60) . "\nBag size: " . clean($d['size'] ?? '', 20)
          . "\nDelivery: " . clean($d['frequency'] ?? '', 30) . "\nGrind: " . clean($d['grind'] ?? '', 30)
          . "\nPrice: " . clean($d['price'] ?? '', 40);
    $notify = !empty($d['notify']);
    if ($phone === '' || $address === '') out(false, 'Please fill in your phone and delivery address.', 422);
    if (!$validEmail) out(false, 'Please enter a valid email address.', 422);
    $ok = send($TO, 'New subscription: ' . $name,
        "New coffee subscription request\n\nName: $name\nEmail: $email\nPhone: $phone\nDelivery address: $address\n\n$plan\n\nNotes: "
        . ($notes !== '' ? $notes : '-') . "\nWants email notifications: " . ($notify ? 'Yes' : 'No') . "\n", $email);
    @send($email, 'Your Cafinity Roasters subscription request',
        "Hi $name,\n\nThank you for subscribing to Cafinity Roasters. We have received your request:\n\n$plan\n\nDelivery address: $address\n\n"
        . "We will contact you shortly to confirm your first delivery date and payment details. Delivery is free within Nairobi.\n"
        . ($notify ? "You will also receive our email updates on new roasts and events. Reply to this email any time to unsubscribe.\n" : '')
        . "\nCafinity Roasters Limited\nVictoria Plaza, 1st floor, 11th Parklands Rd, Westlands\n", $TO);

} elseif ($type === 'booking') {
    $event = clean($d['event'] ?? '', 80);
    $date = clean($d['date'] ?? '', 10);
    $guests = max(1, min(100, (int)($d['guests'] ?? 1)));
    $total = clean($d['total'] ?? '', 40);
    if ($phone === '') out(false, 'Please enter your phone number.', 422);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) out(false, 'Please choose a preferred date.', 422);
    if ($email !== '' && !$validEmail) out(false, 'Please enter a valid email address or leave it blank.', 422);
    $summary = "Experience: $event\nPreferred date: $date\nGuests: $guests\nEstimated total: $total";
    $ok = send($TO, 'New booking request: ' . $event . ' (' . $name . ')',
        "New booking request\n\nName: $name\nPhone: $phone\nEmail: " . ($email !== '' ? $email : '-') . "\n\n$summary\n", $validEmail ? $email : $TO);
    if ($validEmail) @send($email, 'Your Cafinity Roasters booking request',
        "Hi $name,\n\nThank you. We have received your booking request:\n\n$summary\n\nWe will contact you to confirm availability and payment details. "
        . "This is not a confirmed booking until we reply.\n\nCafinity Roasters Limited\nVictoria Plaza, 1st floor, 11th Parklands Rd, Westlands\n", $TO);

} elseif ($type === 'contact') {
    $topic = clean($d['topic'] ?? '', 60);
    $msg = mb_substr(trim(is_string($d['message'] ?? '') ? preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $d['message']) : ''), 0, 2000);
    if (!$validEmail) out(false, 'Please enter a valid email address.', 422);
    if ($msg === '') out(false, 'Please write a message.', 422);
    $ok = send($TO, '[' . $topic . '] ' . $name, "Topic: $topic\nName: $name\nEmail: $email\n\n$msg\n", $email);
    @send($email, 'We received your message, Cafinity Roasters',
        "Hi $name,\n\nThank you for contacting Cafinity Roasters about: $topic.\nWe have your message and will reply soon.\n\n"
        . "Cafinity Roasters Limited\nVictoria Plaza, 1st floor, 11th Parklands Rd, Westlands\n+254 742 993130 / +254 705 722 433\n", $TO);

} else {
    out(false, 'Invalid request.', 400);
}

if (empty($ok)) out(false, 'We could not send your request right now. Please use WhatsApp or call us.', 500);
out(true);
