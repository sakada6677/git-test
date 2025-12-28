import { Router } from 'express';
import { login, refresh, logout } from '../controllers/authController';
import { listUsers, createUser, updateUser, deleteUser } from '../controllers/userController';
import { listStudents, createStudent, updateStudent, deleteStudent, getTranscript } from '../controllers/studentController';
import { listInstructors, createInstructor, updateInstructor, deleteInstructor, mySections, sectionRoster, submitGrades, finalizeGrades } from '../controllers/instructorController';
import { listSemesters, createSemester, updateSemester, deleteSemester } from '../controllers/semesterController';
import { listCourses, createCourse, updateCourse, deleteCourse } from '../controllers/courseController';
import { listSections, createSection, updateSection, deleteSection, roster, enrollmentReport } from '../controllers/sectionController';
import { enroll, dropEnrollment, overrideEnrollment, mySchedule, myTranscript } from '../controllers/enrollmentController';
import { catalogCourses, catalogSections } from '../controllers/catalogController';
import { me } from '../controllers/profileController';
import { authenticate, requireRoles } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

router.post('/auth/login', login);
router.post('/auth/refresh', refresh);
router.post('/auth/logout', logout);

router.get('/me', authenticate, me);

router.get('/users', authenticate, requireRoles([Role.ADMIN]), listUsers);
router.post('/users', authenticate, requireRoles([Role.ADMIN]), createUser);
router.put('/users/:id', authenticate, requireRoles([Role.ADMIN]), updateUser);
router.delete('/users/:id', authenticate, requireRoles([Role.ADMIN]), deleteUser);

router.get('/students', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), listStudents);
router.post('/students', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), createStudent);
router.put('/students/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), updateStudent);
router.delete('/students/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), deleteStudent);
router.get('/students/:id/transcript', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), getTranscript);

router.get('/instructors', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), listInstructors);
router.post('/instructors', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), createInstructor);
router.put('/instructors/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), updateInstructor);
router.delete('/instructors/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), deleteInstructor);

router.get('/instructor/sections', authenticate, requireRoles([Role.INSTRUCTOR]), mySections);
router.get('/instructor/sections/:id/roster', authenticate, requireRoles([Role.INSTRUCTOR]), sectionRoster);
router.post('/instructor/sections/:id/grades', authenticate, requireRoles([Role.INSTRUCTOR]), submitGrades);
router.post('/instructor/sections/:id/finalize', authenticate, requireRoles([Role.INSTRUCTOR]), finalizeGrades);

router.get('/semesters', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), listSemesters);
router.post('/semesters', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), createSemester);
router.put('/semesters/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), updateSemester);
router.delete('/semesters/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), deleteSemester);

router.get('/courses', authenticate, listCourses);
router.post('/courses', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), createCourse);
router.put('/courses/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), updateCourse);
router.delete('/courses/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), deleteCourse);

router.get('/sections', authenticate, listSections);
router.post('/sections', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), createSection);
router.put('/sections/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), updateSection);
router.delete('/sections/:id', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), deleteSection);
router.get('/sections/:id/roster', authenticate, roster);
router.get('/reports/enrollment', authenticate, requireRoles([Role.ADMIN, Role.REGISTRAR]), enrollmentReport);

router.post('/enrollments', authenticate, requireRoles([Role.STUDENT]), enroll);
router.post('/enrollments/:id/drop', authenticate, requireRoles([Role.STUDENT, Role.REGISTRAR]), dropEnrollment);
router.post('/enrollments/override', authenticate, requireRoles([Role.REGISTRAR]), overrideEnrollment);
router.get('/me/schedule', authenticate, requireRoles([Role.STUDENT]), mySchedule);
router.get('/me/transcript', authenticate, requireRoles([Role.STUDENT]), myTranscript);

router.get('/catalog/courses', authenticate, catalogCourses);
router.get('/catalog/sections', authenticate, catalogSections);

export default router;
