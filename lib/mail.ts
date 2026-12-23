import { Resend } from 'resend';
import { env } from '@/lib/env';

let client: Resend | null = null;

export function mailConfigured(): boolean {
  return Boolean(env.resendApiKey && env.mailFrom);
}

type SendArgs = {
  to: string | string[];
  subject: string;
  text: string;
  replyTo?: string;
};

/**
 * Sends through Resend. Returns the provider message id.
 * Throws on failure; callers decide whether a failure is fatal.
 */
export async function sendEmail({ to, subject, text, replyTo }: SendArgs): Promise<string> {
  if (!mailConfigured()) {
    throw new Error('Email is not configured (RESEND_API_KEY / MAIL_FROM)');
  }
  client ??= new Resend(env.resendApiKey);

  const { data, error } = await client.emails.send({
    from: env.mailFrom,
    to: Array.isArray(to) ? to : [to],
    subject,
    text,
    replyTo,
  });

  if (error) throw new Error(`Resend: ${error.message}`);
  return data?.id ?? '';
}
