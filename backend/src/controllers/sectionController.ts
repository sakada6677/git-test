import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { EnrollmentStatus } from '@prisma/client';

export async function listSections(req: Request, res: Response) {
  const { semester } = req.query;
  const sections = await prisma.section.findMany({
    where: { semesterId: semester ? Number(semester) : undefined },
    include: { course: true, semester: true, instructor: true, schedules: true }
  });
  res.json(sections);
}

export async function createSection(req: Request, res: Response) {
  const data = req.body;
  const section = await prisma.section.create({
    data: {
      sectionCode: data.sectionCode,
      courseId: data.courseId,
      semesterId: data.semesterId,
      instructorId: data.instructorId,
      capacity: data.capacity || 30,
      room: data.room,
      status: data.status || 'OPEN'
    }
  });
  if (data.schedules) {
    for (const sched of data.schedules) {
      await prisma.sectionSchedule.create({ data: { sectionId: section.id, dayOfWeek: sched.dayOfWeek, startTime: sched.startTime, endTime: sched.endTime } });
    }
  }
  const full = await prisma.section.findUnique({ where: { id: section.id }, include: { schedules: true } });
  res.status(201).json(full);
}

export async function updateSection(req: Request, res: Response) {
  const id = Number(req.params.id);
  const data = req.body;
  await prisma.section.update({ where: { id }, data: { sectionCode: data.sectionCode, courseId: data.courseId, semesterId: data.semesterId, instructorId: data.instructorId, capacity: data.capacity, room: data.room, status: data.status } });
  if (data.schedules) {
    await prisma.sectionSchedule.deleteMany({ where: { sectionId: id } });
    for (const sched of data.schedules) {
      await prisma.sectionSchedule.create({ data: { sectionId: id, dayOfWeek: sched.dayOfWeek, startTime: sched.startTime, endTime: sched.endTime } });
    }
  }
  const full = await prisma.section.findUnique({ where: { id }, include: { schedules: true } });
  res.json(full);
}

export async function deleteSection(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.section.delete({ where: { id } });
  res.status(204).send();
}

export async function roster(req: Request, res: Response) {
  const id = Number(req.params.id);
  const roster = await prisma.enrollment.findMany({ where: { sectionId: id }, include: { student: true } });
  res.json(roster);
}

export async function enrollmentReport(req: Request, res: Response) {
  const { semesterId } = req.query;
  const sections = await prisma.section.findMany({
    where: { semesterId: semesterId ? Number(semesterId) : undefined },
    include: { course: true, enrollments: true }
  });
  const report = sections.map(sec => ({
    sectionCode: sec.sectionCode,
    course: sec.course?.title,
    enrolled: sec.enrollments.filter(e => e.status === EnrollmentStatus.ENROLLED).length,
    waitlisted: sec.enrollments.filter(e => e.status === EnrollmentStatus.WAITLISTED).length
  }));
  res.json(report);
}
