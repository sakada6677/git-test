import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../utils/prisma';
import { createUserSchema } from '../validators/auth';

export async function listUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({ select: { id: true, email: true, role: true, status: true, createdAt: true } });
  res.json(users);
}

export async function createUser(req: Request, res: Response) {
  const parse = createUserSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ message: parse.error.message });
  const data = parse.data;
  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({ data: { email: data.email, password: hashed, role: data.role, status: data.status || 'ACTIVE' } });
  res.status(201).json({ id: user.id, email: user.email, role: user.role });
}

export async function updateUser(req: Request, res: Response) {
  const id = Number(req.params.id);
  const body: any = req.body;
  const payload: any = {};
  if (body.password) payload.password = await bcrypt.hash(body.password, 10);
  if (body.role) payload.role = body.role;
  if (body.status) payload.status = body.status;
  const user = await prisma.user.update({ where: { id }, data: payload });
  res.json({ id: user.id, email: user.email, role: user.role });
}

export async function deleteUser(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.user.delete({ where: { id } });
  res.status(204).send();
}
