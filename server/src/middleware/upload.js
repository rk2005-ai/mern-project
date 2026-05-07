import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { BOOK_COVERS_DIRECTORY } from "../lib/constants.js";
import { AppError } from "../lib/errors.js";

const allowedMimeTypes = new Set(["image/png", "image/jpeg", "image/webp"]);

const storage = multer.diskStorage({
  destination(req, file, callback) {
    mkdir(BOOK_COVERS_DIRECTORY, { recursive: true })
      .then(() => callback(null, BOOK_COVERS_DIRECTORY))
      .catch((error) => callback(error));
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase() || ".bin";
    callback(null, `${Date.now()}-${randomUUID()}${extension}`);
  },
});

function fileFilter(req, file, callback) {
  if (!allowedMimeTypes.has(file.mimetype)) {
    callback(new AppError("Only PNG, JPEG, and WEBP images are allowed.", 400));
    return;
  }

  callback(null, true);
}

export const uploadBookCover = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});
