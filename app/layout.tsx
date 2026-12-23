import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import { env } from '@/lib/env';
import { siteConfig } from '@/lib/site';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

function metadataBase(): URL {
  try {
    return new URL(env.siteUrl);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export const metadata: Metadata = {
  metadataBase: metadataBase(),
  title: {
    default: `${siteConfig.name} | ${siteConfig.artistName}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: `${siteConfig.artistName} is an artist and journalist. Pencil portraits, landscapes, nature and wildlife drawings, and camera and video work.`,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.artistName }],
  creator: siteConfig.artistName,
  icons: { icon: '/icon.svg' },
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    locale: 'en_KE',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#f7f5f0',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
