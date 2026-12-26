"use strict";
// hello-api: the lab sample server. Deliberately simple so the labs can
// break every part of it on purpose (probes, resources, config, memory).
const http = require("node:http");
const fs = require("node:fs");

const PORT = Number(process.env.PORT || 3000);
const LOG_LEVEL = process.env.LOG_LEVEL || "info";
const READY = process.env.SIMULATE_NOT_READY === "1" ? false : true;
const HEALTHY = process.env.SIMULATE_UNHEALTHY === "1" ? false : true;
let corrCounter = 0;

function log(level, msg, extra) {
  const levels = { debug: 10, info: 20, warn: 30, error: 40 };
  if ((levels[level] || 20) < (levels[LOG_LEVEL] || 20)) return;
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, msg, ...extra }));
}

function settingsYaml() {
  try {
    return fs.readFileSync("/etc/app/settings.yaml", "utf8");
  } catch {
    return "# no settings file mounted\n";
  }
}

let held = [];
const server = http.createServer((req, res) => {
  const corr = `corr-${++corrCounter}`;
  log("info", "request", { corr, path: req.url });
  if (req.url === "/healthz") {
    res.writeHead(HEALTHY ? 200 : 500).end(HEALTHY ? "ok\n" : "unhealthy\n");
    return;
  }
  if (req.url === "/readyz") {
    res.writeHead(READY ? 200 : 500).end(READY ? "ready\n" : "not-ready\n");
    return;
  }
  if (req.url === "/metrics") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end(
      [
        "# TYPE http_requests_total counter",
        ...Object.entries(counts).map(([k, v]) => `http_requests_total{route="${k}"} ${v}`),
        "# TYPE app_memory_held_bytes gauge",
        `app_memory_held_bytes ${held.length * 1024 * 1024}`,
      ].join("\n") + "\n",
    );
    return;
  }
  if (req.url === "/settings") {
    res.writeHead(200, { "content-type": "text/plain" }).end(settingsYaml());
    return;
  }
  if (req.url === "/allocate" && req.method === "POST") {
    held.push(new Array(1024 * 1024).fill(1)); // hold 1 MiB per call
    res.writeHead(200).end(`held ${held.length} MiB\n`);
    return;
  }
  if (req.url === "/release" && req.method === "POST") {
    held = [];
    res.writeHead(200).end("released\n");
    return;
  }
  if (req.url === "/crash") {
    log("error", "simulated crash", { corr });
    process.exit(1);
  }
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ app: "hello-api", version: process.env.APP_VERSION || "dev", corr }));
});

const counts = { "/": 0, "/healthz": 0, "/readyz": 0, "/metrics": 0, "/allocate": 0 };
server.on("request", (req) => { counts[req.url] = (counts[req.url] || 0) + 1; });

process.on("SIGTERM", () => {
  log("info", "SIGTERM received; draining");
  setTimeout(() => {
    log("info", "shutdown complete");
    process.exit(0);
  }, 500);
});

server.listen(PORT, () => log("info", `hello-api listening on ${PORT}`));
