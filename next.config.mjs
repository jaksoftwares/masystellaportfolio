/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Media is served from the app's own derived folder and is already optimised,
  // so the Next.js image optimiser is not needed.
  images: { unoptimized: true },
  serverExternalPackages: ['sharp', 'pg'],
  experimental: {
    // Video uploads go through a server action.
    serverActions: { bodySizeLimit: '420mb' },
  },
  async rewrites() {
    return [{ source: '/favicon.ico', destination: '/icon.svg' }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
};

export default nextConfig;
