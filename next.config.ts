import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  // Relative links in the English edition need the /en/ directory.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return {
      beforeFiles: [
        // The previous configurator stays available at /index.html for saved plans.
        { source: "/", destination: "/dom.html" },
        { source: "/en/", destination: "/en/index.html" },
        { source: "/en", destination: "/en/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
