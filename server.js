const http = require("http"), fs = require("fs"), path = require("path");
const handler = require("./chat.js");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml" };
const PUBLIC = ["/index.html", "/manifest.json", "/sw.js", "/icon.svg"];

http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/chat") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 5e6) req.destroy(); });
    req.on("end", () => {
      try { req.body = body ? JSON.parse(body) : {}; } catch (e) { req.body = {}; }
      res.status = c => { res.statusCode = c; return res; };
      res.json = o => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); return res; };
      handler(req, res);
    });
    return;
  }
  const p = url.pathname === "/" ? "/index.html" : url.pathname;
  if (!PUBLIC.includes(p)) { res.statusCode = 404; return res.end("404"); }
  fs.readFile(path.join(__dirname, p), (e, d) => {
    if (e) { res.statusCode = 404; return res.end("404"); }
    res.setHeader("content-type", types[path.extname(p)] || "application/octet-stream");
    res.end(d);
  });
}).listen(process.env.PORT || 3000, () => console.log("chatUZ ishga tushdi"));
