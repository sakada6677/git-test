import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

const navItems = [
  { path: '/', label: 'Dashboard', roles: ['ADMIN', 'REGISTRAR', 'INSTRUCTOR', 'STUDENT'] },
  { path: '/students', label: 'Students', roles: ['ADMIN', 'REGISTRAR'] },
  { path: '/courses', label: 'Courses', roles: ['ADMIN', 'REGISTRAR'] },
  { path: '/sections', label: 'Sections', roles: ['ADMIN', 'REGISTRAR'] },
  { path: '/catalog', label: 'Catalog', roles: ['STUDENT'] },
  { path: '/schedule', label: 'My Schedule', roles: ['STUDENT'] },
  { path: '/instructor/sections', label: 'My Sections', roles: ['INSTRUCTOR'] }
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-slate-900 text-white p-4 space-y-4">
        <div className="text-lg font-semibold">SES</div>
        <nav className="space-y-2">
          {navItems.filter(n => !role || n.roles.includes(role)).map(item => (
            <Link key={item.path} to={item.path} className={`block rounded px-3 py-2 ${location.pathname === item.path ? 'bg-slate-700' : 'hover:bg-slate-800'}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <button className="mt-4 bg-red-500 text-sm px-3 py-2 rounded" onClick={handleLogout}>Logout</button>
      </aside>
      <main className="flex-1 bg-gray-50 p-6">{children}</main>
    </div>
  );
}
