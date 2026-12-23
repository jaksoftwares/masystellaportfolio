import { query, queryOne, withTransaction } from '@/lib/db';
import type { Inquiry, InquiryAttachment, InquiryMessage, InquiryStatus } from '@/lib/types';

const INQUIRY_SELECT = `
  SELECT i.id, i.name, i.email, i.phone, i.service_id, s.title AS service_title,
         i.artwork_id, a.title AS artwork_title, i.subject, i.budget, i.timeline,
         i.message, i.attachments, i.status, i.created_at
    FROM inquiries i
    LEFT JOIN services s ON s.id = i.service_id
    LEFT JOIN artworks a ON a.id = i.artwork_id
`;

export async function createInquiry(input: {
  name: string;
  email: string;
  phone: string;
  service_id: number | null;
  artwork_id: number | null;
  subject: string;
  budget: string;
  timeline: string;
  message: string;
  attachments: InquiryAttachment[];
  ip_hash: string;
}): Promise<number> {
  const rows = await query<{ id: number }>(
    `INSERT INTO inquiries (name, email, phone, service_id, artwork_id, subject, budget, timeline,
                            message, attachments, ip_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING id`,
    [
      input.name, input.email, input.phone, input.service_id, input.artwork_id, input.subject,
      input.budget, input.timeline, input.message, JSON.stringify(input.attachments), input.ip_hash,
    ]
  );
  return rows[0].id;
}

export async function listInquiries(status?: InquiryStatus): Promise<Inquiry[]> {
  if (status) {
    return query<Inquiry>(`${INQUIRY_SELECT} WHERE i.status = $1 ORDER BY i.created_at DESC`, [status]);
  }
  return query<Inquiry>(`${INQUIRY_SELECT} WHERE i.status <> 'archived' ORDER BY i.created_at DESC`);
}

export async function countInquiriesByStatus(): Promise<Record<InquiryStatus, number>> {
  const rows = await query<{ status: InquiryStatus; count: number }>(
    'SELECT status, COUNT(*)::int AS count FROM inquiries GROUP BY status'
  );
  const result: Record<InquiryStatus, number> = { new: 0, read: 0, replied: 0, archived: 0 };
  for (const row of rows) result[row.status] = row.count;
  return result;
}

export async function getInquiry(id: number): Promise<Inquiry | null> {
  return queryOne<Inquiry>(`${INQUIRY_SELECT} WHERE i.id = $1`, [id]);
}

export async function listInquiryMessages(inquiryId: number): Promise<InquiryMessage[]> {
  return query<InquiryMessage>(
    'SELECT id, inquiry_id, direction, subject, body, created_at FROM inquiry_messages WHERE inquiry_id = $1 ORDER BY created_at, id',
    [inquiryId]
  );
}

export async function addInquiryMessage(input: {
  inquiry_id: number;
  direction: 'in' | 'out';
  subject: string;
  body: string;
  provider_id: string;
}): Promise<void> {
  await query(
    `INSERT INTO inquiry_messages (inquiry_id, direction, subject, body, provider_id)
     VALUES ($1,$2,$3,$4,$5)`,
    [input.inquiry_id, input.direction, input.subject, input.body, input.provider_id]
  );
}

export async function setInquiryStatus(id: number, status: InquiryStatus): Promise<void> {
  await query('UPDATE inquiries SET status = $2 WHERE id = $1', [id, status]);
}

/** Records an outgoing reply and marks the enquiry as replied, atomically. */
export async function recordReply(input: {
  inquiry_id: number;
  subject: string;
  body: string;
  provider_id: string;
}): Promise<void> {
  await withTransaction(async (tx) => {
    await tx(
      `INSERT INTO inquiry_messages (inquiry_id, direction, subject, body, provider_id)
       VALUES ($1,'out',$2,$3,$4)`,
      [input.inquiry_id, input.subject, input.body, input.provider_id]
    );
    await tx(`UPDATE inquiries SET status = 'replied' WHERE id = $1`, [input.inquiry_id]);
  });
}
