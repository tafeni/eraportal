# WebGuid API Integration Documentation

## Overview

The WebGuid API integration allows the GTPro Portal to generate WebGuids for tax bills through the external WebGuid service. When an operator creates a tax bill with agency and revenue codes, the system automatically calls the WebGuid API to generate a WebGuid for the tax bill. The WebGuid is then stored with the tax bill and displayed to the operator in a receipt format.

## API Endpoint

- **URL**: https://xxsg.ebs-rcm.com/Interface/Webguid
- **Method**: POST
- **Content-Type**: application/json

## Request Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| Pid | string | Operator RC Number (not taxpayer ID) |
| State | string | State code (always "XXSG") |
| Amount | string | Total tax amount |
| AgencyCode | string | Agency code |
| RevCode | string | Revenue code |
| AppliedDate | string | Applied date (format: "Month Year") |
| AssessmentRef | string | Assessment reference |
| Hash | string | SHA512 hash of (KEY + PID + State + Amount) |
| clientId | string | Client ID (ABC_CLIENT_ID) |

## Hash Computation

The hash is computed using SHA512 with the following concatenated values:
```
SHA512(KEY + PID + State + Amount)
```

Where:
- KEY is the API key from ABC_KEY environment variable
- PID is the operator's RC Number
- State is always "XXSG"
- Amount is the total tax amount as a string

## Response Format

### Success Response

```json
{
  "WebGuid": "19122170-7754472-194",
  "RespondCode": "SUCCESS",
  "ResponseDesc": "WebGuid Created",
  "StatusMessage": "WebGuid Created",
  "Status": "SUCCESS"
}
```

### Error Response

```json
{
  "status": "FAILED",
  "statusMessage": "Authentication Failed"
}
```

## Implementation Details

### Environment Configuration

Add the following variables to your `.env` file:

```
WEBGUID_API_URL=https://xxsg.ebs-rcm.com/Interface/Webguid
WEBGUID_STATE=XXSG
ABC_KEY=your_api_key_here
ABC_CLIENT_ID=your_client_id_here
```

### Database Schema

The WebGuid information is stored in the `tax_bills` table with the following fields:

- `web_guid`: The WebGuid returned by the API
- `web_guid_response`: The full JSON response from the API

### Integration Flow

1. **Tax Bill Creation**: When an operator creates a tax bill with agency and revenue codes, the system automatically calls the WebGuid API.
2. **API Call**: The `WebGuidService` handles the API communication, sending the required parameters and processing the response.
3. **Response Handling**: The API response is stored in the tax bill record and displayed to the operator.
4. **Receipt Display**: A receipt modal is displayed to the operator showing the WebGuid details.
5. **Download Option**: The operator can download a text receipt of the WebGuid information.

## Usage Example

```php
// Example of using the WebGuidService
$webGuidService = new WebGuidService();
$response = $webGuidService->generateWebGuid(
    $operator->rc_number, // Use operator's RC Number as PID
    $amount,
    $agencyCode,
    $revenueCode,
    $assessmentRef,
    $appliedDate
);

if ($response['success']) {
    // Handle successful response
    $webGuid = $response['data']['WebGuid'];
} else {
    // Handle error response
    $errorMessage = $response['message'];
}
```

## Frontend Components

The WebGuid receipt is displayed using the `WebGuidReceipt` React component, which shows:

- WebGuid value
- Status
- Response description
- Status message
- Date
- Download button for the receipt

## Troubleshooting

If you encounter issues with the WebGuid API integration, check the following:

1. Verify that the ABC_KEY and ABC_CLIENT_ID environment variables are correctly set.
2. Check the Laravel logs for API request and response details.
3. Ensure that the agency and revenue codes are valid and active.
4. Verify that the operator has a valid RC Number.

## Security Considerations

- The ABC_KEY and ABC_CLIENT_ID should be kept secure and not exposed in client-side code.
- All API communication is logged for audit purposes.
- The WebGuid API uses HTTPS for secure communication.
