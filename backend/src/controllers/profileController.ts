import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function me(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { students: true, instructors: true } });
  res.json(user);
}
