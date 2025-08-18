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
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-top: 10px;
        }
        
        .bill-info-item {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }
        
        .bill-info-item .info-label {
            width: auto;
            font-size: 11px;
            color: #6b7280;
            text-transform: uppercase;
        }
        
        .bill-info-item .info-value {
            font-weight: 600;
            color: #1f2937;
        }
        
        .section {
            background-color: #f9fafb;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            border: 1px solid #e5e7eb;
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
        
        .summary-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
        }
        
        .summary-row.total {
            font-weight: bold;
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
        
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #2563eb;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            z-index: 1000;
        }
        
        .print-button:hover {
            background-color: #1d4ed8;
        }
        
        @media print {
            .print-button {
                display: none;
            }
            
            body {
                font-size: 11px;
            }
            
            .container {
                max-width: none;
                padding: 0;
            }
            
            .section {
                break-inside: avoid;
            }
            
            .transactions-table {
                font-size: 10px;
            }
            
            .transactions-table th,
            .transactions-table td {
                padding: 6px;
            }
        }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">🖨️ Print</button>
    
    <div class="container">
        <div class="header">
            <h1>TAX BILL</h1>
            <p>Gaming Tax Portal - Withholding Tax (WHT) Collection</p>
        </div>

        <div class="bill-info">
            <div class="section">
                <div class="section-title">Bill Information</div>
                <div class="bill-info-grid">
                    <div class="bill-info-item">
                        <span class="info-label">Bill Number:</span>
                        <span class="info-value">{{ $taxBill->bill_reference }}</span>
                    </div>
                    <div class="bill-info-item">
                        <span class="info-label">Issue Date:</span>
                        <span class="info-value">{{ $taxBill->created_at->format('d/m/Y') }}</span>
                    </div>
                    <div class="bill-info-item">
                        <span class="info-label">Due Date:</span>
                        <span class="info-value">{{ $taxBill->due_date ? \Carbon\Carbon::parse($taxBill->due_date)->format('d/m/Y') : 'N/A' }}</span>
                    </div>
                    <div class="bill-info-item">
                        <span class="info-label">Status:</span>
                        <span class="info-value">{{ ucfirst($taxBill->status) }}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="bill-info">
            <div class="section">
                <div class="section-title">Operator Information</div>
                <div class="bill-info-grid">
                    <div class="bill-info-item">
                        <span class="info-label">Corporate Tax Name:</span>
                        <span class="info-value">{{ $operator->CoyRemitterName }}</span>
                    </div>
                    <div class="bill-info-item">
                        <span class="info-label">RC Number:</span>
                        <span class="info-value">{{ $operator->rc_number }}</span>
                    </div>
                    <div class="bill-info-item">
                        <span class="info-label">Phone:</span>
                        <span class="info-value">{{ $operator->phone }}</span>
                    </div>
                    <div class="bill-info-item">
                        <span class="info-label">Email:</span>
                        <span class="info-value">{{ $operator->email }}</span>
                    </div>
                </div>
            </div>
        </div>

        @if($taxpayer)
        <div class="section">
            <div class="section-title">Taxpayer Information</div>
            <div class="bill-info-grid">
                <div class="bill-info-item">
                    <span class="info-label">Name:</span>
                    <span class="info-value">{{ $taxpayer->first_name }} {{ $taxpayer->last_name }}</span>
                </div>
                <div class="bill-info-item">
                    <span class="info-label">Tax ID:</span>
                    <span class="info-value">{{ $taxpayer->tax_id }}</span>
                </div>
                <div class="bill-info-item">
                    <span class="info-label">Phone:</span>
                    <span class="info-value">{{ $taxpayer->phone }}</span>
                </div>
                <div class="bill-info-item">
                    <span class="info-label">Email:</span>
                    <span class="info-value">{{ $taxpayer->email }}</span>
                </div>
            </div>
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
            <div class="summary-row">
                <span>Total Transactions:</span>
                <span>{{ $transactions->count() }}</span>
            </div>
            <div class="summary-row">
                <span>Total Winning Amount:</span>
                <span>NGN {{ number_format($transactions->sum('winning_amount'), 2) }}</span>
            </div>
            <div class="summary-row total">
                <span>Total Tax Amount:</span>
                <span>NGN {{ number_format($taxBill->total_amount, 2) }}</span>
            </div>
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

    <script>
        // Auto-focus print button for keyboard accessibility
        document.addEventListener('DOMContentLoaded', function() {
            const printButton = document.querySelector('.print-button');
            if (printButton) {
                printButton.focus();
            }
        });
        
        // Handle keyboard shortcuts
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                window.print();
            }
        });
    </script>
</body>
</html>
