import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../utils/prisma';

export async function listStudents(_req: Request, res: Response) {
  const students = await prisma.student.findMany({ include: { user: true } });
  res.json(students);
}

export async function createStudent(req: Request, res: Response) {
  const { email, password, role = 'STUDENT', studentCode, fullName, gender, dob, phone, address, program, yearLevel } = req.body;
  const hashed = await bcrypt.hash(password || 'password', 10);
  const user = await prisma.user.create({ data: { email, password: hashed, role } });
  const student = await prisma.student.create({
    data: { studentCode, userId: user.id, fullName, gender, dob: dob ? new Date(dob) : undefined, phone, address, program, yearLevel }
  });
  res.status(201).json({ ...student, user });
}

export async function updateStudent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const data = req.body;
  const student = await prisma.student.update({ where: { id }, data });
  res.json(student);
}

export async function deleteStudent(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.student.delete({ where: { id } });
  res.status(204).send();
}

export async function getTranscript(req: Request, res: Response) {
  const studentId = Number(req.params.id);
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: { section: { include: { course: true, semester: true } }, grade: true }
  });
  const bySemester: Record<string, any[]> = {};
  enrollments.forEach(e => {
    const key = e.section.semester.name;
    bySemester[key] = bySemester[key] || [];
    bySemester[key].push(e);
  });
  const gpa = calculateGpa(enrollments);
  res.json({ semesters: bySemester, gpa });
}

function calculateGpa(enrollments: any[]) {
  let totalPoints = 0;
  let totalCredits = 0;
  enrollments.forEach(e => {
    if (e.grade?.gradePoints && e.section.course?.credits) {
      totalCredits += e.section.course.credits;
      totalPoints += e.grade.gradePoints * e.section.course.credits;
    }
  });
  return totalCredits === 0 ? 0 : Number((totalPoints / totalCredits).toFixed(2));
}
