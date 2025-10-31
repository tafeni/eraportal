# External Payments Feature Documentation

## Overview
The External Payments feature allows operators to process payments using externally generated bill references (not created within the GamingTaxPro system) while maintaining complete audit trails and transaction records.

## Implementation Date
October 31, 2025

## Features Implemented

### 1. Database Infrastructure
**Migration:** `2025_10_31_204701_create_external_payments_table.php`

**Table Structure:**
- `id` - Primary key
- `operator_id` - Foreign key to operators table
- `user_id` - Foreign key to users table (who initiated the payment)
- `bill_reference` - Unique external bill reference
- `payment_gateway` - Selected gateway (techpay or etranzact)
- `amount` - Payment amount (optional, for record keeping)
- `description` - Payment description (optional)
- `status` - Payment status (pending, processing, completed, failed)
- `gateway_response` - Response from payment gateway
- `payment_initiated_at` - Timestamp when payment was initiated
- `payment_completed_at` - Timestamp when payment was completed
- `metadata` - JSON field for additional data
- Comprehensive indexes for performance optimization

### 2. Backend Components

#### **ExternalPayment Model** (`app/Models/ExternalPayment.php`)
- Complete Eloquent model with relationships
- Helper methods:
  - `getGatewayUrl()` - Generates gateway-specific payment URL
  - `markAsProcessing()` - Updates status to processing
  - `markAsCompleted()` - Updates status to completed
  - `markAsFailed()` - Updates status to failed
- Relationships:
  - `operator()` - Belongs to Operator
  - `user()` - Belongs to User (who created the payment)

#### **ExternalPaymentController** (`app/Http/Controllers/Operator/ExternalPaymentController.php`)
**Methods:**
1. `index()` - List all external payments with filtering and pagination
   - Filter by status (all, pending, processing, completed, failed)
   - Filter by gateway (all, techpay, etranzact)
   - Search by bill reference
   - Statistics dashboard
   
2. `create()` - Show payment creation form
   
3. `store()` - Create new external payment record
   - Validates bill reference uniqueness
   - Creates payment record
   - Returns gateway URL for frontend to open
   - Comprehensive logging
   
4. `show()` - Display payment details with timeline
   
5. `updateStatus()` - Update payment status (completed/failed)

**Security Features:**
- Operator/operator staff access control
- User-operator association validation
- Comprehensive audit logging
- Database transactions for data integrity

### 3. Frontend Components

#### **Index Page** (`resources/js/Pages/Operator/ExternalPayments/Index.jsx`)
**Features:**
- **Statistics Dashboard:**
  - Total payments count
  - Pending payments count
  - Completed payments count
  - Total amount processed
  
- **Advanced Filtering:**
  - Search by bill reference
  - Filter by status
  - Filter by payment gateway
  - Clear filters functionality
  
- **Payments Table:**
  - Bill reference with description
  - Payment gateway badges
  - Amount display
  - Status indicators with icons
  - Initiated by user information
  - Date display
  - View details link
  
- **Pagination:**
  - 20 records per page
  - Navigation links
  - Results count display

#### **Create Page** (`resources/js/Pages/Operator/ExternalPayments/Create.jsx`)
**Features:**
- **Operator Information Display:**
  - Company name (CoyRemitterName)
  - RC Number
  
- **Form Fields:**
  - Bill Reference (required, unique validation)
  - Payment Gateway Selection (TechPay or ETranzact)
    - Visual gateway cards with descriptions
    - Radio button selection
  - Amount (optional, for record keeping)
  - Description (optional, textarea)
  
- **Gateway Preview:**
  - Shows selected gateway information
  - Explains redirection process
  
- **Process Flow:**
  1. Submit form
  2. Create payment record via AJAX
  3. Open payment gateway in new tab
  4. Redirect to payments list
  
- **Help Section:**
  - Step-by-step instructions
  - Clear user guidance

#### **Show/Detail Page** (`resources/js/Pages/Operator/ExternalPayments/Show.jsx`)
**Features:**
- **Payment Information Card:**
  - Bill reference (monospace display)
  - Payment gateway
  - Amount
  - Status with icon
  - Description
  - Gateway response
  
- **Payment Timeline:**
  - Payment Created
  - Payment Initiated
  - Payment Completed/Failed
  - Timestamps for each event
  - Visual timeline with icons
  
- **Actions Sidebar:**
  - Reopen Gateway (for processing status)
  - Mark as Completed (for processing status)
  - Mark as Failed (for processing status)
  - Proceed to Payment (for pending status)
  
- **Information Panels:**
  - Operator information
  - User who initiated payment
  
- **Status Management:**
  - Confirmation dialogs
  - Status update functionality

### 4. Routes Configuration

**Location:** `routes/web.php`

**Routes Added:**
```php
Route::middleware(['auth', 'operator'])->group(function () {
    // External Payments
    Route::get('/operator/external-payments', [ExternalPaymentController::class, 'index'])
        ->name('operator.external-payments.index');
    
    Route::get('/operator/external-payments/create', [ExternalPaymentController::class, 'create'])
        ->name('operator.external-payments.create');
    
    Route::post('/operator/external-payments', [ExternalPaymentController::class, 'store'])
        ->name('operator.external-payments.store');
    
    Route::get('/operator/external-payments/{id}', [ExternalPaymentController::class, 'show'])
        ->name('operator.external-payments.show');
    
    Route::post('/operator/external-payments/{id}/update-status', [ExternalPaymentController::class, 'updateStatus'])
        ->name('operator.external-payments.update-status');
});
```

### 5. Navigation Integration

**Updated Files:**
- `resources/js/Layouts/AuthenticatedLayout.jsx` - Static menu array updated
- `database/seeders/HierarchicalMenuItemSeeder.php` - Database menu item added

**Menu Item Added to Database:**
```php
[
    'name' => 'operator_external_payments',
    'display_name' => 'External Payments',
    'icon' => '💰',
    'url' => '/operator/external-payments',
    'category' => 'operator',
    'sort_order' => 5,
    'active' => true,
    'required_permissions' => ['manage_operator_external_payments']
]
```

**Static Menu Item Added:**
```javascript
{ name: 'External Payments', href: '/operator/external-payments', icon: '💰' }
```

**Position:** Between "Tax Bills" and "Profile" in operator menu (sort_order: 5)

**Menu Assignment:**
- Automatically assigned to all existing operator users via `AssignExternalPaymentsMenuSeeder`
- Will be available for assignment to new operators during user creation
- Follows the hierarchical menu assignment system

## Payment Gateway Integration

### TechPay
**URL Format:** `https://test.techpay.ng/#/etax/make_payment/Webguid/{bill_reference}`

### ETranzact
**URL Format:** `https://app.credodemo.com/etranzact-lirs?ref={bill_reference}&type=webguid`

## Access Control

### Authorized Users:
- Operators
- Operator Staff (staff with operator parent)

### Authorization Flow:
1. Check user role (operator or staff)
2. If staff, load parent relationship
3. Verify operator or operator staff status
4. Get appropriate operator record
5. Validate operator ownership of resources

## Data Flow

### Creating External Payment:
```
1. User fills form with bill reference and details
2. Frontend submits via AJAX to store endpoint
3. Backend validates uniqueness of bill reference
4. Create external_payments record with status='pending'
5. Mark as 'processing' and set payment_initiated_at
6. Return gateway URL to frontend
7. Frontend opens gateway URL in new tab
8. Frontend redirects to external payments list
9. Comprehensive logging throughout
```

### Payment Status Updates:
```
1. User views payment details
2. Clicks status update button (Mark as Completed/Failed)
3. Confirmation dialog
4. POST to update-status endpoint
5. Backend updates status and timestamps
6. Logs status change
7. Returns to detail page with success message
```

## Audit Trail & Logging

### Logged Events:
1. **Payment Creation:**
   - External payment ID
   - Operator ID
   - User ID
   - Bill reference
   - Payment gateway
   - Amount
   - Timestamp

2. **Status Updates:**
   - External payment ID
   - Operator ID
   - User ID
   - New status
   - Timestamp

### Metadata Stored:
- IP address
- User agent
- Custom data as needed

## Statistics & Reporting

### Available Metrics:
- Total payments count
- Pending payments count
- Completed payments count
- Failed payments count
- Total amount processed (completed only)
- Payments by gateway
- Payments by date range

## User Interface Features

### Professional Design Elements:
- **Color-Coded Status Badges:**
  - Pending: Yellow
  - Processing: Blue
  - Completed: Green
  - Failed: Red

- **Gateway Identification:**
  - TechPay: Purple badge
  - ETranzact: Indigo badge

- **Icons:**
  - Status icons (CheckCircle, Clock, XCircle)
  - Action icons (Plus, Search, Filter, ExternalLink)
  - Information icons (Info, DollarSign)

- **Responsive Design:**
  - Mobile-friendly tables
  - Adaptive grid layouts
  - Touch-friendly buttons

## Testing Checklist

### Functional Testing:
- [ ] Create external payment with TechPay gateway
- [ ] Create external payment with ETranzact gateway
- [ ] Verify bill reference uniqueness validation
- [ ] Test gateway URL generation
- [ ] Verify new tab opening
- [ ] Test payment status updates
- [ ] Verify filtering functionality
- [ ] Test search functionality
- [ ] Verify pagination
- [ ] Test operator staff access

### Security Testing:
- [ ] Verify operator-only access
- [ ] Test operator staff access control
- [ ] Verify operator data isolation
- [ ] Test bill reference uniqueness across operators
- [ ] Verify authorization on all endpoints

### UI/UX Testing:
- [ ] Verify responsive design on mobile
- [ ] Test all form validations
- [ ] Verify error message display
- [ ] Test success notifications
- [ ] Verify loading states
- [ ] Test confirmation dialogs

## Future Enhancements

### Potential Improvements:
1. **Webhook Integration:**
   - Receive payment status updates from gateways
   - Auto-update payment status
   
2. **Batch Processing:**
   - Import multiple bill references via CSV
   - Bulk status updates
   
3. **Advanced Reporting:**
   - Export payments to CSV/Excel
   - Generate payment reports
   - Analytics dashboard
   
4. **Email Notifications:**
   - Payment initiated notification
   - Payment completed notification
   - Payment failed notification
   
5. **Payment Reconciliation:**
   - Match with gateway transactions
   - Automatic reconciliation reports

## Support & Maintenance

### Common Issues:

**Issue:** Bill reference already exists
**Solution:** Each bill reference must be unique across the system

**Issue:** Gateway URL not opening
**Solution:** Check browser pop-up blocker settings

**Issue:** Status not updating
**Solution:** Verify user has proper authorization

### Maintenance Tasks:
- Regular database backups
- Monitor payment status distribution
- Review failed payments
- Audit log analysis
- Performance optimization

## Conclusion

The External Payments feature provides a comprehensive solution for operators to process payments with externally generated bill references while maintaining complete audit trails and transaction records. The system is secure, scalable, and user-friendly, with professional UI components and robust backend infrastructure.

---

**Documentation Version:** 1.0  
**Last Updated:** October 31, 2025  
**Author:** GamingTaxPro Development Team
