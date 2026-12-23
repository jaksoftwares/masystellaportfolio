'use server';

import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import {
  deleteTestimonial,
  getTestimonialById,
  insertTestimonial,
  setTestimonialPublished,
  updateTestimonial,
} from '@/lib/data/content';
import type { FormState } from '@/lib/validation/admin';

/** Adds a testimonial. Publishing needs written consent, which is recorded here as a checkbox. */
export async function addTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const client_name = String(formData.get('client_name') ?? '').trim();
  const client_role = String(formData.get('client_role') ?? '').trim();
  const quote = String(formData.get('quote') ?? '').trim();
  const rating = Number(formData.get('rating') ?? 5);
  const consent = formData.get('consent_confirmed') === 'on';
  const publish = formData.get('published') === 'on';

  const values = { client_name, client_role, quote, rating: String(rating), consent: consent ? 'on' : '', published: publish ? 'on' : '' };
  if (client_name.length < 2) return { ok: false, error: 'Add the client’s name.', values };
  if (quote.length < 20) return { ok: false, error: 'The testimonial needs at least 20 characters.', values };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: 'Rating must be 1 to 5.', values };
  if (publish && !consent) {
    return { ok: false, error: 'Tick “written consent received” before publishing this testimonial.', values };
  }

  await insertTestimonial({
    client_name,
    client_role,
    quote,
    rating,
    consent_confirmed: consent,
    published: publish,
  });
  return { ok: true, message: 'Testimonial added.' };
}

export async function toggleTestimonial(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const publish = formData.get('value') === 'true';
  const row = Number.isInteger(id) ? await getTestimonialById(id) : null;
  // Publishing without recorded consent is refused here as well as by the database constraint.
  if (row && (!publish || row.consent_confirmed)) await setTestimonialPublished(id, publish);
  redirect('/admin/testimonials');
}

export async function removeTestimonial(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id)) await deleteTestimonial(id);
  redirect('/admin/testimonials');
}

/** Saves changes to an existing testimonial. Publishing still needs written consent. */
export async function updateTestimonialAction(id: number, formData: FormData): Promise<void> {
  await requireAdmin();
  const client_name = String(formData.get('client_name') ?? '').trim();
  const client_role = String(formData.get('client_role') ?? '').trim();
  const quote = String(formData.get('quote') ?? '').trim();
  const rating = Number(formData.get('rating') ?? 5);
  const consent = formData.get('consent_confirmed') === 'on';
  const publish = formData.get('published') === 'on';

  const fail = (message: string) => redirect(`/admin/testimonials?error=${encodeURIComponent(message)}`);
  if (client_name.length < 2) fail('Add the client’s name.');
  if (quote.length < 20) fail('The testimonial needs at least 20 characters.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail('Rating must be 1 to 5.');
  if (publish && !consent) fail('Tick “written consent received” before publishing this testimonial.');

  await updateTestimonial(id, { client_name, client_role, quote, rating, consent_confirmed: consent, published: publish });
  redirect('/admin/testimonials?saved=1');
}
