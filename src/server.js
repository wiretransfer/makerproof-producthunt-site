import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveConfig } from "./config.js";
import { sendError } from "./http/responses.js";
import { createApiRouter } from "./routes/api.js";
import { createJsonFileStore } from "./storage/jsonStore.js";

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".md", "text/markdown; charset=utf-8"]
]);

async function loadJson(pathname, fallback = []) {
  try {
    return JSON.parse(await readFile(pathname, "utf8"));
  } catch {
    return fallback;
  }
}

function safeStaticPath(publicDir, requestUrl) {
  const root = path.resolve(publicDir);
  const url = new URL(requestUrl ?? "/", "http://localhost");
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const normalized = path.normalize(decodeURIComponent(requestedPath)).replace(/^[/\\]+/, "");
  const filePath = path.resolve(root, normalized);
  const relative = path.relative(root, filePath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return filePath;
}

async function serveStatic(request, response, publicDir) {
  const filePath = safeStaticPath(publicDir, request.url);
  if (!filePath) {
    sendError(response, 403, "Forbidden.");
    return;
  }
  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error("Not a file.");
    response.writeHead(200, {
      "content-type": contentTypes.get(path.extname(filePath)) ?? "application/octet-stream"
    });
    createReadStream(filePath).pipe(response);
  } catch {
    sendError(response, 404, "Not found.");
  }
}

export async function createServer(options = {}) {
  const config = resolveConfig(options.env);
  const seedProducts = options.seedProducts ?? (await loadJson(options.dataFile ?? config.dataFile, []));
  const seedPrompts = options.seedPrompts ?? (await loadJson(options.promptLibraryFile ?? config.promptLibraryFile, []));
  const store =
    options.store ??
    createJsonFileStore(
      options.dataFile ?? config.dataFile,
      options.promptLibraryFile ?? config.promptLibraryFile,
      seedProducts,
      seedPrompts
    );
  const api = createApiRouter({ store, env: options.env, fetchImpl: options.fetchImpl });
  const publicDir = options.publicDir ?? config.publicDir;

  return http.createServer(async (request, response) => {
    if (request.url?.startsWith("/api/")) {
      const handled = await api.handle(request, response);
      if (!handled) sendError(response, 404, "Not found.");
      return;
    }
    if (request.method === "GET") {
      await serveStatic(request, response, publicDir);
      return;
    }
    sendError(response, 405, "Method not allowed.");
  });
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  const config = resolveConfig();
  const server = await createServer();
  server.listen(config.port, () => {
    console.log(`Listening on http://localhost:${config.port}`);
  });
}
