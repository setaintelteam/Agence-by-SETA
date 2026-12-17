import { createConsoleServer } from "./server.mjs";
import { InMemoryAtlasProjectRegistry } from "../atlas/project-registry.mjs";
import { FileAtlasProjectStore } from "../atlas/file-project-store.mjs";

if (process.env.NODE_ENV === "production") {
  process.stderr.write("Refusing to start the local development console in production mode.\n");
  process.exitCode = 1;
} else {
  const port = Number(process.env.PORT ?? 8787);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    process.stderr.write("PORT must be an integer from 1 to 65535.\n");
    process.exitCode = 1;
  } else {
    const storePath = process.env.ATLAS_PROJECT_STORE_PATH;
    const atlasProjects = new InMemoryAtlasProjectRegistry({
      ...(storePath ? { store: new FileAtlasProjectStore({ filePath: storePath }) } : {})
    });
    const { server } = createConsoleServer({ atlasProjects });
    server.listen(port, "127.0.0.1", () => {
      process.stdout.write("console.seta local development API listening at http://127.0.0.1:" + port + "\n");
      process.stdout.write("ATLAS storage: " + atlasProjects.storage + ".\n");
      process.stdout.write("This process is local-development only and not production-ready.\n");
    });
    const stop = () => server.close(() => process.exit(0));
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
  }
}
