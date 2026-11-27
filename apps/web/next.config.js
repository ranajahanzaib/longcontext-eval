/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["echarts", "zrender"],
  async rewrites() {
    const apiTarget =
      process.env.API_TARGET_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:8005";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiTarget}/api/v1/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
