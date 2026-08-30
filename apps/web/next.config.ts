import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/client"],
  allowedDevOrigins: ["host.docker.internal"],
  async rewrites() {
    const apiUrl = process.env.API_INTERNAL_URL ?? "https://vyra-api-bgu9.onrender.com/api";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
