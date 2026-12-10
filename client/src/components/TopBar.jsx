import { useEffect, useRef, useState } from 'react';
import { Bell, LogOut, Menu, Moon, Sun, User as UserIcon } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import logoIcon from '../assets/listify-logo.svg';
import { Link } from 'react-router-dom';

export default function TopBar({ onOpenSidebar, counts = { todo: 0, inProgress: 0 } }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const pendingCount = (counts.todo || 0) + (counts.inProgress || 0);

  return (
    <header className="sticky top-0 z-30 h-16 sm:h-[72px] px-4 sm:px-8 flex items-center justify-between lg:justify-end bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/70">
      {/* Mobile Left Brand + Drawer Trigger */}
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>
        <Link to="/" className="inline-flex items-center gap-2">
          <img src={logoIcon} alt="Listify" width={30} height={31} className="w-7 h-[29px]" />
          <span className="text-xl font-bold tracking-tight text-black dark:text-white">
            Listify
          </span>
        </Link>
      </div>

      {/* Right Actions (44px+ touch targets) */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#343A40] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <button
          type="button"
          onClick={() =>
            toast.info(
              pendingCount > 0
                ? `You have ${pendingCount} active task${pendingCount === 1 ? '' : 's'} remaining.`
                : 'All caught up! No pending tasks.'
            )
          }
          aria-label="Task notifications"
          className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#343A40] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          {pendingCount > 0 && (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#1877F2]" />
          )}
        </button>

        {/* User Avatar & Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Account menu"
            className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-[#1877F2] text-white font-semibold text-sm flex items-center justify-center shadow-sm hover:opacity-95 transition-opacity">
              {initials}
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-40">
              <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white truncate">
                  <UserIcon className="w-4 h-4 text-[#1877F2] shrink-0" />
                  <span className="truncate">{user?.name}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {user?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                className="w-full px-4 py-3 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
