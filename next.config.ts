import type { NextConfig } from "next";

function getWordPressRemotePattern() {
  const wpUrl = process.env.WORDPRESS_API_URL;
  if (!wpUrl) return null;
  try {
    const parsed = new URL(wpUrl);
    return {
      protocol: parsed.protocol.replace(":", "") as "http" | "https",
      hostname: parsed.hostname,
      ...(parsed.port ? { port: parsed.port } : {}),
    };
  } catch {
    return null;
  }
}

const wpPattern = getWordPressRemotePattern();

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.3"],
  images: {
    remotePatterns: [
      ...(wpPattern ? [wpPattern] : []),
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "secure.gravatar.com" },
      { protocol: "https", hostname: "**.tastewp.com" },
      { protocol: "https", hostname: "**.wpengine.com" },
    ],
  },
};

export default nextConfig;
