import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { sendCreated, sendData } from "../lib/api.js";
import { comparePassword, createToken, hashPassword } from "../lib/auth.js";
import { AppError } from "../lib/errors.js";
import { serializeUser } from "../lib/serializers.js";
import { normalizeNullableText, requiredTrimmedString } from "../lib/validation.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const registerSchema = z.object({
  fullName: requiredTrimmedString(120),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  phoneNumber: z.string().max(30).optional(),
  password: z.string().min(8).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1),
});

router.post("/register", validate({ body: registerSchema }), async (req, res) => {
  const { body } = req.validated;

  const existingUser = await prisma.user.findUnique({
    where: { email: body.email },
  });

  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  const user = await prisma.user.create({
    data: {
      fullName: body.fullName,
      email: body.email,
      phoneNumber: normalizeNullableText(body.phoneNumber),
      passwordHash: await hashPassword(body.password),
    },
  });

  sendCreated(res, {
    token: createToken(user),
    user: serializeUser(user),
  });
});

router.post("/login", validate({ body: loginSchema }), async (req, res) => {
  const { body } = req.validated;

  const user = await prisma.user.findUnique({
    where: { email: body.email },
  });

  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const validPassword = await comparePassword(body.password, user.passwordHash);
  if (!validPassword) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (!user.active) {
    throw new AppError("Your account is inactive.", 403);
  }

  sendData(res, {
    token: createToken(user),
    user: serializeUser(user),
  });
});

router.get("/me", requireAuth, async (req, res) => {
  sendData(res, serializeUser(req.user));
});

export default router;
