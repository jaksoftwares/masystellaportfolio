import { Label } from '@/components/ui/label';

export function AdminField({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className ?? 'space-y-1.5'}>
      <Label htmlFor={id} className="text-sm">
        {label}
        {required && <span className="text-accent"> *</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export const selectClass =
  'flex h-10 w-full rounded-sm border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export const panelClass = 'rounded-sm bg-card p-6 shadow-sm ring-1 ring-black/5 md:p-8';
