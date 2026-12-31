<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MidtransWebhookController extends Controller
{
    /**
     * Tangani notifikasi webhook pembayaran Midtrans (tanpa CSRF, terverifikasi SHA-512).
     */
    public function __invoke(Request $request, MidtransService $midtrans): JsonResponse
    {
        $result = $midtrans->handleWebhook($request->all());

        return response()->json([
            'success' => $result['http_status'] < 400,
            'message' => $result['message'],
            'order_id' => $result['order_id'],
            'status' => $result['status'],
        ], $result['http_status']);
    }
}
