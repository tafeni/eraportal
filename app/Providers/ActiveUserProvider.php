<?php

namespace App\Providers;

use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Contracts\Auth\Authenticatable;

class ActiveUserProvider extends EloquentUserProvider
{
    /**
     * Retrieve a user by the given credentials.
     *
     * @param  array  $credentials
     * @return \Illuminate\Contracts\Auth\Authenticatable|null
     */
    public function retrieveByCredentials(array $credentials)
    {
        if (empty($credentials) ||
           (count($credentials) === 1 &&
            str_contains($this->firstCredentialKey($credentials), 'password'))) {
            return;
        }

        // Build the query for the user lookup
        $query = $this->newModelQuery();

        foreach ($credentials as $key => $value) {
            if (str_contains($key, 'password')) {
                continue;
            }

            if (is_array($value) || $value instanceof Arrayable) {
                $query->whereIn($key, $value);
            } else {
                $query->where($key, $value);
            }
        }

        // Add the active status check - CRITICAL SECURITY FIX
        $query->where('active', true);

        $user = $query->first();

        // Log authentication attempts for deactivated users
        if (!$user && isset($credentials['email'])) {
            $deactivatedUser = $this->newModelQuery()
                ->where('email', $credentials['email'])
                ->where('active', false)
                ->first();
                
            if ($deactivatedUser) {
                \Log::warning('Login attempt by deactivated user', [
                    'user_id' => $deactivatedUser->id,
                    'email' => $deactivatedUser->email,
                    'ip_address' => request()->ip(),
                    'user_agent' => request()->userAgent(),
                    'timestamp' => now()
                ]);
            }
        }

        return $user;
    }

    /**
     * Validate a user against the given credentials.
     *
     * @param  \Illuminate\Contracts\Auth\Authenticatable  $user
     * @param  array  $credentials
     * @return bool
     */
    public function validateCredentials(Authenticatable $user, array $credentials)
    {
        // First check if user is active - CRITICAL SECURITY CHECK
        if (!$user->active) {
            \Log::warning('Authentication attempt for deactivated user', [
                'user_id' => $user->id,
                'email' => $user->email,
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
                'timestamp' => now()
            ]);
            return false;
        }

        // If user is active, proceed with normal password validation
        return parent::validateCredentials($user, $credentials);
    }

    /**
     * Get the first key from the credential array.
     *
     * @param  array  $credentials
     * @return string|null
     */
    protected function firstCredentialKey(array $credentials)
    {
        foreach ($credentials as $key => $value) {
            return $key;
        }

        return null;
    }
}
