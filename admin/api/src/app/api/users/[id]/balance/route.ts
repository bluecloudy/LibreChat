import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Balance from '@/models/Balance';
import Transaction from '@/models/Transaction';
import { getSession } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const { amount } = await request.json(); // amount to ADD (can be negative)

    if (typeof amount !== 'number') {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // 1. Update or Create Balance
    const balance = await Balance.findOneAndUpdate(
      { user: params.id },
      { $inc: { tokenCredits: amount } },
      { new: true, upsert: true }
    );

    // 2. Create Transaction Log
    await Transaction.create({
      user: params.id,
      tokenType: 'credits',
      rawAmount: amount,
      tokenValue: amount, // Assuming 1:1 for simplicity in logging, or calculate if needed
      model: 'admin_adjustment',
    });

    return NextResponse.json(balance);
  } catch (error) {
    console.error('Error updating balance:', error);
    return NextResponse.json({ error: 'Failed to update balance' }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const balance = await Balance.findOne({ user: params.id });
    return NextResponse.json({ tokenCredits: balance?.tokenCredits || 0 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch balance' }, { status: 500 });
  }
}
