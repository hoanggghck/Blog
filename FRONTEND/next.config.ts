import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Hides the Google button until the backend can verify a Google login. Remove this line then.
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: "",
  },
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
