import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import authWaves from '../assets/auth-waves.svg';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 relative overflow-hidden">
      <header className="relative z-20 h-[70px] border-b border-[#CED3D7] dark:border-slate-800 bg-white/95 dark:bg-slate-950/95">
        <div className="max-w-[1440px] mx-auto h-full px-6 sm:px-10 flex items-center justify-between">
          <BrandLogo to={isAuthenticated ? '/' : '/login'} />
        </div>
      </header>

      <main className="relative flex-1 flex items-center justify-center px-4 py-12">
        <img
          src={authWaves}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[1800px] max-w-none opacity-85 dark:opacity-25"
        />

        <div className="relative z-10 max-w-md w-full rounded-[28px] bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/70 dark:border-slate-800 shadow-[0_18px_50px_rgba(15,23,42,0.08)] p-10 text-center">
          <p className="text-6xl font-bold text-[#1877F2]">404</p>
          <h1 className="mt-3 text-2xl font-bold text-[#212529] dark:text-white">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm text-[#494849] dark:text-slate-400">
            The page you are looking for does not exist or has been moved.
          </p>
          <Link
            to={isAuthenticated ? '/' : '/login'}
            className="mt-7 inline-flex items-center justify-center px-6 py-3 rounded-[13px] bg-[#1877F2] text-white font-medium hover:bg-[#166FE5] transition-colors"
          >
            {isAuthenticated ? 'Back to Dashboard' : 'Go to Login'}
          </Link>
        </div>
      </main>
    </div>
  );
}
