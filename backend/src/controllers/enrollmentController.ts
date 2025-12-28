import { Request, Response } from 'express';
import { enrollStudent } from '../services/enrollmentService';
import { prisma } from '../utils/prisma';
import { EnrollmentStatus } from '@prisma/client';

export async function enroll(req: Request, res: Response) {
  const studentId = Number((req as any).user.id);
  const sectionId = Number(req.body.sectionId);
  const result = await enrollStudent(studentId, sectionId);
  if (result.status === 'REJECTED') return res.status(400).json({ message: result.reason });
  res.json(result);
}

export async function dropEnrollment(req: Request, res: Response) {
  const enrollmentId = Number(req.params.id);
  const enrollment = await prisma.enrollment.update({ where: { id: enrollmentId }, data: { status: EnrollmentStatus.DROPPED, droppedAt: new Date() } });
  res.json(enrollment);
}

export async function overrideEnrollment(req: Request, res: Response) {
  const { studentId, sectionId, status } = req.body;
  const enrollment = await prisma.enrollment.upsert({
    where: { studentId_sectionId: { studentId, sectionId } },
    update: { status },
    create: { studentId, sectionId, status }
  });
  res.json(enrollment);
}

export async function mySchedule(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: student.id },
    include: { section: { include: { course: true, semester: true, schedules: true } } }
  });
  res.json(enrollments);
}

export async function myTranscript(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  const enrollments = await prisma.enrollment.findMany({ where: { studentId: student.id }, include: { section: { include: { course: true, semester: true } }, grade: true } });
  res.json(enrollments);
}
