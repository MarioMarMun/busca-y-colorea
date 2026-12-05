import { execSync } from "node:child_process";
import { defineConfig } from "vite";

function buildId() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "dev";
  }
}

function versionPlugin(id) {
  const payload = JSON.stringify({ id });
  return {
    name: "build-version",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0];
        if (url !== "/version.json") {
          next();
          return;
        }
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        res.setHeader("Content-Type", "application/json");
        res.end(payload);
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: payload,
      });
    },
  };
}

const id = buildId();

export default defineConfig({
  base: "./",
  define: {
    __BUILD_ID__: JSON.stringify(id),
  },
  plugins: [versionPlugin(id)],
  server: {
    host: "0.0.0.0",
    port: 4731,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 4731,
    strictPort: true,
    allowedHosts: true,
  },
});
