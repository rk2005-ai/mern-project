import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { sendData } from "../lib/api.js";

const router = Router();

function startOfTodayUtc() {
  const value = new Date();
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

router.get("/summary", async (req, res) => {
  const today = startOfTodayUtc();

  const [bookAggregate, issuedBooks, overdueBooks, activeUsers] = await Promise.all([
    prisma.book.aggregate({
      _sum: {
        totalCopies: true,
      },
    }),
    prisma.issue.count({
      where: {
        returnedAt: null,
      },
    }),
    prisma.issue.count({
      where: {
        returnedAt: null,
        dueDate: {
          lt: today,
        },
      },
    }),
    prisma.user.count({
      where: {
        active: true,
      },
    }),
  ]);

  sendData(res, {
    totalBooks: bookAggregate._sum.totalCopies || 0,
    issuedBooks,
    overdueBooks,
    activeUsers,
  });
});

export default router;
