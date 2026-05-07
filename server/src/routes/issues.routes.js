import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { buildPageMeta, sendCreated, sendData } from "../lib/api.js";
import { AppError } from "../lib/errors.js";
import { calculateFine } from "../lib/fines.js";
import { buildPagination } from "../lib/pagination.js";
import { serializeIssue } from "../lib/serializers.js";
import { requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const issueIdSchema = z.object({
  issueId: z.coerce.number().int().positive(),
});

const createIssueSchema = z.object({
  userId: z.coerce.number().int().positive(),
  bookId: z.coerce.number().int().positive(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const listIssuesQuerySchema = z.object({
  activeOnly: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(["issueDate", "dueDate", "returnedAt", "createdAt"]).default("issueDate"),
  sortDirection: z.enum(["asc", "desc"]).default("desc"),
});

function issueInclude() {
  return {
    user: true,
    book: true,
  };
}

function parseDueDate(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

router.get("/", requireRole("ADMIN"), validate({ query: listIssuesQuerySchema }), async (req, res) => {
  const { query } = req.validated;
  const { page, size, sortBy, sortDirection, activeOnly } = query;
  const { skip, take } = buildPagination({ page, size });

  const where = activeOnly === "true" ? { returnedAt: null } : {};

  const [issues, totalItems] = await prisma.$transaction([
    prisma.issue.findMany({
      where,
      skip,
      take,
      include: issueInclude(),
      orderBy: {
        [sortBy]: sortDirection,
      },
    }),
    prisma.issue.count({ where }),
  ]);

  sendData(
    res,
    issues.map(serializeIssue),
    buildPageMeta({ page, size, totalItems }),
  );
});

router.get("/me", async (req, res) => {
  const issues = await prisma.issue.findMany({
    where: {
      userId: req.user.id,
    },
    include: issueInclude(),
    orderBy: {
      issueDate: "desc",
    },
  });

  sendData(res, issues.map(serializeIssue));
});

router.post("/", requireRole("ADMIN"), validate({ body: createIssueSchema }), async (req, res) => {
  const { body } = req.validated;
  const dueDate = parseDueDate(body.dueDate);

  const user = await prisma.user.findUnique({
    where: { id: body.userId },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  if (!user.active) {
    throw new AppError("Inactive users cannot receive new issues.", 400);
  }

  const book = await prisma.book.findUnique({
    where: { id: body.bookId },
  });

  if (!book) {
    throw new AppError("Book not found.", 404);
  }

  if (book.availableCopies <= 0) {
    throw new AppError("No copies are currently available for this book.", 409);
  }

  const duplicateActiveIssue = await prisma.issue.findFirst({
    where: {
      userId: user.id,
      bookId: book.id,
      returnedAt: null,
    },
  });

  if (duplicateActiveIssue) {
    throw new AppError("This user already has an active issue for the selected book.", 409);
  }

  const issue = await prisma.$transaction(async (transaction) => {
    const createdIssue = await transaction.issue.create({
      data: {
        userId: user.id,
        bookId: book.id,
        dueDate,
      },
      include: issueInclude(),
    });

    await transaction.book.update({
      where: { id: book.id },
      data: {
        availableCopies: {
          decrement: 1,
        },
      },
    });

    return createdIssue;
  });

  sendCreated(res, serializeIssue(issue));
});

router.post(
  "/:issueId/return",
  requireRole("ADMIN"),
  validate({ params: issueIdSchema }),
  async (req, res) => {
    const { params } = req.validated;

    const existingIssue = await prisma.issue.findUnique({
      where: { id: params.issueId },
      include: issueInclude(),
    });

    if (!existingIssue) {
      throw new AppError("Issue record not found.", 404);
    }

    if (existingIssue.returnedAt) {
      throw new AppError("This issue has already been returned.", 409);
    }

    const returnedAt = new Date();
    const fineAmount = calculateFine(existingIssue.dueDate, returnedAt);

    const updatedIssue = await prisma.$transaction(async (transaction) => {
      const result = await transaction.issue.update({
        where: { id: existingIssue.id },
        data: {
          returnedAt,
          fineAmount,
        },
        include: issueInclude(),
      });

      await transaction.book.update({
        where: { id: existingIssue.bookId },
        data: {
          availableCopies: {
            increment: 1,
          },
        },
      });

      return result;
    });

    sendData(res, serializeIssue(updatedIssue));
  },
);

export default router;
