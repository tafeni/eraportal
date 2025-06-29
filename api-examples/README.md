# GTP Tax Portal API - Punters' Winning Records Integration

## Overview

This directory contains examples and documentation for integrating with the GTP Tax Portal API to submit **punters' winning records** for consumption tax collection.

## Business Context

The GTP Tax Portal collects 5% consumption tax on punters' winnings from betting operations. Betting operators are required to submit winning records when their customers (punters) win bets above certain thresholds.

**Key Points:**
- **Transactions table contains punters' winning records**, not generic transactions
- **Automatic taxpayer management**: System creates taxpayer records for new punters automatically
- **5% consumption tax** calculated automatically on winning amounts
- **Unique identification**: Uses BVN/NIN to identify and manage punters as taxpayers

## API Endpoint: Submit Winning Records

**Endpoint:** `POST /api/v1/winning-records`

**Purpose:** Submit complete punter winning details for tax collection. The system automatically:
1. Identifies existing punters using BVN/NIN
2. Creates new taxpayer records for first-time winners
3. Updates existing punter information with latest details
4. Calculates 5% consumption tax on winning amount
5. Records the winning transaction for tax billing

### Authentication

Include your operator API key in the request header:
```
X-API-KEY: your-operator-api-key
```

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| fullname | string | Full name of the punter (max 255 chars) |
| type_of_game | string | Type of betting game (max 100 chars) |
| total_amount_won | numeric | Total amount won by punter (min 0) |
| date_of_transaction | date | Date of winning transaction (YYYY-MM-DD) |
| bvn | string | Bank Verification Number (11 chars) |
| nin | string | National Identification Number (11 chars) |
| email | email | Punter's email address |
| contact_address | string | Punter's contact address (max 500 chars) |
| telephone | string | Punter's telephone number (max 20 chars) |
| marital_status | enum | single, married, divorced, or widowed |
| gender | enum | male or female |
| transaction_reference | string | Unique transaction reference |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| bet_amount | numeric | Amount initially bet (min 0) |

### Example Request

See `winning-record-example.json` for a complete example.

### Example Response

```json
{
  "success": true,
  "message": "Winning record processed successfully",
  "data": {
    "transaction_id": 123,
    "taxpayer_id": "TAX000456",
    "taxpayer_created": true,
    "tax_amount": 7500.00,
    "taxpayer_name": "John Doe Smith"
  }
}
```

### Tax Calculation

Tax is automatically calculated at 5% of the winning amount.

### How It Works

1. **Taxpayer Check**: The system checks if a taxpayer exists with the provided BVN or NIN
2. **Auto-Creation**: If no taxpayer exists, a new one is created with a unique Tax ID
3. **Data Update**: If taxpayer exists, their information is updated with the latest details
4. **Transaction Recording**: A new transaction record is created linking the operator, taxpayer, and winning details
5. **Tax Calculation**: Tax amount is calculated and stored

### API Documentation

Get complete API documentation:
```
GET /api/v1/docs
```

### Testing

Use the provided `curl-example.sh` script to test the API:

```bash
# Make the script executable
chmod +x curl-example.sh

# Run the test
./curl-example.sh
```

**Note:** Replace `YOUR_API_KEY` with your actual operator API key before testing.
