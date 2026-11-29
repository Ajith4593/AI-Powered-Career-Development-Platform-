import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, CheckCircle2, Compass, Sparkles, TrendingUp } from 'lucide-react';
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
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream overflow-hidden">
      {/* Left Animated Branding Panel */}
      <div className="hidden lg:flex relative flex-col justify-between bg-gradient-to-br from-navy via-[#242a37] to-[#141820] text-white p-12 overflow-hidden">
        <motion.div
          animate={{ x: [0, 24, 0], y: [0, -20, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-orange/15 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 24, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-orange-light/10 blur-3xl pointer-events-none"
        />

        <Link to="/" className="relative z-10 flex items-center gap-2.5 text-xl font-bold text-white">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
            <Compass size={20} className="text-orange-light" />
          </div>
          <span>
            CareerCompass <span className="text-orange-light">AI</span>
          </span>
        </Link>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          className="relative z-10 space-y-6 max-w-md"
        >
          <motion.div
            variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-orange-light text-xs font-semibold"
          >
            <Sparkles size={13} />
            Your Personal AI Career Companion
          </motion.div>

          <motion.h1
            variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
            className="text-4xl font-extrabold leading-tight text-white"
          >
            Welcome Back to Your <span className="text-orange-light">Career Journey</span>
          </motion.h1>

          <motion.p
            variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
            className="text-gray-300 leading-relaxed text-sm"
          >
            Pick up right where you left off with your personalized learning roadmap, skill gap
            insights, and private AI Career Mentor.
          </motion.p>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
            className="space-y-3 pt-1"
          >
            {[
              'Track your weekly study streak & readiness score',
              'Check off daily tasks on your 30/60/90-day roadmap',
              'Ask CareerCompass AI Mentor for project & interview advice',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-gray-200">
                <CheckCircle2 size={17} className="text-orange-light flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </motion.div>

          {/* Floating Mini Progress Card */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange/20 text-orange-light flex items-center justify-center">
                <TrendingUp size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-300">Active Learning Streak</p>
                <p className="text-sm font-bold text-white">5 Days • On Track</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-success/20 text-emerald-300 text-xs font-semibold">
              +14% Readiness
            </span>
          </motion.div>
        </motion.div>

        <p className="relative z-10 text-xs text-gray-400">Your Career. Your Skills. Your Future.</p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-md bg-white rounded-3xl shadow-card p-8 border border-brand-border"
        >
          <Link to="/" className="lg:hidden flex items-center gap-2 font-bold text-navy text-lg mb-6">
            <div className="w-8 h-8 rounded-lg bg-navy text-white flex items-center justify-center">
              <Compass size={16} className="text-orange" />
            </div>
            <span>CareerCompass AI</span>
          </Link>

          <h2 className="text-2xl font-extrabold text-navy mb-1">Welcome back</h2>
          <p className="text-sm text-text-secondary mb-6">
            Sign in to access your personalized career dashboard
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
                  className="rounded border-gray-300 accent-orange"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => toast('Password reset is not enabled in demo mode.', { icon: 'ℹ️' })}
                className="text-orange font-semibold hover:underline"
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
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setEmail('aarav@careercompass.ai');
                  setPassword('Student@123');
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-brand-border hover:border-orange text-navy font-medium transition-colors"
              >
                Aarav (Full Stack)
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setEmail('priya@careercompass.ai');
                  setPassword('Student@123');
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-brand-border hover:border-orange text-navy font-medium transition-colors"
              >
                Priya (AI / ML)
              </motion.button>
            </div>
          </div>

          <p className="text-center text-sm text-text-secondary mt-6">
            New to CareerCompass AI?{' '}
            <Link to="/register" className="text-orange font-semibold hover:underline">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
