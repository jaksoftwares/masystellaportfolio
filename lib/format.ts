import type { Currency } from '@/lib/currency';

/**
 * Shows one price in the visitor's currency. If that currency has no price yet,
 * the other one is shown with its own label, so nothing is shown with the wrong currency.
 */
export function formatPrice(priceKsh: number | null, priceUsd: number | null, currency: Currency): string {
  if (currency === 'KES' && priceKsh !== null) return `KSh ${priceKsh.toLocaleString('en-KE')}`;
  if (currency === 'USD' && priceUsd !== null) return `USD ${priceUsd.toLocaleString('en-US')}`;
  if (priceKsh !== null) return `KSh ${priceKsh.toLocaleString('en-KE')}`;
  if (priceUsd !== null) return `USD ${priceUsd.toLocaleString('en-US')}`;
  return '';
}

export const AVAILABILITY_LABEL: Record<string, string> = {
  available: 'Available',
  sold: 'Sold',
  commission_only: 'Made to order',
  not_for_sale: 'Not for sale',
};

export function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
