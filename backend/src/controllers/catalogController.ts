import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function catalogCourses(req: Request, res: Response) {
  const search = req.query.search?.toString() || '';
  const courses = await prisma.course.findMany({
    where: {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { courseCode: { contains: search, mode: 'insensitive' } }
      ]
    }
  });
  res.json(courses);
}

export async function catalogSections(req: Request, res: Response) {
  const { course, semester } = req.query;
  const sections = await prisma.section.findMany({
    where: {
      courseId: course ? Number(course) : undefined,
      semesterId: semester ? Number(semester) : undefined
    },
    include: { course: true, semester: true, instructor: true, schedules: true, enrollments: true }
  });
  const mapped = sections.map(sec => ({
    ...sec,
    seatsLeft: sec.capacity - sec.enrollments.filter(e => e.status === 'ENROLLED').length
  }));
  res.json(mapped);
}
