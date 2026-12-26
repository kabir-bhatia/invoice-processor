// node render.cjs stills 0.5,1.2   |   node render.cjs full
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), http = require("http");
const [mode, list] = process.argv.slice(2); const dist = path.join(__dirname, "video/dist");
const srv = http.createServer((q, r) => { const f = path.join(dist, q.url === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const dir = path.join(__dirname, mode === "full" ? "frames" : "stills"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const jobs = mode === "full" ? [...Array(660).keys()].map((i) => [i / 30, String(i).padStart(4, "0")]) : list.split(",").map((t) => [+t, (+t).toFixed(2).padStart(5, "0")]);
  const b = await chromium.launch(); 
  await Promise.all([...Array(mode === "full" ? 4 : 2)].map(async () => {
    const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on("pageerror", (e) => console.log("ERR", e.message)); pg.on("console", (m) => m.type() === "error" && console.log("console", m.text()));
    await pg.goto(`http://localhost:${srv.address().port}/`); await pg.waitForFunction(() => window.ready);
    for (let j; (j = jobs.shift()); ) { await pg.evaluate((t) => window.seek(t), j[0]); await pg.screenshot({ path: path.join(dir, j[1] + ".png") }); }
  }));
  await b.close(); srv.close(); console.log("done", fs.readdirSync(dir).length);
});
