// Standalone scripts (tsx) don't get Next.js's automatic env loading —
// pull in .env then .env.local, without overriding already-set vars.
import { existsSync } from "node:fs";
import { resolve } from "node:path";

for (const file of [".env", ".env.local"]) {
  const path = resolve(process.cwd(), file);
  if (existsSync(path)) process.loadEnvFile(path);
}
