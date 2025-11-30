import { jwtVerify } from 'jose';

const secret = new TextEncoder().encode('supersecretkey123'); // Should match API secret

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (error) {
    return null;
  }
}
