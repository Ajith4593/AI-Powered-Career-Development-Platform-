import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Target,
  Map,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  Layers,
  Award,
  Clock,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';

const capabilities = [
  {
    icon: Compass,
    title: 'Discover Your Career',
    description:
      'Explore curated technology roles matched to your academic background, technical strengths, and personal interests.',
  },
  {
    icon: Target,
    title: 'Analyze Your Skills',
    description:
      'Compare your current proficiency levels against industry expectations to uncover exact skill gaps and priorities.',
  },
  {
    icon: Map,
    title: 'Build Your Learning Roadmap',
    description:
      'Follow a structured 30/60/90-day learning plan with weekly milestones, daily tasks, and vetted resources.',
  },
  {
    icon: TrendingUp,
    title: 'Track Your Progress',
    description:
      'Measure your readiness score, completed tasks, and weekly study consistency in one clear dashboard.',
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Tell us about yourself',
    description: 'Share your education, current technical skills, interests, and weekly study availability.',
  },
  {
    step: '02',
    title: 'Discover your career possibilities',
    description: 'Review personalized career matches across software, data, AI, cloud, and cybersecurity.',
  },
  {
    step: '03',
    title: 'Analyze your skill gaps',
    description: 'See your strengths, areas to improve, and prioritized skills for your target role.',
  },
  {
    step: '04',
    title: 'Follow your AI roadmap',
    description: 'Complete structured milestones, ask CareerCompass AI Mentor for help, and track growth.',
  },
];

const faqs = [
  {
    q: 'Who is CareerCompass AI built for?',
    a: 'Students, recent graduates, and aspiring technologists who want structured, personalized guidance instead of generic career advice.',
  },
  {
    q: 'How does the skill gap analysis work?',
    a: 'We compare your self-assessed skills and proficiency levels against the core requirements of your chosen career path, highlighting strengths and prioritized gaps.',
  },
  {
    q: 'Can I update my target career later?',
    a: 'Yes. You can explore and switch target careers anytime from the Careers page, and your skill gap analysis and roadmap will adapt.',
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-cream text-text-primary">
      <Navbar />

      {/* Hero Section */}
      <section id="hero" className="pt-28 pb-20 lg:pt-36 lg:pb-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-border text-xs font-semibold tracking-wider text-orange uppercase shadow-soft">
              <Sparkles size={14} />
              YOUR PERSONAL AI CAREER COMPANION
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-navy tracking-tight leading-[1.1]">
              Discover Your Potential.{' '}
              <span className="text-orange">Build Your Future.</span>
            </h1>

            <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-xl">
              Your career journey deserves more than generic advice. Discover the right career,
              identify your skill gaps and follow a personalized AI-powered roadmap to achieve
              your dream job.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/register">
                <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                  Start Your Journey
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg">
                  Explore Features
                </Button>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-medium text-text-secondary">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-success" />
                Personalized skill gap insights
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-success" />
                Interactive 30/60/90-day roadmaps
              </span>
            </div>
          </motion.div>

          {/* Right-side Product Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="bg-white rounded-3xl border border-brand-border shadow-card p-6 space-y-5">
              {/* Mockup Header */}
              <div className="flex items-center justify-between pb-4 border-b border-brand-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-navy text-white flex items-center justify-center">
                    <Compass size={20} className="text-orange" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Recommended Career</p>
                    <h3 className="text-base font-bold text-navy">Full Stack Developer</h3>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange text-xs font-bold">
                  84% Match
                </span>
              </div>

              {/* Readiness & Skill Progress */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-cream rounded-2xl p-4 border border-brand-border">
                  <div className="flex items-center justify-between text-xs text-text-secondary mb-1">
                    <span>Career Readiness</span>
                    <Award size={15} className="text-orange" />
                  </div>
                  <p className="text-2xl font-extrabold text-navy">72%</p>
                  <div className="w-full h-1.5 bg-white rounded-full mt-2 overflow-hidden">
                    <div className="h-full w-[72%] bg-orange rounded-full" />
                  </div>
                </div>

                <div className="bg-cream rounded-2xl p-4 border border-brand-border">
                  <div className="flex items-center justify-between text-xs text-text-secondary mb-1">
                    <span>Skills Mastered</span>
                    <Layers size={15} className="text-success" />
                  </div>
                  <p className="text-2xl font-extrabold text-navy">8 / 11</p>
                  <div className="w-full h-1.5 bg-white rounded-full mt-2 overflow-hidden">
                    <div className="h-full w-[73%] bg-success rounded-full" />
                  </div>
                </div>
              </div>

              {/* Skill Bars */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Skill Progress
                </p>
                {[
                  { name: 'React & TypeScript', level: 'Intermediate', pct: 70 },
                  { name: 'Python & FastAPI', level: 'Intermediate', pct: 65 },
                  { name: 'SQL & Databases', level: 'Beginner', pct: 40 },
                ].map((sk) => (
                  <div key={sk.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-navy">{sk.name}</span>
                      <span className="text-text-secondary">{sk.level}</span>
                    </div>
                    <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
                      <div
                        className="h-full bg-navy rounded-full"
                        style={{ width: `${sk.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Learning Roadmap Preview */}
              <div className="bg-navy text-white rounded-2xl p-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-[11px] uppercase tracking-wider text-orange-light font-semibold flex items-center gap-1.5">
                    <Clock size={12} /> Learning Roadmap Preview
                  </p>
                  <p className="text-sm font-semibold">
                    Phase 2: Build REST APIs with FastAPI & PostgreSQL
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-medium">
                  Week 4
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities / Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-brand-border">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-bold uppercase tracking-wider text-orange mb-2">
              Core Capabilities
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy">
              Everything you need to move from uncertainty to job-ready
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((cap, i) => (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-cream/60 rounded-2xl p-6 border border-brand-border hover:border-orange/60 hover:shadow-card transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-brand-border text-orange flex items-center justify-center mb-5 shadow-soft">
                  <cap.icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-navy mb-2">{cap.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{cap.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-navy text-white">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-light mb-2">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Four guided steps to your personalized career plan
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="text-2xl font-extrabold text-orange-light">{item.step}</span>
                  <h3 className="text-lg font-bold mt-3 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-300 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & FAQ */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-orange mb-2">About</p>
          <h2 className="text-3xl font-extrabold text-navy mb-3">
            Built for clarity, not guesswork
          </h2>
          <p className="text-sm text-text-secondary max-w-xl mx-auto">
            CareerCompass AI combines structured skill assessment, gap analysis, interactive
            roadmaps, and an AI career mentor in one unified student workspace.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={faq.q}
              className="bg-white rounded-2xl border border-brand-border overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left font-semibold text-navy"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  size={18}
                  className={`transition-transform ${openFaq === idx ? 'rotate-180 text-orange' : 'text-text-secondary'}`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-sm text-text-secondary leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto bg-navy text-white rounded-3xl p-10 sm:p-14 text-center shadow-card">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
            Ready to build your career with confidence?
          </h2>
          <p className="text-gray-300 max-w-xl mx-auto mb-8">
            Create your profile in minutes and unlock your personalized skill gap analysis and
            learning roadmap.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                Start Your Journey
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 text-white hover:bg-white/10"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="bg-white border-t border-brand-border py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 font-bold text-navy">
            <div className="w-8 h-8 rounded-lg bg-navy text-white flex items-center justify-center">
              <Compass size={16} className="text-orange" />
            </div>
            <span>CareerCompass AI</span>
          </div>
          <p className="text-xs text-text-secondary text-center">
            Your Career. Your Skills. Your Future. • AI-Powered Career Development Platform.
          </p>
          <div className="flex items-center gap-6 text-xs font-medium text-text-secondary">
            <Link to="/login" className="hover:text-navy">Login</Link>
            <Link to="/register" className="hover:text-navy">Get Started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
