import multer from "multer";
import { AppError } from "../lib/errors.js";

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = "Something went wrong while processing the request.";
  let errors;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error instanceof multer.MulterError) {
    statusCode = 400;
    message = error.message;
  } else if (error?.name === "SyntaxError" && error?.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload.";
  } else if (error?.code === "P2002") {
    statusCode = 409;
    const target = Array.isArray(error.meta?.target) ? error.meta.target.join(", ") : "value";
    message = `A record with this ${target} already exists.`;
  } else if (error?.code === "P2025") {
    statusCode = 404;
    message = "The requested record was not found.";
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}
