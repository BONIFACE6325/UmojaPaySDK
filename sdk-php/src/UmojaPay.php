<?php

namespace UmojaPay;

class UmojaPay {
    private $apiKey;
    private $apiSecret;
    private $environment;
    private $gatewayUrl;

    /**
     * Initialize the UmojaPay Client
     */
    public function __construct(array $config) {
        $this->apiKey = trim($config['apiKey'] ?? '');
        $this->apiSecret = trim($config['apiSecret'] ?? '');
        $this->environment = $config['environment'] ?? 'sandbox';
        $this->gatewayUrl = $config['gatewayUrl'] ?? 'http://127.0.0.1:4000';

        if (empty($this->apiKey) || empty($this->apiSecret)) {
            throw new \Exception("UmojaPay Error: API Key and Secret are required.");
        }
    }

    /**
     * Request a payment from a customer (USSD Push)
     */
    public function requestPayment(array $data) {
        $url = "{$this->gatewayUrl}/api/payment";
        
        // Ensure phone is normalized
        if (isset($data['phone']) && strpos($data['phone'], '0') === 0) {
            $data['phone'] = '255' . substr($data['phone'], 1);
        }

        $payload = json_encode($data);
        $signature = $this->generateSignature($payload);

        return $this->makeRequest('POST', $url, $payload, [
            'authorization: Bearer ' . $this->apiKey,
            'x-api-secret: ' . $this->apiSecret,
            'x-signature: ' . $signature,
            'content-type: application/json'
        ]);
    }

    /**
     * Query the status of a transaction
     */
    public function checkStatus($reference) {
        $url = "{$this->gatewayUrl}/api/status/" . urlencode($reference);
        
        return $this->makeRequest('GET', $url, null, [
            'Authorization: Bearer ' . $this->apiKey,
            'X-API-Secret: ' . $this->apiSecret
        ]);
    }

    /**
     * Verify a webhook signature from the platform
     */
    public function verifyWebhook($payload, $signature) {
        if (empty($signature)) return false;
        
        $dataString = is_array($payload) ? json_encode($payload) : $payload;
        $computed = hash_hmac('sha256', $dataString, $this->apiSecret);
        
        return hash_equals(strtolower($computed), strtolower($signature));
    }

    /**
     * Generate HMAC Signature for requests
     */
    private function generateSignature($dataString) {
        return hash_hmac('sha256', $dataString, $this->apiSecret);
    }

    /**
     * Internal CURL helper for API requests
     */
    private function makeRequest($method, $url, $payload = null, $headers = []) {
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);

        if ($payload && $method === 'POST') {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
        }

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($error) {
            throw new \Exception("UmojaPay Network Error: " . $error);
        }

        $data = json_decode($response, true);
        if ($httpCode >= 400) {
            throw new \Exception("UmojaPay API Error ({$httpCode}): " . ($data['error'] ?? $response));
        }

        return (object)$data;
    }
}
