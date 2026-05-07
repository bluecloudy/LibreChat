import { NextRequest, NextResponse } from 'next/server';
import { getLiteLLMClient } from '@/lib/litellm-client';

/**
 * GET /api/customers/[userId]/spend
 * Get spend history for a customer
 */
export async function GET(
	req: NextRequest,
	{ params }: { params: { userId: string } }
) {
	try {
		const litellm = getLiteLLMClient();
		const { searchParams } = new URL(req.url);

		const startDate = searchParams.get('startDate');
		const endDate = searchParams.get('endDate');
		const page = parseInt(searchParams.get('page') ?? '1');
		const pageSize = parseInt(searchParams.get('pageSize') ?? '50');

		const logs = await litellm.spend.logsV2({
			user_id: params.userId,
			start_date: startDate ?? undefined,
			end_date: endDate ?? undefined,
			page,
			page_size: pageSize,
		});

		return NextResponse.json(logs);
	} catch (error) {
		console.error('Failed to fetch spend logs:', error);
		return NextResponse.json(
			{ error: 'Failed to fetch spend logs' },
			{ status: 500 }
		);
	}
}
