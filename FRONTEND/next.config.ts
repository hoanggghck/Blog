import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // For the Docker image: also collects a server with only the files it needs, in .next/standalone.
  output: "standalone",
  // Google's button needs this header while the site runs on http://localhost, see
  // https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid
  headers: async () =>
    process.env.NODE_ENV === "development"
      ? [{ source: "/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer-when-downgrade" }] }]
      : [],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
    qualities: [50, 60, 70, 80, 90, 100],
    formats: ["image/avif", "image/webp"],
  },
  reactStrictMode: false,
  // Without these two, every `next dev` writes its own blocks into AGENTS.md. The second one also turns off the warning
  // about known vulnerabilities, so run `npm audit --omit=dev` from time to time.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
