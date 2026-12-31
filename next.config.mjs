/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hides the Next.js badge that `next dev` puts in the corner of the page.
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
