import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Transaction from '@/models/Transaction';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();

    const userCount = await User.countDocuments();
    const transactionCount = await Transaction.countDocuments();
    
    const creditsAggregation = await Transaction.aggregate([
      { $match: { tokenType: 'credits', rawAmount: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$rawAmount' } } }
    ]);
    const totalCreditsIssued = creditsAggregation[0]?.total || 0;

    // Chart Data: Last 7 days of credits issued
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const chartAggregation = await Transaction.aggregate([
      { 
        $match: { 
          tokenType: 'credits', 
          rawAmount: { $gt: 0 },
          createdAt: { $gte: sevenDaysAgo }
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$rawAmount" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const chartData = chartAggregation.map(item => ({
      date: item._id,
      amount: item.total
    }));

    // User Chart Data: Last 7 days
    const userChartAggregation = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const userChartData = userChartAggregation.map(item => ({
      date: item._id,
      count: item.count
    }));

    // Transaction Chart Data: Last 7 days
    const transactionChartAggregation = await Transaction.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const transactionChartData = transactionChartAggregation.map(item => ({
      date: item._id,
      count: item.count
    }));

    return NextResponse.json({
      userCount,
      transactionCount,
      totalCreditsIssued,
      chartData,
      userChartData,
      transactionChartData
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
