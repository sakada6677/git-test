import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function MySchedulePage() {
  const [enrollments, setEnrollments] = useState<any[]>([]);

  useEffect(() => {
    api.get('/me/schedule').then(res => setEnrollments(res.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Schedule</h1>
      <div className="space-y-3">
        {enrollments.map(e => (
          <div key={e.id} className="bg-white shadow rounded p-4">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500">{e.section.course.courseCode}</p>
                <h2 className="font-semibold">{e.section.course.title}</h2>
                <p className="text-xs text-gray-500">{e.section.semester.name}</p>
              </div>
              <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded">{e.status}</span>
            </div>
            <p className="text-xs text-gray-500">Schedule: {e.section.schedules.map((s: any) => `${s.dayOfWeek} ${s.startTime}-${s.endTime}`).join(', ')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
