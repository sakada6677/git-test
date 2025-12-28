import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function listCourses(_req: Request, res: Response) {
  const courses = await prisma.course.findMany({ include: { prerequisites: { include: { prerequisite: true } } } });
  res.json(courses);
}

export async function createCourse(req: Request, res: Response) {
  const data = req.body;
  const course = await prisma.course.create({ data: { courseCode: data.courseCode, title: data.title, credits: data.credits, description: data.description } });
  if (data.prerequisiteIds && data.prerequisiteIds.length > 0) {
    for (const pid of data.prerequisiteIds) {
      await prisma.coursePrerequisite.create({ data: { courseId: course.id, prereqId: pid } });
    }
  }
  const result = await prisma.course.findUnique({ where: { id: course.id }, include: { prerequisites: true } });
  res.status(201).json(result);
}

export async function updateCourse(req: Request, res: Response) {
  const id = Number(req.params.id);
  const data = req.body;
  const course = await prisma.course.update({ where: { id }, data: { title: data.title, credits: data.credits, description: data.description } });
  if (data.prerequisiteIds) {
    await prisma.coursePrerequisite.deleteMany({ where: { courseId: id } });
    for (const pid of data.prerequisiteIds) {
      await prisma.coursePrerequisite.create({ data: { courseId: id, prereqId: pid } });
    }
  }
  const result = await prisma.course.findUnique({ where: { id }, include: { prerequisites: true } });
  res.json(result);
}

export async function deleteCourse(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.course.delete({ where: { id } });
  res.status(204).send();
}
