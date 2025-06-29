<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

class DocumentationController extends Controller
{
    /**
     * Redirect to interactive Swagger documentation
     */
    public function documentation()
    {
        return response()->json([
            'message' => 'API Documentation has been upgraded to interactive Swagger UI',
            'documentation_url' => url('/api/documentation'),
            'swagger_json' => url('/docs/api-docs.json'),
            'note' => 'Please use the Swagger UI for complete API documentation with interactive testing capabilities.',
        ]);
    }
}
