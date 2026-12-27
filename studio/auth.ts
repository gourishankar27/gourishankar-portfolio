import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  unlinkSync,
} from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { child, hash } from "./paths";
const token = () => randomBytes(32).toString("hex");
export function owner(dir: string) {
  const p = child(dir, "owner.key");
  if (!existsSync(p)) writeFileSync(p, token(), { flag: "wx", mode: 0o600 });
  const key = readFileSync(p, "utf8").trim();
  if (!/^[a-f\d]{64}$/.test(key)) throw Error("Invalid owner key");
  return key;
}
export function guard(req: IncomingMessage, port: number) {
  const h = req.headers.host;
  if (
    !["localhost:" + port, "127.0.0.1:" + port].includes(h || "") ||
    !["127.0.0.1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress || "")
  )
    return false;
  if (req.method === "GET")
    return (
      !req.url?.startsWith("/api/") ||
      !req.headers["sec-fetch-site"] ||
      req.headers["sec-fetch-site"] === "same-origin"
    );
  return (
    req.method === "POST" &&
    req.headers.origin === "http://" + h &&
    req.headers["x-studio"] === "owner" &&
    req.headers["content-type"] === "application/json"
  );
}
export class Sessions {
  sessions = new Map<string, number>();
  failures: number[] = [];
  constructor(
    private key: string,
    private name = "gs_session",
    private dir?: string,
  ) {
    if (dir) mkdirSync(child(dir, "sessions"), { recursive: true });
  }
  login(value: string, res: ServerResponse) {
    const t = Date.now();
    this.failures = this.failures.filter((x) => x > t - 60000);
    if (this.failures.length >= 10)
      throw Error("Wait one minute before trying again");
    if (
      !/^[a-f\d]{64}$/.test(value) ||
      !timingSafeEqual(Buffer.from(value), Buffer.from(this.key))
    ) {
      this.failures.push(t);
      throw Error("Invalid owner key");
    }
    const id = token();
    this.sessions.set(id, t + 8 * 3600000);
    if (this.dir)
      writeFileSync(
        child(this.dir, "sessions", hash(id)),
        String(t + 8 * 3600000),
        { flag: "wx" },
      );
    res.setHeader(
      "Set-Cookie",
      this.name +
        "=" +
        id +
        "; HttpOnly; SameSite=Strict; Path=/api/; Max-Age=28800",
    );
  }
  valid(req: IncomingMessage, logout = false) {
    const id =
      req.headers.cookie
        ?.split(/; */)
        .find((x) => x.startsWith(this.name + "="))
        ?.split("=")[1] || "";
    const path = this.dir && id ? child(this.dir, "sessions", hash(id)) : null;
    const valid =
      (path
        ? existsSync(path)
          ? Number(readFileSync(path, "utf8"))
          : 0
        : this.sessions.get(id) || 0) > Date.now();
    if (path && (logout || !valid) && existsSync(path)) unlinkSync(path);
    if (logout || !valid) this.sessions.delete(id);
    return valid;
  }
}
