// 타임라인(JSON)을 받아 프레임을 그리고 무음 영상으로 만든다.  node render.mjs timeline.json out.mp4 [--shots dir]
import { createRequire } from "module"; import http from "http"; import fs from "fs"; import path from "path"; import { spawn, execFileSync } from "child_process"; import { fileURLToPath } from "url";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require(execFileSync("npm", ["root", "-g"]).toString().trim() + "/playwright"); }
const ROOT = path.dirname(fileURLToPath(import.meta.url)), [tlf, outf, mode, dir] = process.argv.slice(2), tl = JSON.parse(fs.readFileSync(tlf)), FPS = 24, N = +(process.env.WORKERS || 4);
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".otf": "font/otf" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, "127.0.0.1", r)); const url = `http://127.0.0.1:${srv.address().port}/engine/index.html`;
const open = async () => { const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on("pageerror", e => { console.error("화면 오류:", e.message); process.exitCode = 1; }); await p.goto(url); await p.waitForFunction("window.ready"); await p.evaluate(t => window.load(t), tl); return [b, p, await p.context().newCDPSession(p)]; };
if (mode === "--shots") { // 점검용: 장면마다 2장
  fs.mkdirSync(dir, { recursive: true }); const [b, p] = await open();
  for (const s of tl.scenes) for (const [k, q] of [["a", .45], ["b", .93]]) { await p.evaluate(t => window.draw(t), s.start + s.dur * q); await p.screenshot({ path: `${dir}/${String(s.i).padStart(2, "0")}${k}.jpg`, type: "jpeg", quality: 70 }); }
  await b.close();
} else if (mode === "--thumb") {
  const [b, p] = await open(); await p.evaluate(t => window.draw(t), .9); await p.screenshot({ path: outf, type: "jpeg", quality: 88, clip: { x: 0, y: 0, width: 1920, height: 1080 } }); await b.close();
} else {
  const tot = Math.round(tl.dur * FPS), per = Math.ceil(tot / N);
  const parts = await Promise.all(Array.from({ length: N }, async (_, w) => {
    const a = w * per, z = Math.min(tot, a + per); if (a >= z) return null; const [b, p, c] = await open(), f = `${outf}.${w}.mp4`;
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-threads", "1", f], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = a; i < z; i++) { await p.evaluate(t => window.draw(t), i / FPS); const { data } = await c.send("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true }); if (!ff.stdin.write(Buffer.from(data, "base64"))) await new Promise(r => ff.stdin.once("drain", r)); }
    ff.stdin.end(); const code = await new Promise(r => ff.on("close", r)); await b.close(); if (code) throw new Error("ffmpeg 실패"); return f;
  }));
  const L = parts.filter(Boolean); fs.writeFileSync(outf + ".txt", L.map(f => `file '${path.resolve(f)}'`).join("\n")); execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", outf + ".txt", "-c", "copy", outf]); for (const f of [...L, outf + ".txt"]) fs.rmSync(f);
}
srv.close();
