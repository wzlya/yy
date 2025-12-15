import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileBarChart, PenTool, CheckSquare, Sun, Moon, Languages, Menu, X, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../constants';

const SidebarItem: React.FC<{ to: string; icon: React.ReactNode; label: string; onClick?: () => void }> = ({ to, icon, label, onClick }) => (
  <NavLink 
    to={to} 
    onClick={onClick}
    className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
  >
    {icon}
    <span>{label}</span>
  </NavLink>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, toggleLanguage, theme, toggleTheme } = useApp();
  const t = TRANSLATIONS[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={`flex h-screen bg-gray-50 dark:bg-slate-900 font-sans ${language === 'ar' ? 'font-arabic' : ''}`}>
      
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 z-50 w-64 bg-white dark:bg-slate-850 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 lg:transform-none ${mobileMenuOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 font-bold text-xl">
            <CheckSquare className="w-6 h-6" />
            <span>EvalPro</span>
          </div>
          <button className="lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          <SidebarItem to="/" icon={<LayoutDashboard size={20} />} label={t.dashboard} onClick={() => setMobileMenuOpen(false)} />
          <SidebarItem to="/employees" icon={<Users size={20} />} label={t.employees} onClick={() => setMobileMenuOpen(false)} />
          <SidebarItem to="/evaluation" icon={<PenTool size={20} />} label={t.evaluate} onClick={() => setMobileMenuOpen(false)} />
          <SidebarItem to="/reports" icon={<FileBarChart size={20} />} label={t.reports} onClick={() => setMobileMenuOpen(false)} />
          <SidebarItem to="/criteria" icon={<CheckSquare size={20} />} label={t.criteria} onClick={() => setMobileMenuOpen(false)} />
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 px-4 py-2">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 font-bold">
                    A
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">Admin User</p>
                    <p className="text-xs">admin@evalpro.com</p>
                </div>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8">
          <button className="lg:hidden p-2 text-slate-500" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-2 ml-auto lg:ml-0"></div> {/* Spacer */}

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleLanguage} 
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Language"
            >
              <Languages className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};