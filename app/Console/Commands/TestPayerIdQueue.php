<?php

namespace App\Console\Commands;

use App\Jobs\RegisterPayerIdJob;
use App\Models\Taxpayer;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class TestPayerIdQueue extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'test:payerid-queue';

    /**
     * The console command description.
     */
    protected $description = 'Test PayerID registration queue functionality';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Testing PayerID Queue System...');
        
        // Find a taxpayer with NIN for testing
        $taxpayer = Taxpayer::whereNotNull('nin')
            ->whereNull('tax_id')
            ->first();
            
        if (!$taxpayer) {
            $this->error('No suitable taxpayer found for testing (need taxpayer with NIN but no tax_id)');
            return 1;
        }
        
        $this->info("Found test taxpayer: {$taxpayer->first_name} {$taxpayer->last_name} (ID: {$taxpayer->id})");
        
        // Dispatch a test job
        $this->info('Dispatching test PayerID registration job...');
        
        Log::info('Test PayerID Queue: Dispatching test job', [
            'taxpayer_id' => $taxpayer->id,
            'command' => 'test:payerid-queue'
        ]);
        
        RegisterPayerIdJob::dispatch($taxpayer->id, 1); // Using operator ID 1 for test
        
        $this->info('Test job dispatched successfully!');
        $this->info('Check your queue worker console to see if the job appears.');
        $this->info('Also check storage/logs/laravel.log for detailed logs.');
        
        return 0;
    }
}
