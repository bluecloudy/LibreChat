import { NextRequest, NextResponse } from 'next/server';
import { getLiteLLMClient } from '@/lib/litellm-client';

/**
 * GET /api/customers/[userId]
 * Get customer details by user ID
 */
export async function GET(
	req: NextRequest,
	{ params }: { params: { userId: string } }
) {
	try {
		const litellm = getLiteLLMClient();
		const customer = await litellm.customers.get(params.userId);
		return NextResponse.json(customer);
	} catch (error) {
		console.error('Failed to fetch customer:', error);
		return NextResponse.json(
			{ error: 'Customer not found' },
			{ status: 404 }
		);
	}
}

/**
 * PATCH /api/customers/[userId]
 * Update customer budget and settings
 */
export async function PATCH(
	req: NextRequest,
	{ params }: { params: { userId: string } }
) {
	try {
		const litellm = getLiteLLMClient();
		const body = await req.json();
		const { maxBudget, budgetDuration, blocked } = body;

		const updated = await litellm.customers.update({
			user_id: params.userId,
			max_budget: maxBudget,
			budget_duration: budgetDuration,
			blocked,
		});

		return NextResponse.json(updated);
	} catch (error) {
		console.error('Failed to update customer:', error);
		return NextResponse.json(
			{ error: 'Failed to update customer' },
			{ status: 500 }
		);
	}
}

/**
 * DELETE /api/customers/[userId]
 * Delete customer from LiteLLM
 */
export async function DELETE(
	req: NextRequest,
	{ params }: { params: { userId: string } }
) {
	try {
		const litellm = getLiteLLMClient();
		await litellm.customers.delete(params.userId);
		return NextResponse.json({ success: true });
	} catch (error) {
		console.error('Failed to delete customer:', error);
		return NextResponse.json(
			{ error: 'Failed to delete customer' },
			{ status: 500 }
		);
	}
}
