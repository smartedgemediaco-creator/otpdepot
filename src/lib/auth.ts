import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { connectDB } from './db';
import { User, IUser } from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET!;
const SALT_ROUNDS = 12;

export interface JwtPayload {
  userId: string;
  role: 'user' | 'admin';
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export async function getCurrentUser(): Promise<{ user: IUser | null; payload: JwtPayload | null }> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;

    if (!token) {
      return { user: null, payload: null };
    }

    const payload = verifyToken(token);
    await connectDB();
    const user = await User.findById(payload.userId).select('-password');

    if (!user || user.isBanned) {
      return { user: null, payload: null };
    }

    return { user, payload };
  } catch {
    return { user: null, payload: null };
  }
}

export async function requireAuth(): Promise<{ user: IUser; payload: JwtPayload }> {
  const result = await getCurrentUser();
  if (!result.user || !result.payload) {
    throw new Error('Unauthorized');
  }
  return result as { user: IUser; payload: JwtPayload };
}

export async function requireAdmin(): Promise<{ user: IUser; payload: JwtPayload }> {
  const result = await requireAuth();
  if (result.user.role !== 'admin') {
    throw new Error('Forbidden');
  }
  return result;
}
