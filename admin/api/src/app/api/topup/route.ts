import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Balance from '@/models/Balance';
import Transaction from '@/models/Transaction';

export async function POST(request: Request) {
  try {
    // 1. API Key Authentication
    const apiKey = request.headers.get('x-api-key');
    if (apiKey !== process.env.N8N_API_KEY) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const { email, amount, transactionId } = body;

    if (!email || !amount) {
      return NextResponse.json({ error: 'Email and amount are required' }, { status: 400 });
    }

    // 2. Find User
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 3. Update Balance
    const balance = await Balance.findOneAndUpdate(
      { user: user._id },
      { $inc: { tokenCredits: amount } },
      { new: true, upsert: true }
    );

    // 4. Create Transaction Record
    const transaction = await Transaction.create({
      user: user._id,
      tokenType: 'credits',
      rawAmount: amount,
      tokenValue: amount,
      model: 'payment_topup', // Using 'model' field to indicate source
      // We might want to store transactionId somewhere, maybe we can append it to model or if we update schema.
      // For now, let's assume 'payment_topup' is enough, or append ID if needed.
    });
    // Log transactionId for reference (or add to schema later)
    console.log(`Topup processed with transactionId: ${transactionId}`);

    return NextResponse.json({
      success: true,
      balance: balance.tokenCredits,
      transactionId: transaction._id
    });

  } catch (error) {
    console.error('Error processing topup:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
