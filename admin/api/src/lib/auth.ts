import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretkey123');

export async function signToken(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (error) {
    return null;
  }
}

export async function getSession() {
  const cookieToken = cookies().get('admin_token')?.value;
  if (cookieToken) return await verifyToken(cookieToken);

  // Also check Authorization header if we are in an API route context (harder to access headers() here directly for Bearer without passing request)
  // For now, let's assume we might need to pass the request to getSession or rely on cookies.
  // But wait, Next.js headers() allows reading headers.
  const headersList = headers();
  const authHeader = headersList.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    return await verifyToken(token);
  }

  return null;
}

export async function login(username: string) {
  const token = await signToken({ username, role: 'admin' });
  cookies().set('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 1 day
    path: '/',
  });
  return token;
}

export async function logout() {
  cookies().delete('admin_token');
}
