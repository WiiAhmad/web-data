import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../drizzle';
import { users, NewUser, activityLogs, session } from '../schema/user';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth/session';

// User Management
export const createUser = async (data: NewUser) => {
  return await db.insert(users).values(data).returning();
};

export async function getUser() {
  const sessionCookie = (await cookies()).get('session');
  if (!sessionCookie || !sessionCookie.value) {
    return null;
  }

  const sessionData = await verifyToken(sessionCookie.value);
  if (
    !sessionData ||
    !sessionData.user ||
    typeof sessionData.user.id !== 'number'
  ) {
    return null;
  }

  if (new Date(sessionData.expires) < new Date()) {
    return null;
  }

  const user = await db
    .select()
    .from(users)
    .where(and(eq(users.id, sessionData.user.id), isNull(users.deletedAt)))
    .limit(1);

  if (user.length === 0) {
    return null;
  }

  return user[0];
};

export const getUserByEmail = async (email: string) => {
  return await db
    .select()
    .from(users)
    .where(and(eq(users.email, email), isNull(users.deletedAt)))
    .limit(1);
};

export const getUserByUsername = async (username: string) => {
  return await db
    .select()
    .from(users)
    .where(and(eq(users.username, username), isNull(users.deletedAt)))
    .limit(1);
};

export const getUserByName = async (name: string) => {
  return await db
    .select()
    .from(users)
    .where(and(eq(users.name, name), isNull(users.deletedAt)));
}

export const listUsers = async () => {
  return await db
    .select()
    .from(users)
    .where(isNull(users.deletedAt));
};

export const updateUser = async (
  id: number,
  data: Partial<Omit<NewUser, 'createdAt' | 'deletedAt'>>
) => {
  return await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
};

export const deleteUser = async (id: number) => {
  return await db
    .update(users)
    .set({ deletedAt: new Date() })
    .where(eq(users.id, id));
};

// Role Management
export const updateUserRole = async (id: number, role: string) => {
  return await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
};

export const getUsersByRole = async (role: string) => {
  return await db
    .select()
    .from(users)
    .where(and(eq(users.role, role), isNull(users.deletedAt)));
};

export const newActivityLog = async (
  userId: number,
  action: string,
) => {
  return await db.insert(activityLogs).values({
    userId,
    action,
  });
};  

export const getActivityLogsByUser = async (userId: number) => {
  return await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, userId));
};

export const getAllActivityLogs = async () => {
  return await db
    .select()
    .from(activityLogs);
};

export const newSession = async (data: {
    id: string;
    expiresAt: Date;
    token: string;
    createdAt: Date;
    updatedAt: Date;
    ipAddress: string;
    userAgent: string;
    userId: number;
}) => {
  return await db.insert(session).values({ ...data, userId: data.userId });
};