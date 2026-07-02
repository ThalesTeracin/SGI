import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  children: ReactNode;
}

const NAV = [
  { label: 'Dashboard', to: '/portal', icon: '🏠' },
  { label: 'Minhas Inspeções', to: '/portal/inspections', icon: '📋' },
  { label: 'Meus Equipamentos', to: '/portal/equipments', icon: '⚙️' },
];

export function PortalLayout({ children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 h-16 flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Portal do Cliente</h1>
          <span className="text-sm text-gray-500 dark:text-gray-400">{user?.tenantName}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-700 dark:text-gray-300 hidden sm:inline">{user?.name}</span>
          <button onClick={handleLogout} className="px-3 py-1.5 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md">
            Sair
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">
        <aside className="w-full lg:w-64 bg-white dark:bg-gray-800 border-b lg:border-b-0 lg:border-r dark:border-gray-700">
          <nav className="p-4 space-y-1">
            {NAV.map((item) => {
              const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${
                    active ? 'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
