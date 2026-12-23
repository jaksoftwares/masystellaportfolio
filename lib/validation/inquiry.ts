import { z } from 'zod';

export const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  phone: z.string().trim().max(40).optional().default(''),
  service: z.string().trim().max(80).optional().default(''),
  artwork: z.string().trim().max(120).optional().default(''),
  subject: z.string().trim().min(3, 'Please add a short subject.').max(160),
  budget: z.string().trim().max(120).optional().default(''),
  timeline: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(20, 'Please tell us a little more (at least 20 characters).').max(4000),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const ATTACHMENT_LIMIT = 3;
export const ATTACHMENT_MAX_BYTES = 8 * 1024 * 1024;
export const ATTACHMENT_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/heic', 'heic'],
  ['application/pdf', 'pdf'],
]);
