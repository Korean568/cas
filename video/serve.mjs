// C.A.S. 영상 만들기용 작은 서버 (cas/ 를 보여 주고, make.html 이 만든 mp4 를 POST /save?name=… 로 받아 cas/ 에 저장)
//   node video/serve.mjs   → http://localhost:4810/video/make.html
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".png": "image/png", ".mp4": "video/mp4", ".vtt": "text/vtt; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json" };
createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  if (req.method === "POST" && u.pathname === "/save") {
    const name = u.searchParams.get("name") || "";
    if (!/^[a-z0-9-]+\.(mp4|png)$/.test(name)) { res.writeHead(400); return res.end("bad name"); }
    const parts = []; for await (const c of req) parts.push(c);
    await writeFile(join(ROOT, name), Buffer.concat(parts));
    res.writeHead(200); return res.end("ok " + Buffer.concat(parts).length);
  }
  const p = normalize(join(ROOT, decodeURIComponent(u.pathname))); if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try { const b = await readFile(p.endsWith("\\") || p.endsWith("/") ? join(p, "index.html") : p); res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream", "cache-control": "no-store" }); res.end(b); }
  catch { res.writeHead(404); res.end("없음"); }
}).listen(4810, () => console.log("http://localhost:4810/video/make.html"));
