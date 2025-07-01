<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Queue\SerializesModels;
use App\Models\TaxBill;
use Barryvdh\DomPDF\Facade\Pdf;

class TaxBillMail extends Mailable
{
    use Queueable, SerializesModels;

    public $taxBill;
    public $taxpayer;
    public $operator;
    public $transactions;

    /**
     * Create a new message instance.
     */
    public function __construct(TaxBill $taxBill, $taxpayer, $operator, $transactions)
    {
        $this->taxBill = $taxBill;
        $this->taxpayer = $taxpayer;
        $this->operator = $operator;
        $this->transactions = $transactions;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Tax Bill - ' . $this->taxBill->bill_number,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.tax-bill',
            with: [
                'taxBill' => $this->taxBill,
                'taxpayer' => $this->taxpayer,
                'operator' => $this->operator,
                'transactions' => $this->transactions,
            ]
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        // Generate PDF
        $pdf = Pdf::loadView('pdf.tax-bill', [
            'taxBill' => $this->taxBill,
            'taxpayer' => $this->taxpayer,
            'operator' => $this->operator,
            'transactions' => $this->transactions
        ]);

        $pdf->setPaper('A4', 'portrait');

        return [
            Attachment::fromData(
                $pdf->output(),
                'tax-bill-' . $this->taxBill->bill_number . '.pdf'
            )->withMime('application/pdf'),
        ];
    }
}
