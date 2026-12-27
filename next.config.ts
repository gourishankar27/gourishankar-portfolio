import type { NextConfig } from "next";
import { resumeSectionHref } from "./src/approved/resumes";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  reactCompiler: true,
  async headers() {
    return process.env.PUBLIC_BETA === "1" || process.env.PRIVATE_REVIEW === "1"
      ? [
          {
            source: "/:path*",
            headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
          },
        ]
      : [];
  },
  async redirects() {
    return [
      {
        source: "/resume.pdf",
        destination: resumeSectionHref,
        permanent: true,
      },
      {
        source: "/resume_oold.pdf",
        destination: resumeSectionHref,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
