# GTP Tax Portal API - Swagger Integration Test Guide

## Overview
The GTP Tax Portal API provides comprehensive Swagger/OpenAPI documentation for betting operators to submit **punters' winning records** for consumption tax collection. The system automatically handles taxpayer registration and tax calculation.

## Business Context
- **Purpose**: Collection of 5% consumption tax on punters' winnings from betting operations
- **Data Flow**: Operators submit winning records → System creates/updates taxpayer records → Calculates tax → Records transactions
- **Transactions Table**: Contains punters' winning records, not generic transactions

## Access Documentation

### Interactive Swagger UI
- **URL**: http://localhost:8000/api/documentation
- **Features**: 
  - Interactive API testing
  - Request/response examples
  - Validation details
  - Authentication requirements

### API Information Endpoint
- **URL**: http://localhost:8000/api/v1/docs
- **Response**: Provides links to Swagger documentation

## Authentication

All API endpoints require an `X-API-KEY` header:

```bash
X-API-KEY: your-operator-api-key
```

## Testing with Swagger UI

1. **Open Swagger UI**: Navigate to http://localhost:8000/api/documentation
2. **Authorize**: Click the "Authorize" button and enter your API key
3. **Test Endpoints**: 
   - Expand any endpoint section
   - Click "Try it out"
   - Fill in required parameters
   - Click "Execute" to test

## Available Endpoints

### 1. Submit Winning Records (Recommended for New Punters)
- **Endpoint**: `POST /api/v1/winning-records`
- **Purpose**: Submit complete punter winning details with automatic taxpayer creation
- **Features**: Auto-creates taxpayer records for new punters, calculates 5% consumption tax, records winning transactions
- **Use Case**: When punter may not be registered in the tax system

### 2. Submit Transactions (For Existing Taxpayers)
- **Endpoint**: `POST /api/v1/transactions`
- **Purpose**: Submit punter winning records for existing taxpayers only
- **Requirement**: Punter must already be registered as a taxpayer in the system
- **Use Case**: When you know the punter's tax ID and they're already registered

### 3. Verify Taxpayer
- **Endpoint**: `GET /api/v1/taxpayers/verify/{tax_id}`
- **Purpose**: Check if punter is registered as taxpayer and get basic info
- **Use Case**: Before deciding which endpoint to use for winning record submission

### 4. Get Tax Bills
- **Endpoint**: `GET /api/v1/tax-bills/{tax_id}`
- **Purpose**: Retrieve punter's tax bills and related winning records
- **Use Case**: View all winning transactions and tax obligations for a specific punter

## Benefits of Swagger Integration

1. **Professional Documentation**: Industry-standard OpenAPI 3.0 specification
2. **Interactive Testing**: Test APIs directly from the browser
3. **Clear Examples**: Request/response samples for all endpoints
4. **Validation Details**: See exact field requirements and formats
5. **Easy Integration**: Generate client code from OpenAPI spec
6. **Consistent Updates**: Documentation updates automatically with code changes

## Migration Notes

- Old JSON documentation endpoint (`/api/v1/docs`) now redirects to Swagger UI
- All existing endpoints remain fully functional
- API contracts unchanged - only documentation format improved
- Backward compatibility maintained

## Next Steps

1. Bookmark the Swagger UI URL for easy access
2. Use the interactive testing to familiarize yourself with endpoints
3. Update your integration documentation to reference Swagger UI
4. Consider generating client SDKs from the OpenAPI specification

For technical support, contact: support@gtptaxportal.gov.ng
