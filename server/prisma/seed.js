import "dotenv/config";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../src/db/prisma.js";

const finePerDay = Number(process.env.FINE_PER_DAY || 10);

function daysAgo(days) {
  const value = new Date();
  value.setUTCDate(value.getUTCDate() - days);
  return value;
}

function daysFromNow(days) {
  const value = new Date();
  value.setUTCDate(value.getUTCDate() + days);
  return value;
}

async function main() {
  await prisma.issue.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();

  const adminPasswordHash = await bcrypt.hash("admin12345", 10);
  const memberPasswordHash = await bcrypt.hash("member12345", 10);

  const admin = await prisma.user.create({
    data: {
      fullName: "System Administrator",
      email: "admin@library.com",
      phoneNumber: "9999999999",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      active: true,
    },
  });

  const anika = await prisma.user.create({
    data: {
      fullName: "Anika Sharma",
      email: "anika@library.com",
      phoneNumber: "9876543210",
      passwordHash: memberPasswordHash,
      role: Role.USER,
      active: true,
    },
  });

  const rohan = await prisma.user.create({
    data: {
      fullName: "Rohan Mehta",
      email: "rohan@library.com",
      phoneNumber: "9811122233",
      passwordHash: memberPasswordHash,
      role: Role.USER,
      active: true,
    },
  });

  await prisma.user.create({
    data: {
      fullName: "Priya Nair",
      email: "priya@library.com",
      phoneNumber: "9898989898",
      passwordHash: memberPasswordHash,
      role: Role.USER,
      active: false,
    },
  });

  const cleanCode = await prisma.book.create({
    data: {
      title: "Clean Code",
      author: "Robert C. Martin",
      category: "Software Engineering",
      isbn: "9780132350884",
      description: "A handbook of agile software craftsmanship.",
      totalCopies: 5,
      availableCopies: 4,
    },
  });

  const pragmaticProgrammer = await prisma.book.create({
    data: {
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt",
      category: "Programming",
      isbn: "9780135957059",
      description: "Timeless advice for better software teams and developers.",
      totalCopies: 4,
      availableCopies: 3,
    },
  });

  const atomicHabits = await prisma.book.create({
    data: {
      title: "Atomic Habits",
      author: "James Clear",
      category: "Self Improvement",
      isbn: "9780735211292",
      description: "Practical strategies for building better habits.",
      totalCopies: 6,
      availableCopies: 6,
    },
  });

  await prisma.book.create({
    data: {
      title: "Deep Work",
      author: "Cal Newport",
      category: "Productivity",
      isbn: "9781455586691",
      description: "Focused success in a distracted world.",
      totalCopies: 3,
      availableCopies: 3,
    },
  });

  await prisma.issue.create({
    data: {
      userId: anika.id,
      bookId: cleanCode.id,
      issueDate: daysAgo(16),
      dueDate: daysAgo(2),
    },
  });

  await prisma.issue.create({
    data: {
      userId: rohan.id,
      bookId: pragmaticProgrammer.id,
      issueDate: daysAgo(3),
      dueDate: daysFromNow(11),
    },
  });

  await prisma.issue.create({
    data: {
      userId: anika.id,
      bookId: atomicHabits.id,
      issueDate: daysAgo(25),
      dueDate: daysAgo(10),
      returnedAt: daysAgo(6),
      fineAmount: 4 * finePerDay,
    },
  });

  await prisma.issue.create({
    data: {
      userId: rohan.id,
      bookId: cleanCode.id,
      issueDate: daysAgo(35),
      dueDate: daysAgo(21),
      returnedAt: daysAgo(23),
      fineAmount: 0,
    },
  });

  console.log("Seeded demo data:");
  console.log(`- Admin login: ${admin.email} / admin12345`);
  console.log("- Members: anika@library.com / member12345, rohan@library.com / member12345");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
