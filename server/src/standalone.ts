import path from "path";
import fs from "fs";
import { spawnSync } from "child_process";
import app from "./app";
import { env } from "./config/env";

const cwd = process.cwd();

// Ensure Prisma can locate schema and query engine next to the executable
process.env.PRISMA_SCHEMA_PATH = path.resolve(cwd, "prisma/schema.prisma");
process.env.PRISMA_QUERY_ENGINE_LIBRARY = path.resolve(cwd, "prisma/query_engine-windows.dll.node");

// Ensure data directories exist
const dataDir = path.resolve(cwd, "data");
const uploadsDir = path.resolve(cwd, env.UPLOAD_DIR);
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

// Resolve database path relative to executable
const dbPath = path.resolve(dataDir, "dev.db");
process.env.DATABASE_URL = `file:${dbPath}`;

// Use a pristine Node.js runtime for tooling if available, because process.execPath is the SEA binary
const nodeRuntime = fs.existsSync(path.resolve(cwd, "node.exe"))
  ? path.resolve(cwd, "node.exe")
  : process.execPath;

// Run pending migrations (safe for existing databases)
console.log("[SGI] Applying database migrations...");
const migrateResult = spawnSync(
  nodeRuntime,
  [path.resolve(cwd, "node_modules/prisma/build/index.js"), "migrate", "deploy", "--schema", process.env.PRISMA_SCHEMA_PATH],
  { cwd, stdio: "inherit" }
);

if (migrateResult.status !== 0) {
  console.error("[SGI] Migration failed. Starting anyway; database may be uninitialized.");
}

// Seed initial demo data if no users exist
const seedPath = path.resolve(cwd, "dist/prisma/seed.js");
if (fs.existsSync(seedPath)) {
  console.log("[SGI] Seeding demo data...");
  spawnSync(nodeRuntime, [seedPath], { cwd, stdio: "inherit" });
}

const port = env.SERVER_PORT;

app.listen(port, () => {
  console.log(`[SGI Server] Rodando em http://localhost:${port}`);
  console.log(`[SGI Server] Ambiente: ${env.NODE_ENV}`);
  console.log(`[SGI Server] Banco: ${dbPath}`);
  console.log(`[SGI Server] Uploads: ${uploadsDir}`);
});
