import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const getPasswordStrength = (pw: string) => {
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 1) return { label: 'Weak', color: 'bg-error', width: 'w-1/4' };
    if (score === 2) return { label: 'Fair', color: 'bg-warning', width: 'w-2/4' };
    if (score === 3) return { label: 'Strong', color: 'bg-blue-500', width: 'w-3/4' };
    return { label: 'Very Strong', color: 'bg-success', width: 'w-full' };
  };

  const strength = getPasswordStrength(password);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = 'Full name is required';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address';
    }
    if (password.length < 6) next.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match';
    if (!acceptTerms) next.terms = 'Please accept the terms to continue';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(email.trim(), password, fullName.trim());
      toast.success('Account created! Let’s personalize your career profile.');
      navigate('/onboarding', { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Registration failed. Please try again.';
      toast.error(typeof msg === 'string' ? msg : 'Registration failed.');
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
            Build Your Personalized Path
          </motion.div>

          <motion.h1
            variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
            className="text-4xl font-extrabold leading-tight text-white"
          >
            Start Building Your <span className="text-orange-light">Tech Career</span> Today
          </motion.h1>

          <motion.p
            variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
            className="text-gray-300 leading-relaxed text-sm"
          >
            Create your free student account to get an AI-powered skill gap analysis and a
            personalized 30/60/90-day learning roadmap.
          </motion.p>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
            className="space-y-3 pt-1"
          >
            {[
              'Guided onboarding tailored to your education & skills',
              'Instant career match scores across 8 tech roles',
              'Interactive roadmap with curated learning resources',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-gray-200">
                <CheckCircle2 size={17} className="text-orange-light flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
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

          <h2 className="text-2xl font-extrabold text-navy mb-1">Create your account</h2>
          <p className="text-sm text-text-secondary mb-6">
            Get started with your personalized AI career mentor
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Alex Johnson"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              leftIcon={<User size={18} />}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              leftIcon={<Mail size={18} />}
            />

            <div>
              <Input
                label="Password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                leftIcon={<Lock size={18} />}
              />
              {password && (
                <div className="mt-2">
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${strength.color} ${strength.width} transition-all`} />
                  </div>
                  <p className="text-xs text-text-secondary mt-1">Strength: {strength.label}</p>
                </div>
              )}
            </div>

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              leftIcon={<Lock size={18} />}
            />

            <div>
              <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="rounded border-gray-300 accent-orange"
                />
                <span>I agree to use CareerCompass AI as an educational career planning tool.</span>
              </label>
              {errors.terms && <p className="text-xs text-error mt-1">{errors.terms}</p>}
            </div>

            <Button type="submit" fullWidth size="lg" loading={loading} rightIcon={<ArrowRight size={18} />}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-text-secondary mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-orange font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
