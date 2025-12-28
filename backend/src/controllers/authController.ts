import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import bcrypt from 'bcryptjs';
import { loginSchema } from '../validators/auth';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens';
import { env } from '../config/env';

export async function login(req: Request, res: Response) {
  const parse = loginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: parse.error.message });
  const { email, password } = parse.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role });
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id } });
  res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role } });
}

export async function refresh(req: Request, res: Response) {
  const token = req.body.refreshToken;
  if (!token) return res.status(400).json({ message: 'Missing token' });
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.revoked) return res.status(401).json({ message: 'Invalid refresh token' });
  try {
    const payload = verifyRefreshToken(token) as any;
    const accessToken = signAccessToken({ id: payload.id, role: payload.role });
    res.json({ accessToken });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
}

export async function logout(req: Request, res: Response) {
  const token = req.body.refreshToken;
  if (token) {
    await prisma.refreshToken.updateMany({ where: { token }, data: { revoked: true } });
  }
  res.json({ message: 'Logged out' });
}
