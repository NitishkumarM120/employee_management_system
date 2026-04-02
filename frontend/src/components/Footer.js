import React from 'react';
import { Sparkles } from 'lucide-react';

const Footer = ({ darkMode }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`${darkMode ? 'bg-gray-800/50 backdrop-blur-md border-gray-700' : 'bg-white/50 backdrop-blur-md border-gray-200'} border-t sticky bottom-0 z-30`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="text-white" size={14} />
            </div>
            <div>
              <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                © {currentYear} Employee Management System. All rights reserved.
              </p>
              <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                Powered by AI & Machine Learning
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <span className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Version 2.0.0
            </span>
            <div className="h-5 w-px bg-gray-300 dark:bg-gray-600" />
            <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              Support: support@ems.com
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;