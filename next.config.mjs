/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  // three.js ships untranspiled ESM examples; let Next handle them.
  transpilePackages: ["three"],
};

export default nextConfig;
