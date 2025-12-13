# GTProPortal System Modules Overview

## Document Information
**System**: GTProPortal - Withholding Tax (WHT) Collection System  
**Purpose**: Comprehensive overview of key system modules  
**Last Updated**: December 12, 2025  
**Version**: 1.0

---

## Table of Contents
1. [Dashboards](#dashboards)
2. [Reporting Modules](#reporting-modules)
3. [Tax ID Generation](#tax-id-generation)
4. [Operator Self-Service Tools](#operator-self-service-tools)
5. [Compliance Views](#compliance-views)

---

## 1. Dashboards

### 1.1 Admin Dashboard
**Location**: `/dashboard` (Admin/Superadmin users)  
**Purpose**: Centralized administrative oversight and system monitoring

**Key Features**:
- **System-Wide Statistics**: Total operators, taxpayers, transactions, and tax bills
- **Financial Overview**: Total winnings, tax collected, compliance rates
- **Real-Time Metrics**: Active operators, pending bills, recent activities
- **Visual Analytics**: Charts and graphs for trend analysis
- **Quick Actions**: Direct access to user management, operator management, and system settings

**Data Sources**:
- Operators table (operator counts and status)
- Taxpayers table (taxpayer registration data)
- Transactions table (winning records and tax calculations)
- Tax Bills table (billing and payment status)

**User Roles with Access**: Superadmin, Admin

---

### 1.2 Operator Dashboard
**Location**: `/dashboard` (Operator users)  
**Purpose**: Operator-specific performance monitoring and transaction management

**Key Features**:
- **Financial Statistics Cards**:
  - Total Winnings: Cumulative winning amounts processed
  - Tax Amount: Total 5% WHT collected
  - Unique Punters: Count of distinct taxpayers
  - Compliance Rate: Percentage of paid vs total tax bills

- **Period Selector**: Daily, Weekly, Monthly, Yearly views
- **Transaction Trends**: Visual charts showing winning patterns
- **Top Winners**: List of highest-winning punters in selected period
- **Recent Activities**: Latest transactions and tax bill updates
- **Quick Actions**: Submit winnings, view tax bills, manage taxpayers

**Data Sources**:
- Transactions filtered by operator_id
- Tax Bills filtered by operator_id
- Taxpayers associated with operator's transactions

**User Roles with Access**: Operator, Operator Staff

---

## 2. Reporting Modules

### 2.1 Operator Reports
**Location**: `/operator/reports`  
**Purpose**: Comprehensive financial and operational reporting for operators

**Report Types**:

#### A. Monthly Summary Report
- **Data Included**:
  - Total transactions and winning amounts
  - Tax collected breakdown
  - Bill generation and payment status
  - Month-over-month comparisons
  - Taxpayer activity statistics

#### B. Tax Compliance Report
- **Data Included**:
  - Compliance rate calculations
  - Paid vs unpaid bills analysis
  - Overdue bills identification (30+ days)
  - Payment timeline tracking
  - Compliance trends over time

#### C. Annual Overview Report
- **Data Included**:
  - Year-to-date financial summary
  - Quarterly performance breakdown
  - Annual tax collection totals
  - Taxpayer growth metrics
  - Historical trend analysis

**Advanced Features**:
- **Professional Query Tool**: Date range filtering with quick period selection
- **Status Filtering**: Filter by transaction status (pending, billed, paid)
- **Bill Status Filtering**: All bills, pending, paid, overdue
- **Export Capabilities**: CSV export with applied filters
- **Real-Time Updates**: All metrics update based on selected filters

**Financial Dashboard Cards**:
1. Total Value of Stake (₦) - Sum of all bet amounts
2. Total Number of Bills - Count of all generated bills
3. Total Value of All Bills (₦) - Sum of all bill amounts
4. Total Value of Bills Paid (₦) - Sum of paid bill amounts
5. Total Value of Bills Pending (₦) - Sum of unpaid bill amounts

**User Roles with Access**: Operator, Operator Staff

---

### 2.2 Admin Analytics Dashboard
**Location**: `/analytics`  
**Purpose**: Government-level analytics for policy and decision-making

**Analytics Categories**:

#### A. Revenue Analytics
- Total tax revenue collected
- Revenue by operator
- Revenue trends over time
- Revenue projections

#### B. Operator Performance Analytics
- Operator compliance rankings
- Transaction volume by operator
- Tax collection efficiency
- Operator growth metrics

#### C. Taxpayer Analytics
- Total registered taxpayers
- Taxpayer activity patterns
- Geographic distribution
- Demographic insights (public servants, game types)

#### D. Compliance Analytics
- System-wide compliance rates
- Non-compliant operators identification
- Payment delay analysis
- Risk assessment metrics

**Advanced Filtering**:
- Date range selection
- Operator-specific filtering
- Status-based filtering
- Custom query parameters

**User Roles with Access**: Superadmin, Admin

---

## 3. Tax ID Generation

### 3.1 PayerID Registration System
**Purpose**: Automated taxpayer identification using National Identification Number (NIN)

**Process Flow**:

#### Step 1: Transaction Submission
- Operators submit winning records via API or CSV upload
- System creates taxpayer records with punter details
- Initial records created without tax_id (pending registration)

#### Step 2: NIN-Based Registration
**Location**: `/operator/taxpayers` (filter: Without Tax ID)

**Features**:
- **Checkbox Selection**: Select multiple taxpayers without tax_id
- **Bulk Registration**: Register PayerID for multiple taxpayers simultaneously
- **NIN Validation**: Ensures taxpayers have valid NIN before processing
- **Job Queue Processing**: Uses `RegisterPayerIdJob` for asynchronous processing

**API Integration**:
- **Endpoint**: External PayerID registration API (government system)
- **Request Data**: Taxpayer NIN, personal details, operator information
- **Response**: Unique tax_id (PayerID) assigned to taxpayer
- **Update**: System updates taxpayer record with received tax_id

#### Step 3: Tax ID Assignment
- Successful API response updates `taxpayers.tax_id` field
- Taxpayer now has valid PayerID for tax compliance
- Future transactions automatically linked to tax_id

**Alternative Registration Methods**:
1. **Manual Entry**: Admin can manually assign tax_id if known
2. **CSV Import**: Bulk import taxpayers with existing tax_ids
3. **API Submission**: Include tax_id in winning record submission

**Data Fields Involved**:
- `taxpayers.tax_id` - Unique PayerID (nullable until registered)
- `taxpayers.nin` - National Identification Number (required for registration)
- `taxpayers.bvn` - Bank Verification Number (optional)
- `taxpayers.first_name`, `taxpayers.last_name` - Personal details

**User Roles with Access**: Operator, Operator Staff (for their taxpayers)

---

### 3.2 Tax ID Validation
**Purpose**: Verify taxpayer tax_id before transaction processing

**Validation Points**:
- Transaction submission via API
- Tax bill generation
- WHT filing
- Compliance reporting

**Validation Rules**:
- Tax ID format validation
- Existence check in taxpayers table
- Operator association verification
- Active status confirmation

---

## 4. Operator Self-Service Tools

### 4.1 Transaction Management
**Location**: `/operator/transactions`

**Capabilities**:
- **View Transactions**: Complete list of submitted winning records
- **Filter Options**:
  - By status (pending, billed, paid)
  - By tax ID status (with/without tax_id)
  - By date range
  - By taxpayer search
- **Bulk Upload**: CSV import for multiple winning records
- **Individual Submission**: Single transaction entry form
- **Export**: Download transaction history as CSV
- **WHT Submission**: Submit withholding tax for billed transactions

---

### 4.2 Taxpayer Management
**Location**: `/operator/taxpayers`

**Capabilities**:
- **View Taxpayers**: List of all punters associated with operator
- **Search & Filter**: Find taxpayers by name, tax_id, NIN, email
- **Edit Taxpayer**: Update taxpayer information
  - Personal details (names, DOB, gender, occupation)
  - Contact information (email, phone, address)
  - Tax identification (tax_id, BVN, NIN)
  - Status management (active/inactive)
- **PayerID Registration**: Bulk register tax_ids using NIN
- **Export**: Download taxpayer list with transaction history
- **Transaction History**: View all transactions for specific taxpayer

---

### 4.3 Tax Bill Management
**Location**: `/operator/tax-bills`

**Capabilities**:
- **View Tax Bills**: List of all generated bills (paid and unpaid)
- **Bill Types**:
  - Single Taxpayer Bills: For individual punter winnings
  - Consolidated Bills: Multiple taxpayers in one bill
- **Bill Details**:
  - Bill reference number
  - Total amount (5% WHT)
  - Transaction count
  - Taxpayer count (for consolidated bills)
  - Status (paid/unpaid)
  - Due date
- **Payment Options**:
  - TechPay Gateway integration
  - ETranzact Gateway integration
  - Payment gateway selection interface
- **Download Options**:
  - PDF download for record-keeping
  - Print-friendly format
  - Email delivery
- **Query Transactions**: Search transactions for bill generation

---

### 4.4 Profile Management
**Location**: `/operator/profile`

**Capabilities**:
- **View Profile**: Display operator company information
- **Edit Profile**:
  - Corporate Tax Name (CoyRemitterName)
  - RC Number (registration number)
  - Company email
  - Contact person
  - Phone number
  - Address
  - Status (active/inactive)
- **Security Settings**: Password change, account preferences

---

### 4.5 Support System
**Location**: `/operator/support`

**Capabilities**:
- **Create Support Tickets**:
  - Category selection (Technical, Billing, Account, General)
  - Priority levels (Low, Medium, High, Urgent)
  - File attachments support
  - Detailed description
- **View Tickets**: List of submitted support tickets
- **Ticket Details**: View conversation history and responses
- **FAQ Section**: Searchable knowledge base
- **Contact Information**: Support phone, email, live chat
- **System Status**: Real-time API and service status

---

## 5. Compliance Views

### 5.1 Audit and Compliance Dashboard
**Location**: `/audit` (Admin users)

**Purpose**: Monitor system-wide tax compliance and identify risks

**Key Metrics**:
- **Total Transactions**: System-wide winning records count
- **Total Tax Bills**: All generated bills count
- **Compliance Rate**: Percentage of paid bills vs total bills
- **Overdue Bills**: Count of bills pending 30+ days

**Compliance Monitoring Tabs**:

#### A. Overview Tab
- High-level compliance statistics
- Recent audit activities timeline
- Quick access to compliance reports

#### B. Operator Compliance Tab
**Data Displayed**:
- Operator name (Corporate Tax Name)
- Total transactions submitted
- Total tax bills generated
- Tax amount collected
- Bills paid count
- Compliance rate percentage
- Status indicator (color-coded)

**Compliance Rating**:
- 🟢 Green (>90%): Excellent compliance
- 🟡 Yellow (70-90%): Moderate compliance
- 🔴 Red (<70%): Poor compliance - requires attention

#### C. Audit Trail Tab
- Chronological activity log
- Transaction submissions
- Tax bill generations
- Payment records
- System changes

#### D. Compliance Trends Tab
- Monthly compliance rate progression
- Historical trend analysis
- Compliance improvement/decline tracking
- Predictive analytics

#### E. Risk Assessment Tab
- Non-compliant operators identification
- Operators with <80% compliance rate
- Overdue bill analysis
- Risk scoring and prioritization

**User Roles with Access**: Superadmin, Admin

---

### 5.2 Transaction Compliance View
**Location**: Within `/operator/transactions`

**Operator Perspective**:
- **Status Tracking**:
  - Pending: Winning record submitted, no bill generated
  - Billed: Tax bill generated, awaiting payment
  - Paid: WHT paid, compliance achieved

- **Compliance Actions**:
  - Generate tax bills for pending transactions
  - Submit WHT for billed transactions
  - View payment history

**Compliance Indicators**:
- Transaction age (days since submission)
- Bill due dates
- Payment deadlines
- Overdue warnings

---

### 5.3 Tax Bill Compliance View
**Location**: Within `/operator/tax-bills`

**Compliance Metrics**:
- **Bill Status**: Paid vs Unpaid count
- **Payment Timeline**: Days to payment tracking
- **Overdue Analysis**: Bills pending 30+ days
- **Payment Methods**: Gateway usage statistics

**Compliance Features**:
- Due date tracking
- Payment reminders
- Overdue bill highlighting
- Payment history log

---

## System Integration Points

### API Endpoints for External Integration
1. **Submit Winning Records**: `/api/v1/winning-records`
2. **Submit Transactions**: `/api/v1/transactions`
3. **Verify Taxpayer**: `/api/v1/taxpayers/verify`
4. **Get Tax Bills**: `/api/v1/tax-bills`
5. **Payment Webhook**: `/api/webhook/payment-notification`

### Payment Gateway Integration
- **TechPay**: `https://test.techpay.ng/#/etax/make_payment/Webguid/{bill_reference}`
- **ETranzact**: `https://app.credodemo.com/etranzact-lirs?ref={bill_reference}&type=webguid`

### External PayerID Registration
- Government NIN-based PayerID registration API
- Asynchronous job processing with `RegisterPayerIdJob`
- Automatic tax_id assignment upon successful registration

---

## Role-Based Access Summary

| Module | Superadmin | Admin | Operator | Operator Staff |
|--------|-----------|-------|----------|----------------|
| Admin Dashboard | ✅ | ✅ | ❌ | ❌ |
| Operator Dashboard | ❌ | ❌ | ✅ | ✅ |
| Admin Analytics | ✅ | ✅ | ❌ | ❌ |
| Operator Reports | ❌ | ❌ | ✅ | ✅ |
| Audit & Compliance | ✅ | ✅ | ❌ | ❌ |
| Tax ID Generation | ❌ | ❌ | ✅ | ✅ |
| Transaction Management | ❌ | ❌ | ✅ | ✅ |
| Taxpayer Management | ❌ | ❌ | ✅ | ✅ |
| Tax Bill Management | ❌ | ❌ | ✅ | ✅ |
| User Management | ✅ | ✅ | ✅* | ✅* |
| Support System | ✅ | ✅ | ✅ | ✅ |

*Operators can only manage their own staff users

---

## Technical Architecture

### Database Tables
- **users**: System users with role-based access
- **roles**: Role definitions (superadmin, admin, operator, staff)
- **operators**: Betting company information
- **taxpayers**: Punter/taxpayer records
- **transactions**: Winning records with 5% WHT calculation
- **tax_bills**: Generated bills for WHT payment
- **support_tickets**: Support system tickets
- **notifications**: System notifications

### Frontend Technology
- **Framework**: React.js with Inertia.js
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts library
- **UI Components**: Custom components with shadcn/ui patterns

### Backend Technology
- **Framework**: Laravel 10
- **Database**: PostgreSQL
- **Queue System**: Laravel Jobs for async processing
- **API Documentation**: Swagger/OpenAPI
- **Authentication**: Laravel Sanctum

---

## Best Practices

### For Operators
1. **Regular Transaction Submission**: Submit winning records promptly
2. **Tax ID Registration**: Register PayerIDs for all taxpayers using NIN
3. **Timely Bill Payment**: Pay tax bills before due dates to maintain compliance
4. **Accurate Data Entry**: Ensure correct taxpayer information in submissions
5. **Regular Reporting**: Review monthly and annual reports for insights

### For Administrators
1. **Compliance Monitoring**: Regularly review operator compliance rates
2. **Risk Assessment**: Identify and address non-compliant operators
3. **Data Analytics**: Use analytics dashboard for policy decisions
4. **Audit Trail Review**: Monitor system activities for anomalies
5. **Support Management**: Address operator support tickets promptly

---

## Future Enhancements

### Planned Features
1. **Automated Compliance Alerts**: Email/SMS notifications for overdue bills
2. **Advanced Analytics**: Machine learning for fraud detection
3. **Mobile Application**: Native mobile apps for operators
4. **Real-Time Dashboard**: WebSocket-based live updates
5. **Enhanced Reporting**: Custom report builder with drag-and-drop
6. **API Rate Limiting**: Advanced throttling and usage monitoring
7. **Multi-Currency Support**: Support for different payment currencies
8. **Blockchain Integration**: Immutable audit trail using blockchain

---

## Support and Documentation

### For Technical Issues
- **Support Portal**: `/support`
- **Email**: support@gtproportal.gov.ng
- **Phone**: +234-XXX-XXXX-XXX
- **Live Chat**: Available during business hours

### Documentation Resources
- **API Documentation**: `/api/documentation`
- **User Guides**: System help sections
- **Video Tutorials**: Training materials
- **FAQ Section**: Common questions and answers

---

## Conclusion

The GTProPortal system provides a comprehensive solution for withholding tax collection from betting operations. With robust dashboards, detailed reporting modules, automated Tax ID generation, extensive operator self-service tools, and thorough compliance views, the system ensures efficient tax collection, transparent operations, and regulatory compliance.

The multi-tenant, role-based architecture ensures data security and appropriate access control, while the modern technology stack provides scalability and performance for government-level operations.

---

**Document Version**: 1.0  
**Last Updated**: December 12, 2025  
**Prepared By**: GTProPortal Development Team  
**Classification**: Internal Documentation
