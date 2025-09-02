<?php

/**
 * GTProPortal Payment Webhook Test Script
 * 
 * This script tests the payment webhook endpoint with sample data
 * to verify the integration is working correctly.
 */

// Configuration
$webhookUrl = 'http://localhost:8000/api/webhook/payment-notification';
$statusUrl = 'http://localhost:8000/api/webhook/payment-notification/status';

// Test payloads for different payment gateways
$testPayloads = [
    'techpay_successful' => [
        'bankCode' => '011',
        'bankName' => 'First Bank Nigeria',
        'channelCode' => 'WEB',
        'customerId' => 'CUST_001',
        'hash' => 'techpay_hash_12345',
        'narration' => 'Gaming tax payment via TechPay',
        'provider' => 'TechPay',
        'reference' => 'TB-001-123456',
        'sessionId' => 'TP_SESSION_001',
        'sourceAccount' => '1234567890',
        'sourceAccountName' => 'John Doe',
        'sourceBank' => 'First Bank Nigeria',
        'sourceBankCode' => '011',
        'status' => 'successful',
        'tranResponseCode' => '00',
        'tranResponseMessage' => 'Transaction successful',
        'transactionAmount' => '2500.00',
        'transactionDate' => date('Y-m-d\TH:i:s\Z'),
        'transactionFee' => '125.00',
        'transactionReference' => 'TP_' . date('YmdHis') . '_001',
        'virtualAccountName' => 'Lagos Gaming Tax Collection',
        'virtualAccountNo' => '9876543210'
    ],
    
    'etranzact_failed' => [
        'bankCode' => '058',
        'bankName' => 'GTBank',
        'channelCode' => 'BANK_TRANSFER',
        'customerId' => 'CUST_002',
        'hash' => 'etranzact_hash_67890',
        'narration' => 'Gaming tax payment via ETranzact',
        'provider' => 'ETranzact',
        'reference' => 'TB-002-789012',
        'sessionId' => 'ET_SESSION_002',
        'sourceAccount' => '0987654321',
        'sourceAccountName' => 'Jane Smith',
        'sourceBank' => 'GTBank',
        'sourceBankCode' => '058',
        'status' => 'failed',
        'tranResponseCode' => '51',
        'tranResponseMessage' => 'Insufficient funds',
        'transactionAmount' => '1500.00',
        'transactionDate' => date('Y-m-d\TH:i:s\Z'),
        'transactionFee' => '75.00',
        'transactionReference' => 'ET_' . date('YmdHis') . '_002',
        'virtualAccountName' => 'Lagos Gaming Tax Collection',
        'virtualAccountNo' => '9876543210'
    ],
    
    'upperlink_pending' => [
        'bankCode' => '044',
        'bankName' => 'Access Bank',
        'channelCode' => 'CARD',
        'customerId' => 'CUST_003',
        'hash' => 'upperlink_hash_11111',
        'narration' => 'Gaming tax payment via UPPERLINK',
        'provider' => 'UPPERLINK',
        'reference' => 'TB-003-345678',
        'sessionId' => 'UL_SESSION_003',
        'sourceAccount' => '5555666677778888',
        'sourceAccountName' => 'Bob Johnson',
        'sourceBank' => 'Access Bank',
        'sourceBankCode' => '044',
        'status' => 'pending',
        'tranResponseCode' => '09',
        'tranResponseMessage' => 'Transaction pending',
        'transactionAmount' => '3000.00',
        'transactionDate' => date('Y-m-d\TH:i:s\Z'),
        'transactionFee' => '150.00',
        'transactionReference' => 'UL_' . date('YmdHis') . '_003',
        'virtualAccountName' => 'Lagos Gaming Tax Collection',
        'virtualAccountNo' => '9876543210'
    ]
];

/**
 * Send HTTP POST request to webhook endpoint
 */
function sendWebhookRequest($url, $payload) {
    $ch = curl_init();
    
    curl_setopt_array($ch, [
        CURLOPT_URL => $url,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'User-Agent: WebhookTester/1.0'
        ],
        CURLOPT_TIMEOUT => 30,
        CURLOPT_CONNECTTIMEOUT => 10
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    
    curl_close($ch);
    
    return [
        'http_code' => $httpCode,
        'response' => $response,
        'error' => $error
    ];
}

/**
 * Test webhook status endpoint
 */
function testWebhookStatus($statusUrl) {
    echo "\n" . str_repeat("=", 60) . "\n";
    echo "TESTING WEBHOOK STATUS ENDPOINT\n";
    echo str_repeat("=", 60) . "\n";
    
    $ch = curl_init();
    
    curl_setopt_array($ch, [
        CURLOPT_URL => $statusUrl,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Accept: application/json',
            'User-Agent: WebhookTester/1.0'
        ],
        CURLOPT_TIMEOUT => 30
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    
    curl_close($ch);
    
    echo "Status URL: $statusUrl\n";
    echo "HTTP Code: $httpCode\n";
    
    if ($error) {
        echo "Error: $error\n";
    } else {
        echo "Response:\n";
        $decoded = json_decode($response, true);
        if ($decoded) {
            echo json_encode($decoded, JSON_PRETTY_PRINT) . "\n";
        } else {
            echo $response . "\n";
        }
    }
}

/**
 * Main testing function
 */
function runWebhookTests() {
    global $webhookUrl, $statusUrl, $testPayloads;
    
    echo "GTProPortal Payment Webhook Test Script\n";
    echo "======================================\n";
    echo "Webhook URL: $webhookUrl\n";
    echo "Test Time: " . date('Y-m-d H:i:s') . "\n\n";
    
    // Test webhook status first
    testWebhookStatus($statusUrl);
    
    // Test each payload
    foreach ($testPayloads as $testName => $payload) {
        echo "\n" . str_repeat("=", 60) . "\n";
        echo "TESTING: " . strtoupper(str_replace('_', ' ', $testName)) . "\n";
        echo str_repeat("=", 60) . "\n";
        
        echo "Payload:\n";
        echo json_encode($payload, JSON_PRETTY_PRINT) . "\n\n";
        
        echo "Sending request...\n";
        $result = sendWebhookRequest($webhookUrl, $payload);
        
        echo "HTTP Code: " . $result['http_code'] . "\n";
        
        if ($result['error']) {
            echo "Error: " . $result['error'] . "\n";
        } else {
            echo "Response:\n";
            $decoded = json_decode($result['response'], true);
            if ($decoded) {
                echo json_encode($decoded, JSON_PRETTY_PRINT) . "\n";
            } else {
                echo $result['response'] . "\n";
            }
        }
        
        // Small delay between requests
        sleep(1);
    }
    
    echo "\n" . str_repeat("=", 60) . "\n";
    echo "TESTING COMPLETED\n";
    echo str_repeat("=", 60) . "\n";
    
    // Test status again to see updated statistics
    testWebhookStatus($statusUrl);
}

// Run the tests
if (php_sapi_name() === 'cli') {
    runWebhookTests();
} else {
    echo "<pre>";
    runWebhookTests();
    echo "</pre>";
}

?>
