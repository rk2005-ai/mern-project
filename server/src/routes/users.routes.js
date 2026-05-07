import { Router } from "express";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { buildPageMeta, sendData } from "../lib/api.js";
import { AppError } from "../lib/errors.js";
import { buildPagination } from "../lib/pagination.js";
import { serializeIssue, serializeUser } from "../lib/serializers.js";
import {
  normalizeNullableText,
  optionalTrimmedString,
  requiredTrimmedString,
} from "../lib/validation.js";
import { requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const userIdSchema = z.object({
  userId: z.coerce.number().int().positive(),
});

const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(["createdAt", "fullName", "email", "role"]).default("createdAt"),
  sortDirection: z.enum(["asc", "desc"]).default("desc"),
  search: optionalTrimmedString(120),
});

const updateUserSchema = z
  .object({
    fullName: requiredTrimmedString(120).optional(),
    phoneNumber: z.string().max(30).optional(),
    role: z.enum(["ADMIN", "USER"]).optional(),
    active: z.boolean().optional(),
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: "At least one field must be provided.",
  });

function issueInclude() {
  return {
    user: true,
    book: true,
  };
}

async function ensureAnotherActiveAdminExists(excludedUserId) {
  const otherAdmins = await prisma.user.count({
    where: {
      id: {
        not: excludedUserId,
      },
      role: Role.ADMIN,
      active: true,
    },
  });

  if (otherAdmins === 0) {
    throw new AppError("At least one active admin account must remain in the system.", 409);
  }
}

router.get("/", requireRole("ADMIN"), validate({ query: listUsersQuerySchema }), async (req, res) => {
  const { query } = req.validated;
  const { page, size, sortBy, sortDirection, search } = query;
  const { skip, take } = buildPagination({ page, size });

  const where = search
    ? {
        OR: [
          { fullName: { contains: search } },
          { email: { contains: search } },
        ],
      }
    : {};

  const [users, totalItems] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: {
        [sortBy]: sortDirection,
      },
    }),
    prisma.user.count({ where }),
  ]);

  sendData(
    res,
    users.map(serializeUser),
    buildPageMeta({ page, size, totalItems }),
  );
});

router.get("/:userId/history", validate({ params: userIdSchema }), async (req, res) => {
  const { params } = req.validated;
  const isAdmin = req.user.role === Role.ADMIN;
  const isSelf = req.user.id === params.userId;

  if (!isAdmin && !isSelf) {
    throw new AppError("You do not have access to this borrowing history.", 403);
  }

  const user = await prisma.user.findUnique({
    where: { id: params.userId },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  const history = await prisma.issue.findMany({
    where: {
      userId: user.id,
    },
    include: issueInclude(),
    orderBy: {
      issueDate: "desc",
    },
  });

  sendData(res, history.map(serializeIssue));
});

router.patch(
  "/:userId",
  requireRole("ADMIN"),
  validate({ params: userIdSchema, body: updateUserSchema }),
  async (req, res) => {
    const { body, params } = req.validated;

    const targetUser = await prisma.user.findUnique({
      where: { id: params.userId },
    });

    if (!targetUser) {
      throw new AppError("User not found.", 404);
    }

    const nextRole = body.role ?? targetUser.role;
    const nextActive = body.active ?? targetUser.active;

    if (
      req.user.id === targetUser.id &&
      ((body.role && body.role !== targetUser.role) || body.active === false)
    ) {
      throw new AppError("You cannot change your own admin access or deactivate your own account.", 409);
    }

    if (targetUser.role === Role.ADMIN && (!nextActive || nextRole !== Role.ADMIN)) {
      await ensureAnotherActiveAdminExists(targetUser.id);
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUser.id },
      data: {
        ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
        ...(body.phoneNumber !== undefined
          ? { phoneNumber: normalizeNullableText(body.phoneNumber) }
          : {}),
        ...(body.role !== undefined ? { role: body.role } : {}),
        ...(body.active !== undefined ? { active: body.active } : {}),
      },
    });

    sendData(res, serializeUser(updatedUser));
  },
);

export default router;
