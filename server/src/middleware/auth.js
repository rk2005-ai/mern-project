import { prisma } from "../db/prisma.js";
import { verifyToken } from "../lib/auth.js";
import { AppError } from "../lib/errors.js";

export async function requireAuth(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      throw new AppError("Authentication required.", 401);
    }

    const token = authorization.slice(7);
    const payload = verifyToken(token);
    const userId = Number(payload.sub);

    if (!Number.isInteger(userId)) {
      throw new AppError("Invalid or expired token.", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("Authentication required.", 401);
    }

    if (!user.active) {
      throw new AppError("Your account is inactive.", 403);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      next(new AppError("Invalid or expired token.", 401));
      return;
    }

    next(error);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      next(new AppError("Authentication required.", 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError("You do not have access to this resource.", 403));
      return;
    }

    next();
  };
}
