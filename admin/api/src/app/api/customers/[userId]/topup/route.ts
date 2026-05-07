import { NextRequest, NextResponse } from 'next/server';
import { getLiteLLMClient } from '@/lib/litellm-client';

/**
 * POST /api/customers/[userId]/topup
 * Add budget to a customer's account
 */
export async function POST(
	req: NextRequest,
	{ params }: { params: { userId: string } }
) {
	try {
		const litellm = getLiteLLMClient();
		const { amount } = await req.json();

		if (!amount || amount <= 0) {
			return NextResponse.json(
				{ error: 'Invalid top-up amount' },
				{ status: 400 }
			);
		}

		// 1. Get current budget
		const customer = await litellm.customers.get(params.userId);
		const currentBudget = customer.max_budget ?? 0;

		// 2. Add top-up amount
		const newBudget = currentBudget + amount;

		// 3. Update customer
		const updated = await litellm.customers.update({
			user_id: params.userId,
			max_budget: newBudget,
		});

		return NextResponse.json({
			success: true,
			previousBudget: currentBudget,
			newBudget: newBudget,
			topUpAmount: amount,
			customer: updated,
		});
	} catch (error) {
		console.error('Failed to top up customer:', error);
		return NextResponse.json(
			{ error: 'Failed to top up customer' },
			{ status: 500 }
		);
	}
}
