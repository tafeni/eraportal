<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Tax Bill - {{ $taxBill->bill_reference }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
            background: white;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 15px;
        }
        
        .header h1 {
            color: #2563eb;
            font-size: 28px;
            margin-bottom: 5px;
        }
        
        .header p {
            color: #4b5563;
            margin-top: 5px;
            font-size: 14px;
        }
        
        .bill-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            gap: 20px;
        }
        
        .bill-info div {
            width: 48%;
        }
        
        .section-title {
            font-weight: bold;
            color: #1f2937;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 8px;
            margin-bottom: 15px;
            font-size: 16px;
        }
        
        .info-row {
            margin-bottom: 10px;
            display: flex;
        }
        
        .info-label {
            font-weight: bold;
            display: inline-block;
            width: 120px;
            color: #4b5563;
        }
        
        .info-value {
            flex: 1;
        }
        
        .bill-info-grid {
            margin-top: 10px;
        }
        
        .bill-info-item {
            margin-bottom: 12px;
            line-height: 1.4;
        }
        
        .bill-info-item .info-label {
            font-size: 11px;
            color: #6b7280;
            text-transform: uppercase;
            font-weight: bold;
            display: inline;
        }
        
        .bill-info-item .info-value {
            font-weight: 600;
            color: #1f2937;
            display: inline;
            margin-left: 5px;
        }
        
        .section {
            background-color: #f9fafb;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            border: 1px solid #e5e7eb;
        }
        
        .section p {
            margin-bottom: 8px;
            line-height: 1.4;
        }
        
        .section p:last-child {
            margin-bottom: 0;
        }
        
        .transactions-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        
        .transactions-table th,
        .transactions-table td {
            border: 1px solid #d1d5db;
            padding: 8px;
            text-align: left;
            font-size: 11px;
        }
        
        .transactions-table th {
            background-color: #f3f4f6;
            font-weight: bold;
            color: #374151;
        }
        
        .transactions-table tbody tr:nth-child(even) {
            background-color: #f9fafb;
        }
        
        .summary {
            background-color: #eff6ff;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #2563eb;
            margin-top: 20px;
        }
        
        .summary p {
            margin-bottom: 8px;
            line-height: 1.4;
        }
        
        .summary p:last-child {
            font-size: 14px;
            border-top: 1px solid #2563eb;
            padding-top: 5px;
            margin-top: 10px;
        }
        
        .notes {
            background-color: #fffbeb;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #f59e0b;
            margin-top: 30px;
        }
        
        @page {
            margin: 2cm;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>TAX BILL</h1>
            <p>Gaming Tax Portal - Withholding Tax (WHT) Collection</p>
        </div>

        <div class="bill-info">
            <div class="section">
                <div class="section-title">Bill Information</div>
                <p><strong>Bill Number:</strong> {{ $taxBill->bill_reference }}</p>
                <p><strong>Issue Date:</strong> {{ $taxBill->created_at->format('d/m/Y') }}</p>
                <p><strong>Due Date:</strong> {{ $taxBill->due_date ? \Carbon\Carbon::parse($taxBill->due_date)->format('d/m/Y') : 'N/A' }}</p>
                <p><strong>Status:</strong> {{ ucfirst($taxBill->status) }}</p>
            </div>
        </div>

        <div class="bill-info">
            <div class="section">
                <div class="section-title">Operator Information</div>
                <p><strong>Corporate Tax Name:</strong> {{ $operator->CoyRemitterName }}</p>
                <p><strong>RC Number:</strong> {{ $operator->rc_number }}</p>
                <p><strong>Phone:</strong> {{ $operator->phone }}</p>
                <p><strong>Email:</strong> {{ $operator->email }}</p>
            </div>
        </div>

        @if($taxpayer)
        <div class="section">
            <div class="section-title">Taxpayer Information</div>
            <p><strong>Name:</strong> {{ $taxpayer->first_name }} {{ $taxpayer->last_name }}</p>
            <p><strong>Tax ID:</strong> {{ $taxpayer->tax_id }}</p>
            <p><strong>Phone:</strong> {{ $taxpayer->phone }}</p>
            <p><strong>Email:</strong> {{ $taxpayer->email }}</p>
        </div>
        @else
        <div class="section">
            <div class="section-title">Taxpayer Information</div>
            <p><strong>Consolidated Tax Bill</strong></p>
            <p>This bill covers multiple taxpayers. See transaction details below for individual taxpayer information.</p>
        </div>
        @endif

        <div class="section">
            <div class="section-title">Transaction Details</div>
            <table class="transactions-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Tax Payer ID</th>
                        <th>Punter Name</th>
                        <th>Winning Amount</th>
                        <th>Tax Amount</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($transactions as $transaction)
                    <tr>
                        <td>{{ $transaction->transaction_date ? \Carbon\Carbon::parse($transaction->transaction_date)->format('d/m/Y') : 'N/A' }}</td>
                        <td>{{ $transaction->transaction_reference ?? 'N/A' }}</td>
                        <td>{{ $transaction->punter_full_name ?? 'N/A' }}</td>
                        <td>NGN {{ number_format($transaction->winning_amount, 2) }}</td>
                        <td>NGN {{ number_format($transaction->tax_amount, 2) }}</td>
                        <td>{{ ucfirst($transaction->status) }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>

        <div class="summary">
            <p><strong>Total Transactions:</strong> {{ $transactions->count() }}</p>
            <p><strong>Total Winning Amount:</strong> NGN {{ number_format($transactions->sum('winning_amount'), 2) }}</p>
            <p style="font-size: 14px; border-top: 1px solid #2563eb; padding-top: 5px; margin-top: 10px;"><strong>Total Tax Amount:</strong> NGN {{ number_format($taxBill->total_amount, 2) }}</p>
        </div>

        <div class="notes">
            <h4>Important Notes:</h4>
            <ul>
                <li>This tax bill is generated automatically based on gaming transactions.</li>
                <li>Payment is due by the specified due date to avoid penalties.</li>
                <li>For any queries, please contact the operator using the information provided above.</li>
                <li>This is a computer-generated document and does not require a signature.</li>
            </ul>
        </div>
    </div>
</body>
</html>
