export type Availability = 'available' | 'sold' | 'commission_only' | 'not_for_sale';

export type Collection = {
  id: number;
  slug: string;
  title: string;
  description: string;
  position: number;
};

export type Artwork = {
  id: number;
  slug: string;
  title: string;
  description: string;
  kind: 'image' | 'video';
  collection_id: number | null;
  collection_slug: string | null;
  collection_title: string | null;
  medium: string;
  year: string;
  dimensions: string;
  availability: Availability;
  price_ksh: number | null;
  price_usd: number | null;
  alt_text: string;
  original_path: string;
  width: number | null;
  height: number | null;
  featured: boolean;
  published: boolean;
  position: number;
  created_at: string;
};

export type Service = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  price_ksh: number | null;
  price_usd: number | null;
  price_note: string;
  turnaround: string;
  includes: string[];
  active: boolean;
  position: number;
};

export type Testimonial = {
  id: number;
  client_name: string;
  client_role: string;
  quote: string;
  rating: number;
  consent_confirmed: boolean;
  published: boolean;
  position: number;
};

export type InquiryStatus = 'new' | 'read' | 'replied' | 'archived';

export type InquiryAttachment = {
  name: string;
  stored: string;
  mime: string;
  size: number;
};

export type Inquiry = {
  id: number;
  name: string;
  email: string;
  phone: string;
  service_id: number | null;
  service_title: string | null;
  artwork_id: number | null;
  artwork_title: string | null;
  subject: string;
  budget: string;
  timeline: string;
  message: string;
  attachments: InquiryAttachment[];
  status: InquiryStatus;
  created_at: string;
};

export type InquiryMessage = {
  id: number;
  inquiry_id: number;
  direction: 'in' | 'out';
  subject: string;
  body: string;
  created_at: string;
};
