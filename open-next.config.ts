import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are rendered per request from Postgres, so no incremental cache (R2/KV) is needed.
export default defineCloudflareConfig({});
