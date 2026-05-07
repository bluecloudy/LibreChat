import { getLiteLLMClient } from '@/lib/litellm-client';
import User from '@/models/User';
import connectDB from '@/lib/db';

const DEFAULT_BUDGET = 10.0;

/**
 * Sync LibreChat users to LiteLLM customers
 * Run via cron every hour
 *
 * IMPORTANT: LiteLLM customers are keyed by MongoDB _id (not email)
 * because LibreChat sends user._id in the 'user' field
 */
export async function syncCustomers() {
	console.log('[syncCustomers] Starting customer sync...');

	try {
		// Connect to MongoDB first
		await connectDB();
		console.log('[syncCustomers] Connected to MongoDB');

		const litellm = getLiteLLMClient();

		// 1. Get all LibreChat users with _id and email
		const librechatUsers = await User.find({}).select('_id email').lean();
		const librechatUserMap = new Map(
			librechatUsers.map((u) => [u._id.toString(), u.email])
		);
		const librechatUserIds = new Set(librechatUserMap.keys());

		console.log(`[syncCustomers] Found ${librechatUserIds.size} LibreChat users`);

		// 2. Get all LiteLLM customers
		const litellmCustomers = await litellm.customers.list();
		const litellmUserIds = new Set(
			litellmCustomers.map((c: { user_id: string }) => c.user_id)
		);

		console.log(`[syncCustomers] Found ${litellmUserIds.size} LiteLLM customers`);

		// 3. Create missing customers (users in LibreChat but not LiteLLM)
		const missingUserIds = Array.from(librechatUserIds).filter(
			(userId) => !litellmUserIds.has(userId)
		);

		console.log(`[syncCustomers] Creating ${missingUserIds.length} missing customers`);

		for (const userId of missingUserIds) {
			try {
				const email = librechatUserMap.get(userId);
				await litellm.customers.create({
					user_id: userId, // MongoDB _id
					alias: email, // Human-friendly alias
					max_budget: DEFAULT_BUDGET,
					budget_duration: '30d',
				});
				console.log(`[syncCustomers] ✓ Created customer: ${userId} (${email})`);
			} catch (error) {
				console.error(`[syncCustomers] ✗ Failed to create customer ${userId}:`, error);
			}
		}

		// 4. Block orphaned customers (in LiteLLM but not LibreChat)
		const orphanedUsers = Array.from(litellmUserIds).filter(
			(userId): userId is string =>
				typeof userId === 'string' && !librechatUserIds.has(userId)
		);

		console.log(`[syncCustomers] Blocking ${orphanedUsers.length} orphaned customers`);

		for (const userId of orphanedUsers) {
			try {
				await litellm.customers.block(userId);
				console.log(`[syncCustomers] ✓ Blocked orphaned customer: ${userId}`);
			} catch (error) {
				console.error(`[syncCustomers] ✗ Failed to block customer ${userId}:`, error);
			}
		}

		console.log(
			`[syncCustomers] Sync complete. Created: ${missingUserIds.length}, Blocked: ${orphanedUsers.length}`
		);

		return {
			success: true,
			created: missingUserIds.length,
			blocked: orphanedUsers.length,
			totalLibreChat: librechatUserIds.size,
			totalLiteLLM: litellmUserIds.size,
		};
	} catch (error) {
		console.error('[syncCustomers] Sync failed:', error);
		throw error;
	}
}
