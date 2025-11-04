import { compare, hash } from 'bcryptjs';
import { SignJWT, jwtVerify} from 'jose';
import { cookies } from 'next/headers';
import { NewUser } from '../db/schema/user';

const key = new TextEncoder().encode(process.env.AUTH_SECRET);
const salt_rounds = new Number(process.env.SALT_ROUNDS);

export async function hashPassword(password: string) {
    return await hash(password, salt_rounds.valueOf());
};

export async function verifyPassword(password: string, hashedPassword: string) {
    return await compare(password, hashedPassword);
};

type SessionData = {
  user: { id: number };
  expires: string;
};

export async function signToken(payload: SessionData) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(key);
}

export async function verifyToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, key);
        return payload as SessionData;
    } catch (error) {
        return null;
    }
}

export async function getSession(){
    const session = (await cookies()).get('session')?.value;
    if (!session) return null;
    return await verifyToken(session);
}

export async function setSession(user: NewUser) {
  const expiresInOneDay = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const session: SessionData = {
    user: { id: user.id! },
    expires: expiresInOneDay.toISOString(),
  };
  const encryptedSession = await signToken(session);
  (await cookies()).set('session', encryptedSession, {
    expires: expiresInOneDay,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });
}

export async function clearSession() {
  (await cookies()).delete('session');
}