import { cookies } from 'next/headers';
import { createToken, verifyToken } from './jwt';

export async function createSession(userId: string, usn: string) {
  const token = await createToken({ userId, usn });
  
  const cookieStore = await cookies();
  cookieStore.set('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
  
  return token;
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token');
  
  if (!token) return null;
  
  const payload = await verifyToken(token.value);
  return payload;
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete('auth-token');
}
