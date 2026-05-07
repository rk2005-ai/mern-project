import cors from "cors";
import express from "express";
import { UPLOADS_DIRECTORY } from "./lib/constants.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found.js";
import routes from "./routes/index.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get("/health", (req, res) => {
    res.json({
      success: true,
      data: {
        status: "ok",
      },
    });
  });

  app.use("/uploads", express.static(UPLOADS_DIRECTORY));
  app.use("/api/v1", routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
