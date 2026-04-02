import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Brain, 
  Sparkles
} from 'lucide-react';

const Sidebar = ({ sidebarOpen, darkMode, onNavClick }) => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/employees', label: 'Employees', icon: Users },
    { path: '/ml', label: 'ML Module', icon: Brain },
  ];

  return (
    <aside 
      className={`
        fixed lg:static inset-y-0 left-0 z-40 w-72 lg:w-64 transition-all duration-300 ease-in-out transform
        ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
        ${darkMode ? 'bg-gray-800/95 backdrop-blur-md' : 'bg-white/95 backdrop-blur-md'}
        shadow-lg border-r border-gray-200 dark:border-gray-700
      `}
    >
    

        <nav className="flex-1 p-4 sm:p-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
              (item.path === '/employees' && location.pathname.startsWith('/employees'));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 font-medium text-sm relative overflow-hidden ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:scale-[1.02]'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white'
                }`}
                onClick={onNavClick}
              >
                <Icon size={20} className={isActive ? 'drop-shadow-sm' : ''} />
                <span>{item.label}</span>
                {isActive && (
                  <div className="absolute right-4 w-2 h-8 bg-white/20 rounded-full animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>
    </aside>
  );
};

export default Sidebar;