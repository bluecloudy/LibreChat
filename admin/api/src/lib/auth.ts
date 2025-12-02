import { SignJWT, jwtVerify, JWTPayload } from 'jose';
import { cookies, headers } from 'next/headers';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretkey123');

export async function signToken(payload: JWTPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1d')
    .sign(secret);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = cookies();
  const token = cookieStore.get('admin_token')?.value;

  if (token) {
    const session = await verifyToken(token);
    if (session) return session;
  }

  // Check Authorization header
  const headersList = headers();
  const authHeader = headersList.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.substring(7);
    const session = await verifyToken(bearerToken);
    if (session) return session;
  }

  return null;
}

export async function login(username: string, role: string = 'admin') {
  const token = await signToken({ username, role });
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
