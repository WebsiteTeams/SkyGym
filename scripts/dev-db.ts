/**
 * Local development MongoDB (no install needed).
 * Starts a persistent mongod on 127.0.0.1:27017 storing data in ./.devdb.
 * Production should use a real MongoDB (e.g. Atlas) via MONGODB_URI.
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import path from "node:path";

async function main() {
  const server = await MongoMemoryServer.create({
    instance: { port: 27017, ip: "127.0.0.1", dbPath: path.resolve(".devdb"), storageEngine: "wiredTiger" },
  });
  console.log(`Dev MongoDB running at ${server.getUri()}  (Ctrl+C to stop)`);
  const stop = async () => { await server.stop({ doCleanup: false }); process.exit(0); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
main().catch((e) => { console.error(e); process.exit(1); });
