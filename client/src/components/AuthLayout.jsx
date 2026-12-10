import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import BrandLogo from './BrandLogo';
import authWaves from '../assets/auth-waves.svg';
import facebookIcon from '../assets/social-facebook.svg';
import googleIcon from '../assets/social-google.svg';
import appleIcon from '../assets/social-apple.svg';

export default function AuthLayout({ title, subtitle, children, alternateLink }) {
  const handleSocialClick = (provider) => {
    toast.info(`${provider} sign-in coming soon! Please use your email and password.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 relative overflow-hidden">
      {/* Top Navbar */}
      <header className="relative z-20 h-16 sm:h-[70px] border-b border-[#CED3D7] dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-10 lg:px-16 flex items-center justify-between">
          <BrandLogo to="/login" />
          <nav className="flex items-center gap-4 sm:gap-10 text-sm text-black dark:text-slate-200">
            <button
              type="button"
              onClick={() =>
                toast.info('Listify — A clean, fast MERN task manager designed for focus.')
              }
              className="hidden sm:inline-block hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              About us
            </button>
            <button
              type="button"
              onClick={() => toast.info('Need help? Reach us at support@listify.app')}
              className="hidden sm:inline-block hover:text-[#1877F2] transition-colors cursor-pointer"
            >
              Contacts
            </button>
            {alternateLink && (
              <Link
                to={alternateLink.to}
                className="inline-flex items-center min-h-[40px] px-4 py-1.5 rounded-xl bg-[#1877F2]/10 text-[#1877F2] font-medium hover:bg-[#1877F2]/20 transition-colors"
              >
                {alternateLink.label}
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content with Figma Wavy Lines */}
      <main className="relative flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <img
          src={authWaves}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[1800px] max-w-none opacity-90 dark:opacity-30"
        />

        <div className="relative z-10 w-full max-w-[780px] rounded-[28px] bg-white/85 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/70 dark:border-slate-800 shadow-[0_18px_50px_rgba(15,23,42,0.08)] px-6 py-10 sm:px-14 sm:py-14">
          <div className="text-center max-w-[360px] mx-auto">
            <h1 className="text-2xl font-bold text-[#1877F2]">{title}</h1>
            <p className="mt-2.5 text-[15px] sm:text-base font-light text-[#1D2220] dark:text-slate-300 leading-relaxed">
              {subtitle}
            </p>

            {/* Social Login Buttons (Figma) */}
            <div className="mt-6 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => handleSocialClick('Facebook')}
                aria-label="Continue with Facebook"
                className="w-[52px] h-[52px] rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_14px_rgba(0,0,0,0.06)] border border-slate-100 dark:border-slate-700 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
              >
                <img src={facebookIcon} alt="Facebook" width={26} height={26} className="w-[26px] h-[26px]" />
              </button>
              <button
                type="button"
                onClick={() => handleSocialClick('Google')}
                aria-label="Continue with Google"
                className="w-[52px] h-[52px] rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_14px_rgba(0,0,0,0.06)] border border-slate-100 dark:border-slate-700 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
              >
                <img src={googleIcon} alt="Google" width={24} height={25} className="w-[24px] h-[25px]" />
              </button>
              <button
                type="button"
                onClick={() => handleSocialClick('Apple')}
                aria-label="Continue with Apple"
                className="w-[52px] h-[52px] rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_14px_rgba(0,0,0,0.06)] border border-slate-100 dark:border-slate-700 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
              >
                <img src={appleIcon} alt="Apple" width={52} height={52} className="w-[52px] h-[52px] rounded-full" />
              </button>
            </div>
          </div>

          <div className="mt-8 max-w-[424px] mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
}
