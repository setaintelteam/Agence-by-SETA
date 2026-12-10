import { createConsoleServer } from "./server.mjs";

if (process.env.NODE_ENV === "production") {
  process.stderr.write("Refusing to start the local development console in production mode.\n");
  process.exitCode = 1;
} else {
  const port = Number(process.env.PORT ?? 8787);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    process.stderr.write("PORT must be an integer from 1 to 65535.\n");
    process.exitCode = 1;
  } else {
    const { server } = createConsoleServer();
    server.listen(port, "127.0.0.1", () => {
      process.stdout.write("console.seta local development API listening at http://127.0.0.1:" + port + "\n");
      process.stdout.write("This process is ephemeral, test-only, and not production-ready.\n");
    });
    const stop = () => server.close(() => process.exit(0));
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
  }
}
