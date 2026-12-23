/**
 * Watermark artwork for public display and download.
 *
 * Every image the public can see or download carries a diagonal tiled
 * copyright mark plus a footer bar with the studio name, website and contact
 * address. The mark is drawn as SVG and composited server-side, so it cannot
 * be removed by editing the page in the browser.
 */

import { env } from '@/lib/env';
import { siteConfig } from '@/lib/site';

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function watermarkSvg(width: number, height: number): string {
  const contact = env.contactEmail;
  const tiledFont = Math.max(14, Math.round(width * 0.024));
  const tileWidth = Math.round(width * 0.46);
  const tileHeight = Math.round(width * 0.22);
  const footerFont = Math.max(12, Math.round(width * 0.016));
  const footerHeight = Math.max(38, Math.round(footerFont * 2.6));
  const footerPad = Math.round(footerFont * 1.2);

  const tiledText = xmlEscape(`© ${siteConfig.artistName} · ${siteConfig.name}`);
  const footerText = xmlEscape(
    [
      `© ${siteConfig.artistName} · All rights reserved`,
      siteConfig.domain,
      contact,
    ]
      .filter(Boolean)
      .join('   ·   ')
  );
  const font = "'DejaVu Sans', Arial, Helvetica, sans-serif";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <pattern id="tile" width="${tileWidth}" height="${tileHeight}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
      <text x="${Math.round(tileWidth * 0.08)}" y="${Math.round(tileHeight * 0.5)}" font-family="${font}" font-size="${tiledFont}" font-weight="700"
            fill="#ffffff" fill-opacity="0.22" stroke="#000000" stroke-opacity="0.18" stroke-width="1">${tiledText}</text>
    </pattern>
  </defs>
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#tile)" />
  <rect x="0" y="${height - footerHeight}" width="${width}" height="${footerHeight}" fill="#000000" fill-opacity="0.58" />
  <text x="${footerPad}" y="${height - Math.round((footerHeight - footerFont) / 2) - 2}" font-family="${font}" font-size="${footerFont}"
        fill="#ffffff" fill-opacity="0.92">${footerText}</text>
</svg>`;
}
