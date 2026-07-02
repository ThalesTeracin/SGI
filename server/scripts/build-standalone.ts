import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const ROOT = path.resolve(__dirname, "../..");
const SERVER = path.resolve(ROOT, "server");
const CLIENT = path.resolve(ROOT, "client");
const RELEASE = path.resolve(ROOT, "release");
const RELEASE_SERVER = path.resolve(RELEASE, "server-dist");

if (process.platform !== "win32") {
  console.error("Standalone .exe build is only supported on Windows.");
  process.exit(1);
}

function rmrf(dir: string) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function copyDir(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function main() {
  console.log("[build-standalone] Cleaning release directory...");
  rmrf(RELEASE);
  fs.mkdirSync(RELEASE, { recursive: true });
  fs.mkdirSync(RELEASE_SERVER, { recursive: true });

  console.log("[build-standalone] Building client...");
  execSync("npm run build", { cwd: CLIENT, stdio: "inherit" });

  console.log("[build-standalone] Building server TypeScript...");
  execSync("npm run build", { cwd: SERVER, stdio: "inherit" });

  console.log("[build-standalone] Building seed script...");
  execSync("npx tsc -p tsconfig.seed.json", { cwd: SERVER, stdio: "inherit" });

  console.log("[build-standalone] Copying frontend assets...");
  copyDir(path.resolve(CLIENT, "dist"), path.resolve(RELEASE, "public"));

  console.log("[build-standalone] Copying Prisma schema, migrations and seed...");
  fs.mkdirSync(path.resolve(RELEASE, "prisma"), { recursive: true });
  fs.copyFileSync(
    path.resolve(SERVER, "prisma/schema.prisma"),
    path.resolve(RELEASE, "prisma/schema.prisma")
  );
  copyDir(
    path.resolve(SERVER, "prisma/migrations"),
    path.resolve(RELEASE, "prisma/migrations")
  );
  fs.mkdirSync(path.resolve(RELEASE, "dist/prisma"), { recursive: true });
  fs.copyFileSync(
    path.resolve(SERVER, "dist/prisma/seed.js"),
    path.resolve(RELEASE, "dist/prisma/seed.js")
  );

  // Copy Prisma query engine next to the binary
  const prismaClientDir = path.resolve(SERVER, "node_modules/.prisma/client");
  const engineLib = path.resolve(prismaClientDir, "query_engine-windows.dll.node");
  const engineBinary = path.resolve(prismaClientDir, "query-engine-windows.exe");
  if (fs.existsSync(engineLib)) {
    fs.copyFileSync(engineLib, path.resolve(RELEASE, "prisma/query_engine-windows.dll.node"));
  }
  if (fs.existsSync(engineBinary)) {
    fs.copyFileSync(engineBinary, path.resolve(RELEASE, "prisma/query-engine-windows.exe"));
  }

  console.log("[build-standalone] Bundling server with esbuild...");
  execSync(
    [
      "npx esbuild",
      path.resolve(SERVER, "dist/standalone.js"),
      "--bundle",
      "--platform=node",
      "--target=node24",
      "--outfile=" + path.resolve(RELEASE_SERVER, "sgi.js"),
      "--format=cjs",
      "--minify",
    ].join(" "),
    { cwd: SERVER, stdio: "inherit" }
  );

  console.log("[build-standalone] Creating default .env...");
  const envContent = [
    "NODE_ENV=production",
    "SERVER_PORT=3001",
    "DATABASE_URL=file:./data/dev.db",
    "JWT_ACCESS_SECRET=standalone-access-secret-min-32-chars!",
    "JWT_REFRESH_SECRET=standalone-refresh-secret-min-32-chars!",
    "JWT_ACCESS_EXPIRATION=15m",
    "JWT_REFRESH_EXPIRATION=7d",
    "FRONTEND_URL=http://localhost:3001",
    "UPLOAD_DIR=./uploads",
    "STRIPE_SECRET_KEY=",
    "STRIPE_WEBHOOK_SECRET=",
    "RESEND_API_KEY=",
    "SENDGRID_API_KEY=",
    "FROM_EMAIL=",
    "",
  ].join("\n");
  fs.writeFileSync(path.resolve(RELEASE, ".env"), envContent);

  console.log("[build-standalone] Installing Prisma runtime dependencies...");
  const releasePackageJson = {
    name: "sgi-standalone",
    version: "0.1.0",
    private: true,
    dependencies: {
      "@prisma/client": "^6.0.0",
      bcryptjs: "^3.0.0",
      prisma: "^6.0.0",
    },
  };
  fs.writeFileSync(
    path.resolve(RELEASE, "package.json"),
    JSON.stringify(releasePackageJson, null, 2)
  );
  execSync("npm install --production --no-audit --no-fund", { cwd: RELEASE, stdio: "inherit" });
  execSync("npx prisma generate --schema prisma/schema.prisma", { cwd: RELEASE, stdio: "inherit" });

  console.log("[build-standalone] Copying Node.js runtime files...");
  const nodeExe = process.execPath;
  fs.copyFileSync(nodeExe, path.resolve(RELEASE, "sgi.exe"));
  // Keep a pristine node.exe for tooling (e.g. Prisma migrations)
  fs.copyFileSync(nodeExe, path.resolve(RELEASE, "node.exe"));

  // Optional: remove code signing from copied node.exe so postject can inject
  try {
    execSync(
      `signtool remove /s "${path.resolve(RELEASE, "sgi.exe")}"`,
      { stdio: "ignore" }
    );
  } catch {
    // signtool may not be available; postject can still work in many cases
  }

  console.log("[build-standalone] Generating SEA blob...");
  const seaConfig = {
    main: path.relative(RELEASE, path.resolve(RELEASE_SERVER, "sgi.js")).replace(/\\/g, "/"),
    output: "sgi.blob",
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: true,
  };
  fs.writeFileSync(path.resolve(RELEASE, "sea-config.json"), JSON.stringify(seaConfig, null, 2));

  execSync("node --experimental-sea-config sea-config.json", { cwd: RELEASE, stdio: "inherit" });

  console.log("[build-standalone] Injecting blob into executable...");
  execSync(
    `npx postject sgi.exe NODE_SEA_BLOB sgi.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2 --macho-segment-name NODE_SEA`,
    { cwd: RELEASE, stdio: "inherit" }
  );

  // Clean intermediate files
  fs.rmSync(path.resolve(RELEASE, "sgi.blob"), { force: true });
  fs.rmSync(path.resolve(RELEASE, "sea-config.json"), { force: true });
  rmrf(RELEASE_SERVER);

  // Create empty runtime directories
  fs.mkdirSync(path.resolve(RELEASE, "data"), { recursive: true });
  fs.mkdirSync(path.resolve(RELEASE, "uploads"), { recursive: true });

  console.log("[build-standalone] Done.");
  console.log(`Output: ${RELEASE}`);
  console.log(`Run: ${path.resolve(RELEASE, "sgi.exe")}`);
}

main();
