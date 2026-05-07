import { NextRequest, NextResponse } from 'next/server';
import { getLiteLLMClient } from '@/lib/litellm-client';
import User from '@/models/User';
import connectDB from '@/lib/db';

/**
 * GET /api/customers
 * List all customers with LibreChat user data joined
 */
export async function GET(req: NextRequest) {
	try {
		// Connect to MongoDB
		await connectDB();

		const litellm = getLiteLLMClient();

		// 1. Fetch LibreChat users from MongoDB
		const librechatUsers = await User.find({})
			.select('_id email username createdAt')
			.lean();

		// 2. Fetch LiteLLM customers
		const litellmCustomers = await litellm.customers.list();

		// 3. Join data by user _id (LibreChat sends _id in 'user' field to LiteLLM)
		const enrichedUsers = librechatUsers.map((user) => {
			const userId = user._id.toString();
			const customer = litellmCustomers.find(
				(c: { user_id: string }) => c.user_id === userId
			);

			return {
				id: user._id,
				email: user.email,
				username: user.username,
				createdAt: user.createdAt,

				// LiteLLM budget info (keyed by user._id)
				maxBudget: customer?.max_budget ?? null,
				currentSpend: customer?.spend ?? 0,
				budgetDuration: customer?.budget_duration,
				blocked: customer?.blocked ?? false,
				hasLiteLLMAccount: Boolean(customer),
			};
		});

		return NextResponse.json(enrichedUsers);
	} catch (error) {
		console.error('Failed to fetch customers:', error);
		return NextResponse.json(
			{ error: 'Failed to fetch customers' },
			{ status: 500 }
		);
	}
}

/**
 * POST /api/customers
 * Create a new customer in LiteLLM
 */
export async function POST(req: NextRequest) {
	try {
		const litellm = getLiteLLMClient();
		const body = await req.json();
		const { userId, email, maxBudget, budgetDuration } = body;

		// Create customer using userId (MongoDB _id) as the identifier
		// This matches what LibreChat sends in the 'user' field
		const customer = await litellm.customers.create({
			user_id: userId, // Must match LibreChat's user._id
			alias: email, // Human-friendly alias
			max_budget: maxBudget ?? 10.0,
			budget_duration: budgetDuration ?? '30d',
		});

		return NextResponse.json(customer);
	} catch (error) {
		console.error('Failed to create customer:', error);
		return NextResponse.json(
			{ error: 'Failed to create customer' },
			{ status: 500 }
		);
	}
}
