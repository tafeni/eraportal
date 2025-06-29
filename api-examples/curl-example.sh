#!/bin/bash

# Example API request to submit a winning record
# Replace YOUR_API_KEY with your actual operator API key

curl -X POST "http://localhost/gtproportal/public/api/v1/winning-records" \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: YOUR_API_KEY" \
  -d '{
    "fullname": "John Doe Smith",
    "type_of_game": "Sports Betting",
    "total_amount_won": 150000.00,
    "date_of_transaction": "2024-06-17",
    "bvn": "12345678901",
    "nin": "98765432109",
    "email": "john.smith@example.com",
    "contact_address": "123 Main Street, Lagos, Nigeria",
    "telephone": "+2348012345678",
    "marital_status": "single",
    "gender": "male",
    "transaction_reference": "BET-20240617-001",
    "bet_amount": 5000.00
  }'

# Get API documentation
echo -e "\n\n=== API Documentation ==="
curl "http://localhost/gtproportal/public/api/v1/docs"
