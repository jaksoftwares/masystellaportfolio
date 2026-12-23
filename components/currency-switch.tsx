'use client';

import { usePathname } from 'next/navigation';
import type { Currency } from '@/lib/currency';

/** Lets visitors switch between KSh and USD. Keeps them on the same page. */
export function CurrencySwitch({ current }: { current: Currency }) {
  const pathname = usePathname();
  const options: { value: Currency; label: string }[] = [
    { value: 'KES', label: 'KSh' },
    { value: 'USD', label: 'USD' },
  ];

  return (
    <div className="inline-flex items-center gap-2 text-sm" aria-label="Currency">
      <span className="text-muted-foreground">Show prices in</span>
      <span className="inline-flex overflow-hidden rounded-sm border border-border">
        {options.map((o) => (
          <a
            key={o.value}
            href={`/currency?to=${o.value}&next=${encodeURIComponent(pathname)}`}
            aria-current={current === o.value ? 'true' : undefined}
            className={
              current === o.value
                ? 'bg-primary px-3 py-1 text-primary-foreground'
                : 'px-3 py-1 hover:bg-muted'
            }
          >
            {o.label}
          </a>
        ))}
      </span>
    </div>
  );
}
