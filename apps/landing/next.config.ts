import type { NextConfig } from "next";

const config: NextConfig = {
  outputFileTracingExcludes: {
    "/*": [".workspace-data/**", "test-results/**",
      // The embedded database is development-only; hosted requests use PostgreSQL.
      ...(process.env.VERCEL ? ["node_modules/@electric-sql/pglite", "node_modules/@electric-sql/pglite/**"] : []),
    ],
  },
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [
      { source: "/login", destination: "/sign-in", permanent: false },
      { source: "/signup", destination: "/join", permanent: false },
      { source: "/sample-report", destination: "/#how-it-works", permanent: true },
      { source: "/how-it-works", destination: "/#how-it-works", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
