import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Prisma out of the bundle so OpenNext can patch it for Cloudflare Workers.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
  // Cache Components is off: the OpenNext Cloudflare adapter doesn't fully support it yet
  // (https://github.com/opennextjs/opennextjs-cloudflare/pull/1318). Pages render per request instead.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Lets `next dev` use Cloudflare bindings and .dev.vars, like the deployed Worker.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
