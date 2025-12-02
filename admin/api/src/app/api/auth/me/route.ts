import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET() {
  let session;
  try {
    session = await getSession();
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }

  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}
