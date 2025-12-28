import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function listSemesters(_req: Request, res: Response) {
  const semesters = await prisma.semester.findMany();
  res.json(semesters);
}

export async function createSemester(req: Request, res: Response) {
  const data = req.body;
  const semester = await prisma.semester.create({
    data: {
      name: data.name,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      enrollmentOpen: Boolean(data.enrollmentOpen),
      maxCredits: data.maxCredits || 18
    }
  });
  res.status(201).json(semester);
}

export async function updateSemester(req: Request, res: Response) {
  const id = Number(req.params.id);
  const data = req.body;
  const semester = await prisma.semester.update({
    where: { id },
    data: {
      name: data.name,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
      enrollmentOpen: data.enrollmentOpen,
      maxCredits: data.maxCredits
    }
  });
  res.json(semester);
}

export async function deleteSemester(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.semester.delete({ where: { id } });
  res.status(204).send();
}
