// Starts the production build on localhost:3101 against the Neon TEST branch (never production data).
import fs from "node:fs"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const env = Object.fromEntries(fs.readFileSync(new URL("../.env", import.meta.url), "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const run = { ...process.env, ...env, DATABASE_URL: env.TEST_DATABASE_URL, NODE_ENV: "production" }; delete run.TEST_DATABASE_URL;
spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3101"], { env: run, stdio: "inherit", cwd: fileURLToPath(new URL(".", import.meta.url)) });
