<?php

namespace App\Http\Controllers\Api;

/**
 * @OA\Info(
 *     title="GTP Tax Portal API",
 *     description="API for Withholding Tax (WHT) Collection from Betting Operations - Operators submit punters' winning records for tax assessment and collection",
 *     version="1.0.0",
 *     @OA\Contact(
 *         name="GTP Tax Portal Support",
 *         email="support@gtptaxportal.gov.ng"
 *     )
 * )
 * 
 * @OA\Server(
 *     url="/api/v1",
 *     description="API v1"
 * )
 * 
 * @OA\SecurityScheme(
 *     securityScheme="ApiKeyAuth",
 *     type="apiKey",
 *     in="header",
 *     name="X-API-KEY",
 *     description="API Key provided to betting operators"
 * )
 * 
 * @OA\Tag(
 *     name="Winning Records",
 *     description="Submit complete punter winning records with automatic taxpayer management (recommended for new punters)"
 * )
 * 
 * @OA\Tag(
 *     name="Transactions",
 *     description="Submit punter winning records for existing taxpayers only"
 * )
 * 
 * @OA\Tag(
 *     name="Taxpayers",
 *     description="Verify punter taxpayer status and information"
 * )
 * 
 * @OA\Tag(
 *     name="Tax Bills",
 *     description="Retrieve punter tax bills and related winning records"
 * )
 */
class ApiInfo
{
    // This class exists only to hold OpenAPI documentation annotations
}
