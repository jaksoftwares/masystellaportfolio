import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin');

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-5 py-16">
      <div className="w-full max-w-sm rounded-sm bg-card p-8 shadow-lg ring-1 ring-black/5">
        <p className="eyebrow">Stella Arts</p>
        <h1 className="mt-3 text-4xl">Studio admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to manage the work, enquiries and content.</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
