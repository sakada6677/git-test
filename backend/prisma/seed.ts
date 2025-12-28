import { PrismaClient, Role, SectionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.enrollment.deleteMany();
  await prisma.sectionSchedule.deleteMany();
  await prisma.section.deleteMany();
  await prisma.coursePrerequisite.deleteMany();
  await prisma.course.deleteMany();
  await prisma.semester.deleteMany();
  await prisma.student.deleteMany();
  await prisma.instructor.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('password', 10);

  const admin = await prisma.user.create({ data: { email: 'admin@ses.test', password, role: Role.ADMIN } });
  const registrar = await prisma.user.create({ data: { email: 'registrar@ses.test', password, role: Role.REGISTRAR } });
  const instructor1User = await prisma.user.create({ data: { email: 'instructor1@ses.test', password, role: Role.INSTRUCTOR } });
  const instructor2User = await prisma.user.create({ data: { email: 'instructor2@ses.test', password, role: Role.INSTRUCTOR } });

  const instructor1 = await prisma.instructor.create({ data: { instructorCode: 'I-100', userId: instructor1User.id, fullName: 'Dr. Alice Instructor' } });
  const instructor2 = await prisma.instructor.create({ data: { instructorCode: 'I-200', userId: instructor2User.id, fullName: 'Dr. Bob Teacher' } });

  const semester1 = await prisma.semester.create({ data: { name: '2025-S1', startDate: new Date('2025-01-05'), endDate: new Date('2025-05-30'), enrollmentOpen: true, maxCredits: 18 } });
  const semester2 = await prisma.semester.create({ data: { name: '2025-S2', startDate: new Date('2025-08-10'), endDate: new Date('2025-12-15'), enrollmentOpen: true, maxCredits: 18 } });

  const courses = await prisma.course.createMany({
    data: [
      { courseCode: 'CS101', title: 'Intro to CS', credits: 3, description: 'Basics of programming' },
      { courseCode: 'CS102', title: 'Data Structures', credits: 3, description: 'Algorithms and structures' },
      { courseCode: 'CS201', title: 'Databases', credits: 3, description: 'Relational concepts' },
      { courseCode: 'CS202', title: 'Operating Systems', credits: 4, description: 'OS concepts' },
      { courseCode: 'CS203', title: 'Networks', credits: 3, description: 'Networking basics' },
      { courseCode: 'CS204', title: 'Software Engineering', credits: 3, description: 'Lifecycle and design' },
      { courseCode: 'CS205', title: 'Algorithms', credits: 4, description: 'Algorithm design' },
      { courseCode: 'CS210', title: 'Web Development', credits: 3, description: 'Frontend and backend' }
    ]
  });

  const cs101 = await prisma.course.findUnique({ where: { courseCode: 'CS101' } });
  const cs102 = await prisma.course.findUnique({ where: { courseCode: 'CS102' } });
  const cs201 = await prisma.course.findUnique({ where: { courseCode: 'CS201' } });
  const cs202 = await prisma.course.findUnique({ where: { courseCode: 'CS202' } });
  const cs205 = await prisma.course.findUnique({ where: { courseCode: 'CS205' } });
  if (cs102 && cs101) await prisma.coursePrerequisite.create({ data: { courseId: cs102.id, prereqId: cs101.id } });
  if (cs201 && cs102) await prisma.coursePrerequisite.create({ data: { courseId: cs201.id, prereqId: cs102.id } });
  if (cs202 && cs201) await prisma.coursePrerequisite.create({ data: { courseId: cs202.id, prereqId: cs201.id } });
  if (cs205 && cs102) await prisma.coursePrerequisite.create({ data: { courseId: cs205.id, prereqId: cs102.id } });

  const sectionsData = [
    { sectionCode: 'S1', courseId: cs101?.id!, semesterId: semester1.id, instructorId: instructor1.id, capacity: 30, room: 'R101' },
    { sectionCode: 'S2', courseId: cs102?.id!, semesterId: semester1.id, instructorId: instructor1.id, capacity: 25, room: 'R102' },
    { sectionCode: 'S3', courseId: cs201?.id!, semesterId: semester1.id, instructorId: instructor2.id, capacity: 20, room: 'R103' },
    { sectionCode: 'S4', courseId: cs202?.id!, semesterId: semester2.id, instructorId: instructor2.id, capacity: 25, room: 'R104' },
    { sectionCode: 'S5', courseId: cs205?.id!, semesterId: semester2.id, instructorId: instructor1.id, capacity: 20, room: 'R105' },
    { sectionCode: 'S6', courseId: cs101?.id!, semesterId: semester2.id, instructorId: instructor2.id, capacity: 35, room: 'R106' }
  ];

  for (const s of sectionsData) {
    const section = await prisma.section.create({ data: { ...s, status: SectionStatus.OPEN } });
    await prisma.sectionSchedule.create({ data: { sectionId: section.id, dayOfWeek: 'Mon', startTime: '09:00', endTime: '10:30' } });
    await prisma.sectionSchedule.create({ data: { sectionId: section.id, dayOfWeek: 'Wed', startTime: '09:00', endTime: '10:30' } });
  }

  const students: any[] = [];
  for (let i = 1; i <= 5; i++) {
    const u = await prisma.user.create({ data: { email: `student${i}@ses.test`, password, role: Role.STUDENT } });
    const s = await prisma.student.create({ data: { studentCode: `STU-${i}`, userId: u.id, fullName: `Student ${i}`, program: 'CS', yearLevel: 1 } });
    students.push(s);
  }

  await prisma.enrollment.create({ data: { studentId: students[0].id, sectionId: 1, status: 'ENROLLED' } });
  await prisma.grade.create({ data: { enrollmentId: 1, gradeValue: 'A', gradePoints: 4 } });

  console.log('Seed data inserted');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
