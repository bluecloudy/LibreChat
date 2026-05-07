import { NextRequest, NextResponse } from 'next/server';
import { syncCustomers } from '@/workers/sync-customers';

/**
 * POST /api/sync/customers
 * Manually trigger customer sync
 * 
 * This endpoint can be called manually or via cron job
 */
export async function POST(req: NextRequest) {
	try {
		console.log('[API] Manual customer sync triggered');
		const result = await syncCustomers();

		return NextResponse.json(result);
	} catch (error) {
		console.error('[API] Customer sync failed:', error);
		return NextResponse.json(
			{
				success: false,
				error: 'Customer sync failed',
				message: error instanceof Error ? error.message : 'Unknown error',
			},
			{ status: 500 }
		);
	}
}

/**
 * GET /api/sync/customers
 * Get sync status (for health checks)
 */
export async function GET(req: NextRequest) {
	return NextResponse.json({
		status: 'ready',
		endpoint: '/api/sync/customers',
		method: 'POST',
		description: 'Trigger manual customer sync between LibreChat and LiteLLM',
	});
}
