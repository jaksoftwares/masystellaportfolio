import { z } from 'zod';

export type FormState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export const AVAILABILITY_VALUES = ['available', 'sold', 'commission_only', 'not_for_sale'] as const;

/** Empty string -> null; otherwise a non-negative whole number. */
const optionalWhole = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (v === '') return null;
    const n = Number(v.replace(/,/g, ''));
    if (!Number.isInteger(n) || n < 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a whole number (0 or more).' });
      return z.NEVER;
    }
    return n;
  });

export const artworkSchema = z.object({
  title: z.string().trim().min(2, 'Add a title.').max(160),
  slug: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().max(4000).default(''),
  collection_id: z.string().trim().transform((v) => (v === '' ? null : Number(v))),
  medium: z.string().trim().max(120).default(''),
  year: z.string().trim().max(10).default(''),
  dimensions: z.string().trim().max(120).default(''),
  availability: z.enum(AVAILABILITY_VALUES),
  price_ksh: optionalWhole,
  price_usd: optionalWhole,
  alt_text: z.string().trim().max(240).default(''),
  position: z.string().trim().transform((v) => (v === '' ? 0 : Number(v))),
  featured: z.boolean(),
  published: z.boolean(),
});

/** Reads the artwork fields from a multipart form. Checkboxes arrive as "on" or absent. */
export function readArtworkForm(formData: FormData): Record<string, unknown> {
  const text = (k: string) => String(formData.get(k) ?? '');
  return {
    title: text('title'),
    slug: text('slug'),
    description: text('description'),
    collection_id: text('collection_id'),
    medium: text('medium'),
    year: text('year'),
    dimensions: text('dimensions'),
    availability: text('availability') || 'not_for_sale',
    price_ksh: text('price_ksh'),
    price_usd: text('price_usd'),
    alt_text: text('alt_text'),
    position: text('position'),
    featured: formData.get('featured') === 'on',
    published: formData.get('published') === 'on',
  };
}

export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}
