'use server';

import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { deleteService, getServiceById, upsertService, type ServiceInput } from '@/lib/data/content';
import { slugify } from '@/lib/validation/admin';

type ServiceResult = { ok: boolean; message: string };

function optionalWhole(value: FormDataEntryValue | null): number | null | 'invalid' {
  const text = String(value ?? '').trim().replace(/,/g, '');
  if (text === '') return null;
  const n = Number(text);
  return Number.isInteger(n) && n >= 0 ? n : 'invalid';
}

/** Creates (id = null) or updates a service from the admin form. */
export async function saveService(id: number | null, _prev: ServiceResult | undefined, formData: FormData): Promise<ServiceResult> {
  await requireAdmin();

  const title = String(formData.get('title') ?? '').trim();
  if (title.length < 2) return { ok: false, message: 'Add a service title.' };

  const ksh = optionalWhole(formData.get('price_ksh'));
  const usd = optionalWhole(formData.get('price_usd'));
  if (ksh === 'invalid' || usd === 'invalid') {
    return { ok: false, message: 'Prices must be whole numbers, or left blank.' };
  }

  const position = Number(formData.get('position') ?? 0);
  const includes = String(formData.get('includes') ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 20);

  if (id !== null && !(await getServiceById(id))) return { ok: false, message: 'This service no longer exists.' };

  const input: ServiceInput = {
    slug: slugify(String(formData.get('slug') ?? '') || title),
    title,
    summary: String(formData.get('summary') ?? '').trim().slice(0, 240),
    description: String(formData.get('description') ?? '').trim().slice(0, 2000),
    price_ksh: ksh,
    price_usd: usd,
    price_note: String(formData.get('price_note') ?? '').trim().slice(0, 80),
    turnaround: String(formData.get('turnaround') ?? '').trim().slice(0, 80),
    includes,
    active: formData.get('active') === 'on',
    position: Number.isInteger(position) ? position : 0,
  };

  try {
    await upsertService(id, input);
  } catch (error) {
    const duplicate = error instanceof Error && error.message.includes('duplicate key');
    return { ok: false, message: duplicate ? 'Another service already uses that web address. Change the slug.' : 'Could not save the service.' };
  }
  return { ok: true, message: 'Service saved.' };
}

export async function removeService(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id)) await deleteService(id);
  redirect('/admin/services');
}
