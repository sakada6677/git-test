import { prisma } from '../utils/prisma';
import { EnrollmentStatus, SectionStatus } from '@prisma/client';

export async function checkPrerequisites(studentId: number, courseId: number) {
  const prereqs = await prisma.coursePrerequisite.findMany({ where: { courseId } });
  if (prereqs.length === 0) return { ok: true };
  const passedCourses = await prisma.grade.findMany({
    where: { enrollment: { studentId }, gradePoints: { gte: 1.0 } },
    include: { enrollment: { include: { section: true } } }
  });
  const passedCourseIds = new Set(passedCourses.map(g => g.enrollment.section.courseId));
  const missing = prereqs.filter(p => !passedCourseIds.has(p.prereqId));
  if (missing.length > 0) return { ok: false, reason: 'Prerequisites not satisfied' };
  return { ok: true };
}

export async function checkTimeConflict(studentId: number, sectionId: number) {
  const targetSchedules = await prisma.sectionSchedule.findMany({ where: { sectionId } });
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId, status: { in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.WAITLISTED] } },
    include: { section: { include: { schedules: true } } }
  });
  for (const e of enrollments) {
    for (const s of e.section.schedules) {
      for (const t of targetSchedules) {
        if (s.dayOfWeek === t.dayOfWeek && overlaps(s.startTime, s.endTime, t.startTime, t.endTime)) {
          return { ok: false, reason: 'Time conflict with ' + e.section.sectionCode };
        }
      }
    }
  }
  return { ok: true };
}

export function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart < bEnd && bStart < aEnd;
}

export async function checkCapacity(sectionId: number) {
  const section = await prisma.section.findUnique({ where: { id: sectionId }, include: { enrollments: true } });
  if (!section) return { ok: false, reason: 'Section not found' };
  if (section.status !== SectionStatus.OPEN) return { ok: false, reason: 'Section not open' };
  const enrolledCount = section.enrollments.filter(e => e.status === EnrollmentStatus.ENROLLED).length;
  if (enrolledCount >= section.capacity) return { ok: false, waitlist: true, reason: 'Section full' };
  return { ok: true };
}

export async function checkCreditLimit(studentId: number, semesterId: number, newCredits: number) {
  const semester = await prisma.semester.findUnique({ where: { id: semesterId } });
  if (!semester) return { ok: false, reason: 'Semester not found' };
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId, section: { semesterId }, status: { in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.WAITLISTED] } },
    include: { section: { include: { course: true } } }
  });
  const currentCredits = enrollments.reduce((sum, e) => sum + (e.section.course?.credits || 0), 0);
  if (currentCredits + newCredits > semester.maxCredits) {
    return { ok: false, reason: 'Credit limit exceeded' };
  }
  return { ok: true };
}

export async function checkEnrollmentPeriod(semesterId: number) {
  const semester = await prisma.semester.findUnique({ where: { id: semesterId } });
  if (!semester?.enrollmentOpen) {
    return { ok: false, reason: 'Enrollment period closed' };
  }
  return { ok: true };
}

export async function enrollStudent(studentId: number, sectionId: number) {
  const section = await prisma.section.findUnique({ where: { id: sectionId }, include: { course: true, semester: true } });
  if (!section || !section.course || !section.semester) return { status: 'REJECTED', reason: 'Section not found' };

  const periodCheck = await checkEnrollmentPeriod(section.semesterId);
  if (!periodCheck.ok) return { status: 'REJECTED', reason: periodCheck.reason };

  const existing = await prisma.enrollment.findFirst({ where: { studentId, sectionId } });
  if (existing) return { status: 'REJECTED', reason: 'Already enrolled' };

  const prereqCheck = await checkPrerequisites(studentId, section.courseId);
  if (!prereqCheck.ok) return { status: 'REJECTED', reason: prereqCheck.reason };

  const conflictCheck = await checkTimeConflict(studentId, sectionId);
  if (!conflictCheck.ok) return { status: 'REJECTED', reason: conflictCheck.reason };

  const creditCheck = await checkCreditLimit(studentId, section.semesterId, section.course.credits);
  if (!creditCheck.ok) return { status: 'REJECTED', reason: creditCheck.reason };

  const capacityCheck = await checkCapacity(sectionId);
  if (!capacityCheck.ok && capacityCheck.waitlist) {
    const enrollment = await prisma.enrollment.create({
      data: { studentId, sectionId, status: EnrollmentStatus.WAITLISTED, rejectReason: capacityCheck.reason }
    });
    return { status: 'WAITLISTED', enrollment };
  }
  if (!capacityCheck.ok) return { status: 'REJECTED', reason: capacityCheck.reason };

  const enrollment = await prisma.enrollment.create({ data: { studentId, sectionId, status: EnrollmentStatus.ENROLLED } });
  return { status: 'ENROLLED', enrollment };
}
