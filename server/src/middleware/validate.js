import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";

function formatIssues(issues) {
  return issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

export function validate(schemas) {
  return (req, res, next) => {
    try {
      req.validated = {
        ...(req.validated || {}),
        ...(schemas.body ? { body: schemas.body.parse(req.body) } : {}),
        ...(schemas.query ? { query: schemas.query.parse(req.query) } : {}),
        ...(schemas.params ? { params: schemas.params.parse(req.params) } : {}),
      };

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(
          new AppError("Validation failed.", 400, {
            errors: formatIssues(error.issues),
          }),
        );
        return;
      }

      next(error);
    }
  };
}
