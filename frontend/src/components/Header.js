import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { 
  Menu, X, Sparkles, Search, Bell, Moon, Sun, 
  ChevronDown, User, Settings, LogOut 
} from 'lucide-react';

const Header = ({ 
  sidebarOpen, 
  setSidebarOpen, 
  darkMode, 
  setDarkMode, 
  searchQuery, 
  setSearchQuery,
  user 
}) => {
  const { logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = useCallback(() => {
    logout();
    toast.success('Logged out successfully!');
    window.location.href = '/login';
  }, [logout]);

  return (
    <header className={`${darkMode ? 'bg-gray-800/95 backdrop-blur-md' : 'bg-white/95 backdrop-blur-md'} shadow-lg sticky top-0 z-50 border-b border-gray-200 dark:border-gray-700`}>
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        <div className="flex items-center gap-3 flex-shrink-0">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 lg:hidden transition-colors"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Sparkles className="text-white drop-shadow-sm" size={20} />
            </div>
            <div className="hidden sm:block">
              <span className={`font-bold text-xl tracking-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                EMS
              </span>
              <span className={`text-xs block -mt-1 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Employee Management
              </span>
            </div>
          </Link>
        </div>

        <div className="hidden md:flex flex-1 max-w-xl mx-8">
          <div className="relative w-full group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors w-5 h-5" />
            <input
              type="text"
              placeholder="Search employees, projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-2xl border-2 transition-all duration-200 focus:outline-none focus:ring-0 ${
                darkMode 
                  ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 hover:border-gray-500 focus:border-indigo-500' 
                  : 'bg-white/50 border-gray-200 text-gray-900 placeholder-gray-500 hover:border-gray-300 focus:border-indigo-500 shadow-sm'
              }`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">


          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2.5 rounded-xl transition-all duration-200 hover:scale-105 ${
              darkMode 
                ? 'bg-yellow-400/10 text-yellow-400 hover:bg-yellow-400/20' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 group"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                  <User size={18} className="text-white font-semibold" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full ring-2 ring-background"></div>
              </div>
              <div className="hidden sm:block text-left">
                <span className={`font-semibold text-sm block truncate max-w-32 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {user?.email?.split('@')[0] || 'User'}
                </span>
                <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Admin
                </span>
              </div>
              <ChevronDown 
                size={16} 
                className={`transition-transform ${profileOpen ? 'rotate-180' : ''} ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} 
              />
            </button>

            {profileOpen && (
              <div className={`absolute right-0 mt-2 w-72 rounded-2xl shadow-2xl py-2 z-50 animate-in slide-in-from-top-2 duration-200
                ${darkMode ? 'bg-gray-800/95 backdrop-blur-md border border-gray-700' : 'bg-white/95 backdrop-blur-md border border-gray-200'}`}>
                
                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
                      <User size={20} className="text-white font-semibold" />
                    </div>
                    <div>
                      <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {user?.email || 'user@example.com'}
                      </p>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Administrator
                      </p>
                    </div>
                  </div>
                </div>

                <div className="py-1">
                  <a href="/profile" className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                    <User size={18} />
                    Profile
                  </a>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-5 py-3 text-sm text-left hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 transition-colors"
                  >
                    <LogOut size={18} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;