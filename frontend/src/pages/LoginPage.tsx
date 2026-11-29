import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back to CareerCompass AI!');
      navigate(from, { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Invalid email or password.';
      toast.error(typeof msg === 'string' ? msg : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream">
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-navy via-[#252b38] to-[#171b24] text-white p-12">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold">
          <span className="text-2xl">🧭</span>
          <span>CareerCompass AI</span>
        </Link>

        <div className="space-y-6 max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">
            Welcome Back to Your <span className="text-orange-400">Career Journey</span>
          </h1>
          <p className="text-gray-300 leading-relaxed">
            Pick up right where you left off with your personalized learning roadmap, skill gap insights, and AI mentor.
          </p>
          <div className="space-y-3 pt-2">
            {[
              'Track your weekly study streak & readiness score',
              'Check off tasks on your personalized 12-week roadmap',
              'Ask Career Mentor AI for tailored project & resource advice',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-gray-200">
                <CheckCircle2 size={18} className="text-orange-400 flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-400">Your Career. Your Skills. Your Future.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-card p-8 border border-gray-100"
        >
          <div className="lg:hidden flex items-center gap-2 font-bold text-navy text-lg mb-6">
            <span>🧭</span>
            <span>CareerCompass AI</span>
          </div>

          <h2 className="text-2xl font-extrabold text-navy mb-1">Sign in to your account</h2>
          <p className="text-sm text-text-secondary mb-6">
            Enter your credentials to access your dashboard
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              leftIcon={<Mail size={18} />}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              leftIcon={<Lock size={18} />}
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => toast('Password reset is not enabled in demo mode.', { icon: 'ℹ️' })}
                className="text-orange-500 font-medium hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" fullWidth size="lg" loading={loading} rightIcon={<ArrowRight size={18} />}>
              Sign In
            </Button>
          </form>

          <div className="mt-5 p-3.5 rounded-2xl bg-cream border border-brand-border text-xs space-y-2">
            <p className="font-semibold text-navy">Quick Fill Seeded Student Account (Real DB Login):</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('aarav@careercompass.ai');
                  setPassword('Student@123');
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-brand-border hover:border-orange text-navy font-medium"
              >
                Aarav (Full Stack)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('priya@careercompass.ai');
                  setPassword('Student@123');
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-brand-border hover:border-orange text-navy font-medium"
              >
                Priya (AI / ML)
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-text-secondary mt-6">
            New to CareerCompass AI?{' '}
            <Link to="/register" className="text-orange-500 font-semibold hover:underline">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
