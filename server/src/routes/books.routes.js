import { unlink } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { buildPageMeta, sendCreated, sendData } from "../lib/api.js";
import { UPLOADS_DIRECTORY } from "../lib/constants.js";
import { AppError } from "../lib/errors.js";
import { buildPagination } from "../lib/pagination.js";
import { serializeBook } from "../lib/serializers.js";
import {
  normalizeNullableText,
  optionalTrimmedString,
  requiredTrimmedString,
} from "../lib/validation.js";
import { requireRole } from "../middleware/auth.js";
import { uploadBookCover } from "../middleware/upload.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const bookIdSchema = z.object({
  bookId: z.coerce.number().int().positive(),
});

const listBooksQuerySchema = z.object({
  title: optionalTrimmedString(160),
  author: optionalTrimmedString(160),
  category: optionalTrimmedString(120),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(["createdAt", "title", "author", "category"]).default("createdAt"),
  sortDirection: z.enum(["asc", "desc"]).default("desc"),
});

const createBookSchema = z.object({
  title: requiredTrimmedString(160),
  author: requiredTrimmedString(160),
  category: requiredTrimmedString(120),
  isbn: requiredTrimmedString(40),
  description: z.string().max(1000).optional(),
  totalCopies: z.coerce.number().int().min(1).max(1000),
});

const updateBookSchema = z
  .object({
    title: requiredTrimmedString(160).optional(),
    author: requiredTrimmedString(160).optional(),
    category: requiredTrimmedString(120).optional(),
    isbn: requiredTrimmedString(40).optional(),
    description: z.string().max(1000).optional(),
    totalCopies: z.coerce.number().int().min(1).max(1000).optional(),
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: "At least one field must be provided.",
  });

function publicUploadPathToAbsolutePath(publicPath) {
  return path.join(UPLOADS_DIRECTORY, publicPath.replace(/^\/uploads[\\/]/, ""));
}

router.get("/", validate({ query: listBooksQuerySchema }), async (req, res) => {
  const { query } = req.validated;
  const { page, size, sortBy, sortDirection, title, author, category } = query;
  const { skip, take } = buildPagination({ page, size });

  const where = {
    ...(title ? { title: { contains: title } } : {}),
    ...(author ? { author: { contains: author } } : {}),
    ...(category ? { category: { contains: category } } : {}),
  };

  const [books, totalItems] = await prisma.$transaction([
    prisma.book.findMany({
      where,
      skip,
      take,
      orderBy: {
        [sortBy]: sortDirection,
      },
    }),
    prisma.book.count({ where }),
  ]);

  sendData(
    res,
    books.map(serializeBook),
    buildPageMeta({ page, size, totalItems }),
  );
});

router.get("/:bookId", validate({ params: bookIdSchema }), async (req, res) => {
  const { params } = req.validated;

  const book = await prisma.book.findUnique({
    where: { id: params.bookId },
  });

  if (!book) {
    throw new AppError("Book not found.", 404);
  }

  sendData(res, serializeBook(book));
});

router.post(
  "/",
  requireRole("ADMIN"),
  validate({ body: createBookSchema }),
  async (req, res) => {
    const { body } = req.validated;

    const book = await prisma.book.create({
      data: {
        title: body.title,
        author: body.author,
        category: body.category,
        isbn: body.isbn,
        description: normalizeNullableText(body.description),
        totalCopies: body.totalCopies,
        availableCopies: body.totalCopies,
      },
    });

    sendCreated(res, serializeBook(book));
  },
);

router.patch(
  "/:bookId",
  requireRole("ADMIN"),
  validate({ params: bookIdSchema, body: updateBookSchema }),
  async (req, res) => {
    const { body, params } = req.validated;

    const existingBook = await prisma.book.findUnique({
      where: { id: params.bookId },
    });

    if (!existingBook) {
      throw new AppError("Book not found.", 404);
    }

    const issuedCopies = existingBook.totalCopies - existingBook.availableCopies;
    const nextTotalCopies = body.totalCopies ?? existingBook.totalCopies;

    if (nextTotalCopies < issuedCopies) {
      throw new AppError(
        `Total copies cannot be lower than the ${issuedCopies} currently issued copies.`,
        400,
      );
    }

    const updatedBook = await prisma.book.update({
      where: { id: existingBook.id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.author !== undefined ? { author: body.author } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.isbn !== undefined ? { isbn: body.isbn } : {}),
        ...(body.description !== undefined
          ? { description: normalizeNullableText(body.description) }
          : {}),
        ...(body.totalCopies !== undefined
          ? {
              totalCopies: nextTotalCopies,
              availableCopies: nextTotalCopies - issuedCopies,
            }
          : {}),
      },
    });

    sendData(res, serializeBook(updatedBook));
  },
);

router.delete(
  "/:bookId",
  requireRole("ADMIN"),
  validate({ params: bookIdSchema }),
  async (req, res) => {
    const { params } = req.validated;

    const existingBook = await prisma.book.findUnique({
      where: { id: params.bookId },
      include: {
        _count: {
          select: {
            issues: true,
          },
        },
      },
    });

    if (!existingBook) {
      throw new AppError("Book not found.", 404);
    }

    if (existingBook._count.issues > 0) {
      throw new AppError("Books with borrowing history cannot be deleted.", 409);
    }

    await prisma.book.delete({
      where: { id: existingBook.id },
    });

    sendData(res, { id: existingBook.id });
  },
);

router.post(
  "/:bookId/cover",
  requireRole("ADMIN"),
  validate({ params: bookIdSchema }),
  uploadBookCover.single("file"),
  async (req, res) => {
    const { params } = req.validated;

    const book = await prisma.book.findUnique({
      where: { id: params.bookId },
    });

    if (!book) {
      throw new AppError("Book not found.", 404);
    }

    if (!req.file) {
      throw new AppError("A cover image file is required.", 400);
    }

    const coverImagePath = `/uploads/books/${req.file.filename}`;
    const updatedBook = await prisma.book.update({
      where: { id: book.id },
      data: {
        coverImagePath,
      },
    });

    if (book.coverImagePath) {
      await unlink(publicUploadPathToAbsolutePath(book.coverImagePath)).catch(() => {});
    }

    sendData(res, serializeBook(updatedBook));
  },
);

export default router;
