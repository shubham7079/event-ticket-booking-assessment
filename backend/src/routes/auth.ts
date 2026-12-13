import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { prisma } from '../prisma.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function createAccessToken(user: { id: string; role: 'USER' | 'ADMIN' }) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new HttpError(500, 'JWT_SECRET is not configured');
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: '12h' });
}

router.post('/register', asyncHandler(async (request, response) => {
  const input = registrationSchema.parse(request.body);
  const { password, ...profile } = input;

  let user;
  try {
    user = await prisma.user.create({
      data: {
        ...profile,
        email: input.email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 12)
      },
      select: { id: true, name: true, email: true, role: true }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'An account with this email already exists');
    }
    throw error;
  }

  response.status(201).json({ user, token: createAccessToken(user) });
}));

router.post('/login', asyncHandler(async (request, response) => {
  const input = loginSchema.parse(request.body);
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() }
  });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const publicUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  response.json({ user: publicUser, token: createAccessToken(publicUser) });
}));

export default router;
