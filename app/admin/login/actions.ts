'use server';

import { randomBytes, createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  createSession,
  findAdminByEmail,
  pruneSessions,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';
import { clearKey, hit } from '@/lib/rate-limit';

export type LoginState = { error?: string; email?: string };

const WINDOW_MS = 15 * 60 * 1000;

// Checked when the email is unknown, so response time does not reveal which emails exist.
const DUMMY_HASH = `scrypt$${randomBytes(16).toString('base64')}$${randomBytes(64).toString('base64')}`;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Enter your email and password.', email };

  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
  const ipHash = createHash('sha256').update(ip).digest('hex');

  const perAccount = hit(`login:${email}`, 5, WINDOW_MS);
  const perAddress = hit(`login-ip:${ipHash}`, 20, WINDOW_MS);
  if (!perAccount.ok || !perAddress.ok) {
    return { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.', email };
  }

  const user = await findAdminByEmail(email);
  const valid = user
    ? await verifyPassword(password, user.password_hash)
    : await verifyPassword(password, DUMMY_HASH).then(() => false);

  if (!user || !valid) return { error: 'Email or password is incorrect.', email };

  clearKey(`login:${email}`);
  await pruneSessions();
  const session = await createSession(user.id);
  await setSessionCookie(session.token, session.expiresAt);
  redirect('/admin');
}
