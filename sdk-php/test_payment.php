<?php

require_once 'src/UmojaPay.php';

use UmojaPay\UmojaPay;

// 1. UmojaPay App Credentials (Kutoka kwenye Dashboard yako ya UmojaPay)
$config = [
    'apiKey' => 'tzp_live_90c38006ec49c81b808306e1c7f93faa', // <--- WEKA KEY YAKO HALISI HAPA
    'apiSecret' => '7210d3086634df5ce4f3e52f285cb360f68898a66dfd4d4b67c17e7023c265c4',      // <--- WEKA SECRET YAKO HALISI HAPA
    'gatewayUrl' => 'http://127.0.0.1:4000'
];

try {
    $umoja = new UmojaPay($config);

    echo "--- UmojaPay PHP SDK [PRODUCTION TEST] ---\n";

    echo "Initiating Live ClickPesa Payment...\n";

    // 2. Request Payment with Live Credentials
    $payment = $umoja->requestPayment([
        'amount' => 1000,
        'phone' => '255714542241',
        'reference' => 'PHP-LIVE-' . time(),
        // Hii sehemu inaiambia Gateway itumie ClickPesa Live
        'live_credentials' => [
            'gateway' => 'clickpesa',
            'apiKey' => 'IDhVQhSpW1EEpUe8d9co4vo6Jlvk1wD7', // <--- WEKA CLICKPESA CLIENT ID HAPA
            'apiSecret' => 'SKWpdLjsDIIBxG2pCTpYRKq55144PStwak0xw8WPzY', // <--- WEKA CLICKPESA SECRET HAPA
            'environment' => 'production'
        ]
    ]);

    echo "SUCCESS: Payment Queued via ClickPesa!\n";
    echo "Transaction ID: " . $payment->transactionId . "\n";
    echo "Check your phone for USSD Push...\n";

} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
