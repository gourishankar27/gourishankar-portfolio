/* eslint-disable @typescript-eslint/no-require-imports */
// Local harness only. Never part of the source allowlist.
const { createServer } = require("node:http");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { randomBytes } = require("node:crypto");
const port = Number(process.argv[2]),
  review = process.argv[3] === "review";
const next = require(resolve("node_modules/next"));
process.once("message", async ({ secret, id }) => {
  if (readFileSync("public/release-id.txt", "utf8") !== id)
    throw Error("Different release");
  const app = next({
    dev: false,
    dir: process.cwd(),
    hostname: "127.0.0.1",
    port,
  });
  await app.prepare();
  const handle = app.getRequestHandler();
  const ticket = randomBytes(32).toString("hex");
  const server = createServer(async (req, res) => {
    function reject() {
      res.writeHead(401, { "Cache-Control": "no-store" });
      res.end("Local protected rehearsal. Open through Studio.");
    }
    if (!["localhost:" + port, "127.0.0.1:" + port].includes(req.headers.host))
      return reject();
    if (
      req.url === "/__local_health" &&
      req.method === "POST" &&
      req.headers["x-control"] === secret
    ) {
      let body = "";
      for await (const part of req) body += part;
      res.end(process.pid + ":" + id);
      if (body === "stop") {
        server.close();
        setTimeout(() => process.exit(0), 80);
      }
      return;
    }
    if (
      review &&
      req.headers["x-control"] !== secret &&
      !String(req.headers.cookie)
        .split("; ")
        .includes("lab_" + port + "=" + ticket)
    )
      return reject();
    if (
      review &&
      req.url === "/__local_access" &&
      req.headers["x-control"] === secret
    ) {
      res.setHeader("Cache-Control", "no-store");
      return res.end(ticket);
    }
    delete req.headers["x-control"];
    delete req.headers.cookie;
    if (!["HEAD", "GET"].includes(req.method)) return reject();
    return handle(req, res);
  });
  server.listen(port, "127.0.0.1");
});
