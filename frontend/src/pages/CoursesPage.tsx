import { useEffect, useState } from 'react';
import api from '../utils/api';

interface Course {
  id: number;
  courseCode: string;
  title: string;
  credits: number;
  description?: string;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    api.get('/courses').then(res => setCourses(res.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Courses</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {courses.map(course => (
          <div key={course.id} className="bg-white shadow rounded p-4">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500">{course.courseCode}</p>
                <h2 className="text-lg font-semibold">{course.title}</h2>
              </div>
              <span className="text-sm bg-indigo-100 text-indigo-700 px-2 py-1 rounded">{course.credits} cr</span>
            </div>
            <p className="text-gray-600 text-sm mt-2">{course.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
