import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../utils/prisma';
import { EnrollmentStatus } from '@prisma/client';

export async function listInstructors(_req: Request, res: Response) {
  const instructors = await prisma.instructor.findMany({ include: { user: true } });
  res.json(instructors);
}

export async function createInstructor(req: Request, res: Response) {
  const { email, password, instructorCode, fullName, phone, status } = req.body;
  const hashed = await bcrypt.hash(password || 'password', 10);
  const user = await prisma.user.create({ data: { email, password: hashed, role: 'INSTRUCTOR', status: status || 'ACTIVE' } });
  const instructor = await prisma.instructor.create({ data: { instructorCode, userId: user.id, fullName, phone, status: status || 'ACTIVE' } });
  res.status(201).json({ ...instructor, user });
}

export async function updateInstructor(req: Request, res: Response) {
  const id = Number(req.params.id);
  const instructor = await prisma.instructor.update({ where: { id }, data: req.body });
  res.json(instructor);
}

export async function deleteInstructor(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.instructor.delete({ where: { id } });
  res.status(204).send();
}

export async function mySections(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const instructor = await prisma.instructor.findUnique({ where: { userId } });
  if (!instructor) return res.status(404).json({ message: 'Instructor not found' });
  const sections = await prisma.section.findMany({ where: { instructorId: instructor.id }, include: { course: true, semester: true } });
  res.json(sections);
}

export async function sectionRoster(req: Request, res: Response) {
  const id = Number(req.params.id);
  const enrollments = await prisma.enrollment.findMany({
    where: { sectionId: id, status: { in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.WAITLISTED] } },
    include: { student: true }
  });
  res.json(enrollments);
}

export async function submitGrades(req: Request, res: Response) {
  const sectionId = Number(req.params.id);
  const grades = req.body.grades as { enrollmentId: number; gradeValue: string; gradePoints: number }[];
  for (const g of grades) {
    await prisma.grade.upsert({
      where: { enrollmentId: g.enrollmentId },
      create: { enrollmentId: g.enrollmentId, gradeValue: g.gradeValue, gradePoints: g.gradePoints },
      update: { gradeValue: g.gradeValue, gradePoints: g.gradePoints }
    });
  }
  res.json({ message: 'Grades submitted' });
}

export async function finalizeGrades(req: Request, res: Response) {
  const sectionId = Number(req.params.id);
  await prisma.grade.updateMany({ where: { enrollment: { sectionId } }, data: { locked: true, submittedAt: new Date() } });
  res.json({ message: 'Grades locked' });
}
