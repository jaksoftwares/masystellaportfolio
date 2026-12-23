import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-4 text-5xl">This page has moved, or never existed.</h1>
      <p className="mt-4 max-w-md text-muted-foreground">Try the work or get in touch directly.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/work" className="rounded-sm bg-primary px-5 py-2.5 text-sm text-primary-foreground">View the work</Link>
        <Link href="/contact" className="rounded-sm border border-border px-5 py-2.5 text-sm">Contact</Link>
      </div>
    </div>
  );
}
