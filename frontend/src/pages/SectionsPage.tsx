import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function SectionsPage() {
  const [sections, setSections] = useState<any[]>([]);

  useEffect(() => {
    api.get('/sections').then(res => setSections(res.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Sections</h1>
      <div className="bg-white shadow rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 text-left">Section</th>
              <th className="px-3 py-2 text-left">Course</th>
              <th className="px-3 py-2 text-left">Semester</th>
              <th className="px-3 py-2 text-left">Instructor</th>
              <th className="px-3 py-2 text-left">Capacity</th>
            </tr>
          </thead>
          <tbody>
            {sections.map(s => (
              <tr key={s.id} className="border-t">
                <td className="px-3 py-2">{s.sectionCode}</td>
                <td className="px-3 py-2">{s.course?.title}</td>
                <td className="px-3 py-2">{s.semester?.name}</td>
                <td className="px-3 py-2">{s.instructor?.fullName}</td>
                <td className="px-3 py-2">{s.capacity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
