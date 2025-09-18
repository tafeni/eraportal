<?php

namespace App\Http\Controllers\Api;

/**
 * All Swagger annotations for API endpoints
 */
class SwaggerAnnotations
{
    /**
     * @OA\Post(
     *     path="/api/v1/winning-records",
     *     operationId="submitWinningRecord",
     *     tags={"Winning Records"},
     *     summary="Submit winning record with automatic taxpayer creation",
     *     description="Accepts winning records from betting operators and automatically creates or updates taxpayer records based on BVN/NIN. Calculates tax and records transactions.",
     *     security={{"ApiKeyAuth": {}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"fullname", "type_of_game", "total_amount_won", "date_of_transaction", "bvn", "nin", "email", "contact_address", "telephone", "marital_status", "gender", "transaction_reference"},
     *             @OA\Property(property="fullname", type="string", maxLength=255, description="Full name of the punter", example="John Doe Smith"),
     *             @OA\Property(property="type_of_game", type="string", maxLength=100, description="Type of game played", example="Sports Betting"),
     *             @OA\Property(property="total_amount_won", type="number", format="float", minimum=0, description="Total amount won by punter", example=50000.00),
     *             @OA\Property(property="date_of_transaction", type="string", format="date", description="Date of transaction (YYYY-MM-DD)", example="2024-01-15"),
     *             @OA\Property(property="bvn", type="string", minLength=11, maxLength=11, description="Bank Verification Number", example="12345678901"),
     *             @OA\Property(property="nin", type="string", minLength=11, maxLength=11, description="National Identification Number", example="98765432109"),
     *             @OA\Property(property="email", type="string", format="email", maxLength=255, description="Email address", example="john.doe@email.com"),
     *             @OA\Property(property="contact_address", type="string", maxLength=500, description="Contact address", example="123 Main Street, Lagos, Nigeria"),
     *             @OA\Property(property="telephone", type="string", maxLength=20, description="Phone number", example="+2348123456789"),
     *             @OA\Property(property="marital_status", type="string", enum={"single", "married", "divorced", "widowed"}, description="Marital status", example="single"),
     *             @OA\Property(property="gender", type="string", enum={"male", "female"}, description="Gender", example="male"),
     *             @OA\Property(property="transaction_reference", type="string", description="Unique transaction reference", example="BET123456789"),
     *             @OA\Property(property="bet_amount", type="number", format="float", minimum=0, nullable=true, description="Amount bet (optional)", example=1000.00)
     *         )
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Winning record processed successfully",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="message", type="string", example="Winning record processed successfully"),
     *             @OA\Property(
     *                 property="data",
     *                 type="object",
     *                 @OA\Property(property="transaction_id", type="integer", example=123),
     *                 @OA\Property(property="tax_amount", type="number", format="float", example=2500.00),
     *                 @OA\Property(property="taxpayer_created", type="boolean", example=true),
     *                 @OA\Property(property="taxpayer_id", type="string", example="TAX123456"),
     *                 @OA\Property(property="taxpayer_status", type="string", example="created"),
     *                 @OA\Property(property="note", type="string", example="Transaction now includes complete punter details for easy reference")
     *             )
     *         )
     *     ),
     *     @OA\Response(
     *         response=401,
     *         description="Unauthorized - Invalid API key",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=false),
     *             @OA\Property(property="message", type="string", example="Invalid or missing API key")
     *         )
     *     ),
     *     @OA\Response(
     *         response=422,
     *         description="Validation Error",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=false),
     *             @OA\Property(property="message", type="string", example="Validation failed"),
     *             @OA\Property(property="errors", type="object")
     *         )
     *     )
     * )
     */
    public function submitWinningRecord() {}

    /**
     * @OA\Post(
     *     path="/api/v1/transactions",
     *     operationId="submitTransaction",
     *     tags={"Transactions"},
     *     summary="Submit punter winning record for existing taxpayer",
     *     description="Submit a punter's winning record when the punter is already registered as a taxpayer in the system. Use /winning-records endpoint for new punters.",
     *     security={{"ApiKeyAuth": {}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"tax_id", "transaction_reference", "bet_amount", "winning_amount", "transaction_date"},
     *             @OA\Property(property="tax_id", type="string", description="Existing taxpayer tax ID for the punter", example="TAX123456"),
     *             @OA\Property(property="transaction_reference", type="string", description="Unique reference for this winning bet", example="TXN789012"),
     *             @OA\Property(property="bet_amount", type="number", format="float", minimum=0, description="Amount originally bet by punter", example=1000.00),
     *             @OA\Property(property="winning_amount", type="number", format="float", minimum=0, description="Amount won by punter (subject to 5% tax)", example=5000.00),
     *             @OA\Property(property="transaction_date", type="string", format="date", description="Date when punter won the bet", example="2024-01-15")
     *         )
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Punter winning record processed successfully",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="message", type="string", example="Transaction recorded successfully"),
     *             @OA\Property(
     *                 property="data",
     *                 type="object",
     *                 @OA\Property(property="transaction_id", type="integer", description="ID of recorded winning transaction", example=123),
     *                 @OA\Property(property="tax_amount", type="number", format="float", description="5% withholding tax (WHT) on NET winnings (winning_amount - bet_amount)", example=200.00)
     *             )
     *         )
     *     ),
     *     @OA\Response(
     *         response=401,
     *         description="Unauthorized - Invalid API key"
     *     ),
     *     @OA\Response(
     *         response=404,
     *         description="Taxpayer not found - Use /winning-records endpoint for new punters"
     *     ),
     *     @OA\Response(
     *         response=422,
     *         description="Validation Error"
     *     )
     * )
     */
    public function submitTransaction() {}

    /**
     * @OA\Get(
     *     path="/api/v1/taxpayers/verify/{tax_id}",
     *     operationId="verifyTaxpayer",
     *     tags={"Taxpayers"},
     *     summary="Verify taxpayer by tax ID",
     *     description="Verify if a taxpayer exists and retrieve their information",
     *     security={{"ApiKeyAuth": {}}},
     *     @OA\Parameter(
     *         name="tax_id",
     *         in="path",
     *         required=true,
     *         description="Taxpayer tax ID",
     *         @OA\Schema(type="string", example="TAX123456")
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Taxpayer found",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="message", type="string", example="Taxpayer found"),
     *             @OA\Property(
     *                 property="data",
     *                 type="object",
     *                 @OA\Property(property="tax_id", type="string", example="TAX123456"),
     *                 @OA\Property(property="first_name", type="string", example="John"),
     *                 @OA\Property(property="last_name", type="string", example="Doe"),
     *                 @OA\Property(property="email", type="string", example="john.doe@email.com"),
     *                 @OA\Property(property="telephone", type="string", example="+2348123456789"),
     *                 @OA\Property(property="status", type="string", example="active")
     *             )
     *         )
     *     ),
     *     @OA\Response(
     *         response=404,
     *         description="Taxpayer not found"
     *     )
     * )
     */
    public function verifyTaxpayer() {}

    /**
     * @OA\Get(
     *     path="/api/v1/tax-bills/{tax_id}",
     *     operationId="getTaxBills",
     *     tags={"Tax Bills"},
     *     summary="Get tax bills for taxpayer",
     *     description="Retrieve tax bills and related transactions for a specific taxpayer",
     *     security={{"ApiKeyAuth": {}}},
     *     @OA\Parameter(
     *         name="tax_id",
     *         in="path",
     *         required=true,
     *         description="Taxpayer tax ID",
     *         @OA\Schema(type="string", example="TAX123456")
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Tax bills retrieved successfully",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="message", type="string", example="Tax bills retrieved successfully"),
     *             @OA\Property(
     *                 property="data",
     *                 type="object",
     *                 @OA\Property(
     *                     property="tax_bill",
     *                     type="object",
     *                     @OA\Property(property="id", type="integer", example=1),
     *                     @OA\Property(property="bill_number", type="string", example="TB123456"),
     *                     @OA\Property(property="period_start", type="string", format="date", example="2024-01-01"),
     *                     @OA\Property(property="period_end", type="string", format="date", example="2024-12-31"),
     *                     @OA\Property(property="total_amount", type="number", format="float", example=5000.00),
     *                     @OA\Property(property="status", type="string", example="unpaid"),
     *                     @OA\Property(property="due_date", type="string", format="date", example="2024-12-31")
     *                 ),
     *                 @OA\Property(
     *                     property="transactions",
     *                     type="array",
     *                     @OA\Items(
     *                         type="object",
     *                         @OA\Property(property="id", type="integer", example=1),
     *                         @OA\Property(property="transaction_reference", type="string", example="TXN123456"),
     *                         @OA\Property(property="corporate_tax_name", type="string", example="BetKing"),
     *                         @OA\Property(property="punter_full_name", type="string", example="John Doe"),
     *                         @OA\Property(property="punter_email", type="string", example="john.doe@email.com"),
     *                         @OA\Property(property="punter_telephone", type="string", example="08012345678"),
     *                         @OA\Property(property="punter_gender", type="string", example="male"),
     *                         @OA\Property(property="bet_amount", type="number", format="float", example=1000.00),
     *                         @OA\Property(property="winning_amount", type="number", format="float", example=5000.00),
     *                         @OA\Property(property="tax_amount", type="number", format="float", example=250.00),
     *                         @OA\Property(property="transaction_date", type="string", format="date", example="2024-01-15"),
     *                         @OA\Property(property="status", type="string", example="processed"),
     *                         @OA\Property(property="punter_details", type="object", example={"name": "John Doe", "email": "john.doe@email.com"})
     *                     )
     *                 )
     *             )
     *         )
     *     ),
     *     @OA\Response(
     *         response=404,
     *         description="Taxpayer or tax bills not found"
     *     )
     * )
     */
    public function getTaxBills() {}
}
