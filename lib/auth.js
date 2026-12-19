import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);
export const COOKIE = 'hx_session';

export async function createSession() {
  const token = await new SignJWT({ role: 'admin' }).setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d').sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 604800 });
}
export async function isAdmin() {
  try { await jwtVerify((await cookies()).get(COOKIE)?.value, key()); return true; } catch { return false; }
}
export const unsubToken = (email) => createHmac('sha256', process.env.AUTH_SECRET).update(email).digest('hex');
