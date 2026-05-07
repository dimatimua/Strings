/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Увага: Ця опція дозволяє успішно завершити збірку, 
    // навіть якщо є помилки TypeScript.
    ignoreBuildErrors: true,
  },
  eslint: {
    // Увага: Ця опція дозволяє успішно завершити збірку, 
    // навіть якщо є помилки ESLint.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;