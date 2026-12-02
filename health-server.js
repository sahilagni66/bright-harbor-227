const http = require("http");
const { spawn } = require("child_process");

const port = Number(process.env.PORT) || 3000;
let app;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("OK");
});

server.listen(port, "0.0.0.0", () => {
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
