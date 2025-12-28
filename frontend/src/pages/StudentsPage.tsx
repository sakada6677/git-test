import { useEffect, useState } from 'react';
import api from '../utils/api';

interface Student {
  id: number;
  studentCode: string;
  fullName: string;
  program?: string;
  yearLevel?: number;
  user: { email: string };
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students').then(res => setStudents(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Students</h1>
      {loading ? <p>Loading...</p> : (
        <div className="bg-white shadow rounded">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Code</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Program</th>
                <th className="px-4 py-2 text-left">Year</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id} className="border-t">
                  <td className="px-4 py-2">{s.studentCode}</td>
                  <td className="px-4 py-2">{s.fullName}</td>
                  <td className="px-4 py-2">{s.user.email}</td>
                  <td className="px-4 py-2">{s.program}</td>
                  <td className="px-4 py-2">{s.yearLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
