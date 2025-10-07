<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'mailgun' => [
        'domain' => env('MAILGUN_DOMAIN'),
        'secret' => env('MAILGUN_SECRET'),
        'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
        'scheme' => 'https',
    ],

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'payerid' => [
        'api_url' => env('PAYERID_API_URL', 'https://revpay.ebs-rcm.com/BankPay/interface/CreatePIDNIN'),
        'client_id' => env('ABC_CLIENT_ID'),
        'key' => env('ABC_KEY'),
        'state' => env('WEBGUID_STATE', 'LASG'),
    ],

    'webguid' => [
        'url' => env('WEBGUID_API_URL', 'https://revpay.ebs-rcm.com/BankPay/interface/Webguid'),
        'state' => env('WEBGUID_STATE', 'LASG'),
        'key' => env('ABC_KEY'),
        'client_id' => env('ABC_CLIENT_ID'),
    ],

    'withholding' => [
        'url' => env('WITHHOLDING_API_URL', 'http://xxsg.ebs-rcm.com/Interface/withholdingtax'),
        'state' => env('WEBGUID_STATE', 'LASG'),
        'key' => env('ABC_KEY'),
        'client_id' => env('ABC_CLIENT_ID'),
    ],

];
