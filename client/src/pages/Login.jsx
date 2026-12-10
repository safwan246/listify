import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-toastify';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success('Welcome back!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Login"
      subtitle="Welcome back! Sign in using your social account or email to continue us"
      alternateLink={{ to: '/register', label: 'Register' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="bg-[#FDFDFD] dark:bg-slate-800/80 rounded-[13px] px-5 pt-3 pb-2.5 shadow-xs border border-slate-100 dark:border-slate-700">
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            aria-label="Email"
            required
            className="w-full bg-transparent text-[15px] text-[#1E1C1C] dark:text-white placeholder:text-[#1E1C1C]/70 dark:placeholder:text-slate-400 pb-2 border-b border-[#CED3D7] dark:border-slate-600 focus:border-[#1877F2] focus:outline-none transition-colors"
          />
        </div>

        <div className="bg-[#FDFDFD] dark:bg-slate-800/80 rounded-[13px] px-5 pt-3 pb-2.5 shadow-xs border border-slate-100 dark:border-slate-700 relative">
          <div className="flex items-center border-b border-[#CED3D7] dark:border-slate-600 focus-within:border-[#1877F2] transition-colors">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              aria-label="Password"
              required
              className="w-full bg-transparent text-[15px] text-[#1E1C1C] dark:text-white placeholder:text-[#1E1C1C]/70 dark:placeholder:text-slate-400 pb-2 pr-8 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="pb-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="pt-4 flex flex-col items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-[231px] h-[54px] sm:h-[60px] rounded-[13px] bg-[#1877F2] sm:bg-[#F8F9FA] text-white sm:text-black dark:bg-[#1877F2] dark:text-white text-lg sm:text-[22px] font-medium shadow-[0_6px_18px_rgba(0,0,0,0.08)] hover:bg-[#1877F2] hover:text-white disabled:opacity-60 transition-all cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>

          <p className="text-sm text-[#494849] dark:text-slate-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-[#1877F2] font-medium hover:underline">
              Register
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
