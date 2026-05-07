import "dotenv/config";
import { mkdir } from "node:fs/promises";
import { createApp } from "./app.js";
import { prisma } from "./db/prisma.js";
import { BOOK_COVERS_DIRECTORY, PORT } from "./lib/constants.js";

await mkdir(BOOK_COVERS_DIRECTORY, { recursive: true });

const app = createApp();
const server = app.listen(PORT, () => {
  console.log(`Library API listening on http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});
