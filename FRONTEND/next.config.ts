import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
};

export default nextConfig;
