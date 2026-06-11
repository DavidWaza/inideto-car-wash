/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Booking-flow images are served from /public/images.
    // Remote OSM map tiles are loaded by Leaflet directly (not next/image).
    formats: ["image/avif", "image/webp"],
  },
  async rewrites() {
    // Keep the Netlify-style function paths working in local/dev if a proxy is set up.
    return [];
  },
};

export default nextConfig;
