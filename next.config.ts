import type { NextConfig } from "next";

function getSupabaseRemotePatterns() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    return [];
  }

  try {
    const parsed = new URL(url);
    return [
      {
        protocol: parsed.protocol === "http:" ? ("http" as const) : ("https" as const),
        hostname: parsed.hostname,
        pathname: "/storage/v1/object/public/**",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: getSupabaseRemotePatterns(),
  },
};

export default nextConfig;
