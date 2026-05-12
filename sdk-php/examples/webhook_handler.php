<?php
require_once __DIR__ . '/../src/UmojaPay.php';
use UmojaPay\UmojaPay;

$umoja = new UmojaPay([
    'apiKey' => 'YOUR_API_KEY',
    'apiSecret' => 'YOUR_API_SECRET'
]);

// 1. Get raw input
$raw_payload = file_get_contents('php://input');
$payload = json_decode($raw_payload, true);

// 2. Get signature from headers
$headers = getallheaders();
$signature = $headers['X-Signature'] ?? '';

// 3. Verify and Process
if ($umoja->verifyWebhook($payload, $signature)) {
    // Logic to update your order in database
    file_put_contents('log.txt', "Payment Success: " . $payload['reference'], FILE_APPEND);
    
    http_response_code(200);
    echo json_encode(["status" => "success"]);
} else {
    http_response_code(401);
    echo json_encode(["status" => "unauthorized"]);
}
