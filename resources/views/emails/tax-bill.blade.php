<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tax Bill Notification</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #2563eb, #1d4ed8);
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
        }
        .content {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 0 0 8px 8px;
        }
        .bill-summary {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #2563eb;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e5e7eb;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .label {
            font-weight: bold;
            color: #374151;
        }
        .value {
            color: #6b7280;
        }
        .amount {
            font-size: 18px;
            font-weight: bold;
            color: #059669;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
        }
        .button {
            display: inline-block;
            background: #2563eb;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Tax Bill Notification</h1>
        <p>Gaming Tax Portal - Withholding Tax (WHT) Collection</p>
    </div>

    <div class="content">
        @if($taxpayer)
            <p>Dear {{ $taxpayer->first_name }} {{ $taxpayer->last_name }},</p>
        @else
            <p>Dear Taxpayer,</p>
        @endif

        <p>We are writing to inform you that a new tax bill has been generated for your gaming winnings. Please find the details below:</p>

        <div class="bill-summary">
            <h3>Bill Summary</h3>
            
            <div class="info-row">
                <span class="label">Bill Number:</span>
                <span class="value">{{ $taxBill->bill_number }}</span>
            </div>
            
            <div class="info-row">
                <span class="label">Issue Date:</span>
                <span class="value">{{ $taxBill->created_at->format('d/m/Y') }}</span>
            </div>
            
            @if($taxBill->due_date)
            <div class="info-row">
                <span class="label">Due Date:</span>
                <span class="value">{{ \Carbon\Carbon::parse($taxBill->due_date)->format('d/m/Y') }}</span>
            </div>
            @endif
            
            <div class="info-row">
                <span class="label">Status:</span>
                <span class="value">{{ ucfirst($taxBill->status) }}</span>
            </div>
            
            <div class="info-row">
                <span class="label">Number of Transactions:</span>
                <span class="value">{{ $transactions->count() }}</span>
            </div>
            
            <div class="info-row">
                <span class="label">Total Winning Amount:</span>
                <span class="value">₦{{ number_format($transactions->sum('winning_amount'), 2) }}</span>
            </div>
            
            <div class="info-row">
                <span class="label">Total Tax Amount:</span>
                <span class="amount">₦{{ number_format($taxBill->total_amount, 2) }}</span>
            </div>
        </div>

        <h3>Operator Information</h3>
        <p><strong>{{ $operator->CoyRemitterName }}</strong><br>
        RC Number: {{ $operator->rc_number }}<br>
        @if($operator->email)
        Email: {{ $operator->email }}<br>
        @endif
        @if($operator->phone)
        Phone: {{ $operator->phone }}
        @endif
        </p>

        @if($taxBill->notes)
        <h3>Additional Notes</h3>
        <p>{{ $taxBill->notes }}</p>
        @endif

        <p><strong>Important:</strong> Please find the detailed tax bill attached as a PDF document. This bill includes all transaction details and payment information.</p>

        @if($taxBill->status === 'pending')
        <p style="color: #dc2626; font-weight: bold;">
            ⚠️ This bill is currently pending payment. Please ensure payment is made by the due date to avoid any penalties.
        </p>
        @endif

        <p>If you have any questions regarding this tax bill, please contact the Gaming Tax Portal support team.</p>

        <p>Thank you for your compliance with gaming tax regulations.</p>

        <p>Best regards,<br>
        <strong>Gaming Tax Portal Team</strong></p>
    </div>

    <div class="footer">
        <p>This is an automated email. Please do not reply to this message.</p>
        <p> {{ date('Y') }} Gaming Tax Portal. All rights reserved.</p>
    </div>
</body>
</html>
