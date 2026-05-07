import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SERVER_ROOT = path.resolve(__dirname, "..", "..");
export const UPLOADS_DIRECTORY = path.join(SERVER_ROOT, "uploads");
export const BOOK_COVERS_DIRECTORY = path.join(UPLOADS_DIRECTORY, "books");

export const PORT = Number(process.env.PORT || 8080);
export const JWT_SECRET = process.env.JWT_SECRET || "development-library-secret";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
export const FINE_PER_DAY = Number(process.env.FINE_PER_DAY || 10);
