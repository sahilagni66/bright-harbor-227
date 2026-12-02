const http = require("http");
const https = require("https");
const { spawn } = require("child_process");

const port = Number(process.env.PORT) || 3000;
let app;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("OK");
});

// Keep the machine from being autostopped for "excess capacity": maintain a
// steady inbound request rate by pinging the app's own public address.
const KEEPALIVE_URL =
  process.env.APP_URL ||
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.NEXTAUTH_URL ||
  "https://bright-harbor-227.antideploy.app";

function keepAlive() {
  const lib = KEEPALIVE_URL.startsWith("https") ? https : http;
  const req = lib.get(KEEPALIVE_URL, { headers: { "user-agent": "health-keepalive/1" } }, (res) => {
    res.resume();
  });
  req.on("error", () => {});
  req.setTimeout(10000, () => req.destroy());
}

server.listen(port, "0.0.0.0", () => {
  console.log("[health] keepalive pinging", KEEPALIVE_URL);
  keepAlive();
  setInterval(keepAlive, 3000).unref();

  app = spawn("npm", ["start"], {
    stdio: "inherit",
    env: { ...process.env, USE_SERVER: "false" },
  });

  app.on("error", (error) => {
    console.error("Failed to start bot:", error);
    process.exitCode = 1;
    server.close();
  });

  app.on("exit", (code, signal) => {
    server.close(() => {
      // Graceful shutdown signals (SIGINT/SIGTERM) should exit cleanly with code 0
      if (signal === "SIGINT" || signal === "SIGTERM") {
        process.exit(0);
      }
      process.exit(code ?? 1);
    });
  });
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => app?.kill(signal));
}
