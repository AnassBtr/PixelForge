import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const files = {
  "/": ["index.html", "text/html"],
  "/app.js": ["app.js", "text/javascript"],
  "/style.css": ["style.css", "text/css"],
};
const port = Number(process.env.PORT || 8080);
createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const { pathname, searchParams } = new URL(req.url, "http://localhost");
  const end = (value, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(value));
  };
  try {
    if (Object.hasOwn(files, pathname) && req.method === "GET") {
      const [file, type] = files[pathname];
      res.setHeader("Content-Type", type + "; charset=utf-8");
      return res.end(readFileSync(new URL(file, import.meta.url)));
    }
    if (
      !["localhost:" + port, "127.0.0.1:" + port].includes(req.headers.host) ||
      (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
    )
      return end("Forbidden", 403);

    end("Missing route", 404);
  } catch {
    end("Request failed", 400);
  }
}).listen(port, "127.0.0.1", () => console.log("Open http://127.0.0.1:" + port));
