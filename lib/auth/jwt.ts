import { SignJWT, jwtVerify } from 'jose';

// No 'server-only' guard and no next/headers here — this module is imported
// from proxy.ts, which runs on the Edge runtime and can't use next/headers
// or the server-only package's "react-server" export condition.

const secretKey = process.env.SESSION_SECRET;
if (!secretKey) throw new Error('SESSION_SECRET is not set');
const encodedKey = new TextEncoder().encode(secretKey);

export type SessionPayload = {
  adminId: string;
  orgId: string;
  role: 'owner' | 'admin';
};

export async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);
}

export async function decrypt(session: string | undefined): Promise<SessionPayload | null> {
  if (!session) return null;
  try {
    const { payload } = await jwtVerify<SessionPayload>(session, encodedKey, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch {
    return null;
  }
}
