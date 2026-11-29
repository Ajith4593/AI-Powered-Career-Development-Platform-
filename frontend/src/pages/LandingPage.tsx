import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Target,
  Map,
  Bot,
  Compass,
  Search,
  TrendingUp,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';

const features = [
  {
    icon: Target,
    title: 'Skill Assessment',
    description: 'Evaluate your current technical skills with our comprehensive AI-powered assessment.',
  },
  {
    icon: Map,
    title: 'Personalized Roadmap',
    description: 'Get a custom week-by-week learning plan tailored to your goals and available time.',
  },
  {
    icon: Bot,
    title: 'AI Career Mentor',
    description: 'Chat with your personal AI mentor anytime for guidance, resources, and project ideas.',
  },
  {
    icon: Compass,
    title: 'Career Discovery',
    description: 'Explore 8+ in-demand tech careers and find your best match based on your profile.',
  },
  {
    icon: Search,
    title: 'Skill Gap Analysis',
    description: 'Identify exactly what skills you are missing and which ones to level up first.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracking',
    description: 'Track your learning streak, completed tasks, and career readiness score over time.',
  },
];

const steps = [
  { num: '01', title: 'Create Your Profile', desc: 'Tell us about your education, current skills, and interests.' },
  { num: '02', title: 'Discover Careers', desc: 'AI analyzes your profile and recommends suitable tech career paths.' },
  { num: '03', title: 'Analyze Skill Gaps', desc: 'See what you already have vs. what you need to learn next.' },
  { num: '04', title: 'Follow Your Roadmap', desc: 'Complete week-by-week tasks and track measurable progress.' },
];

const careerPreviews = [
  { icon: '🌐', title: 'Full Stack Developer', desc: 'Build complete web apps from React frontends to Node/Python APIs.' },
  { icon: '🐍', title: 'Python Backend Developer', desc: 'Design scalable server-side APIs with FastAPI, Django, and SQL.' },
  { icon: '🤖', title: 'AI / ML Engineer', desc: 'Train, evaluate, and deploy machine learning models to production.' },
  { icon: '📊', title: 'Data Scientist', desc: 'Extract insights from complex datasets using Python and statistics.' },
  { icon: '📈', title: 'Data Analyst', desc: 'Turn raw business data into clear dashboards and actionable reports.' },
  { icon: '☁️', title: 'Cloud Engineer', desc: 'Architect reliable cloud infrastructure with AWS, Docker, and Kubernetes.' },
  { icon: '🔒', title: 'Cybersecurity Analyst', desc: 'Protect networks, run assessments, and respond to security threats.' },
  { icon: '📱', title: 'Mobile App Developer', desc: 'Craft cross-platform iOS and Android apps with React Native or Flutter.' },
];

const testimonials = [
  {
    quote: 'CareerCompass AI helped me go from knowing basic Python to building full-stack projects in a structured 12-week plan.',
    name: 'Priya M.',
    role: 'Computer Science Student',
    initials: 'PM',
  },
  {
    quote: 'The skill gap analysis was eye-opening. I knew exactly what to learn and in what order instead of jumping between random tutorials.',
    name: 'Rahul K.',
    role: 'IT Graduate',
    initials: 'RK',
  },
  {
    quote: 'The AI mentor answered all my questions about transitioning into ML and suggested great beginner projects.',
    name: 'Ananya S.',
    role: 'Electronics Student',
    initials: 'AS',
  },
];

const faqs = [
  {
    q: 'Is CareerCompass AI free to use?',
    a: 'Yes! CareerCompass AI is built as an accessible hackathon platform for students. You can register, assess your skills, generate roadmaps, and chat with the AI mentor for free.',
  },
  {
    q: 'How does the AI career matching work?',
    a: 'We compare your current technical skills, proficiency levels, interests, and experience against curated requirements for 8+ tech career paths to compute transparent match scores.',
  },
  {
    q: 'How long does it take to complete a roadmap?',
    a: 'Most personalized roadmaps span 8 to 12 weeks depending on your starting skill level and weekly study hours. You can progress at your own pace.',
  },
  {
    q: 'Can I change my target career after choosing one?',
    a: 'Yes, you can explore and switch your target career anytime from the Career Discovery page, then regenerate your skill gap analysis and roadmap.',
  },
  {
    q: 'Are the AI mentor responses live or demo?',
    a: 'When an OpenAI API key is configured on the backend, live LLM responses are used. Otherwise, the platform runs in transparent Demo Mode with rich, profile-aware guidance.',
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-cream text-text-primary">
      <Navbar />

      {/* Hero Section */}
      <section
        id="hero"
        className="relative overflow-hidden bg-gradient-to-br from-navy via-[#242a37] to-[#171b24] text-white pt-28 pb-20 lg:pt-36 lg:pb-28"
      >
        <motion.div
          animate={{ y: [0, -16, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 right-12 w-64 h-64 rounded-full bg-orange-500/10 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ y: [0, 18, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 left-10 w-72 h-72 rounded-full bg-orange-400/10 blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-orange-300 text-xs font-semibold mb-6">
                <Sparkles size={14} />
                Your Career. Your Skills. Your Future.
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6">
                Discover Your Potential.{' '}
                <span className="text-orange-400">Build Your Future.</span>
              </h1>
              <p className="text-lg text-gray-300 leading-relaxed mb-8 max-w-xl">
                CareerCompass AI is your personal AI career mentor that understands your skills,
                goals, and learning style to build a personalized roadmap to your dream tech career.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/register">
                  <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                    Build My Career Path
                  </Button>
                </Link>
                <a href="#features">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/30 text-white hover:bg-white/10"
                  >
                    Explore Features
                  </Button>
                </a>
              </div>
            </motion.div>

            {/* Dashboard Preview Mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-5 shadow-2xl"
            >
              <div className="bg-cream text-text-primary rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-text-secondary">Sample Student Preview</p>
                    <h3 className="font-bold text-navy text-lg">Full Stack Developer Path</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">
                    73% Match
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-[11px] text-text-secondary">Readiness</p>
                    <p className="text-xl font-bold text-navy">68%</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-[11px] text-text-secondary">Skills</p>
                    <p className="text-xl font-bold text-success">8 / 12</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-[11px] text-text-secondary">Roadmap</p>
                    <p className="text-xl font-bold text-orange-500">Week 4</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 space-y-2.5 shadow-sm">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>React & TypeScript</span>
                    <span className="text-orange-500">In Progress</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-orange-500 rounded-full" />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-secondary pt-1">
                    <CheckCircle2 size={14} className="text-success" />
                    <span>Next: Build REST API with FastAPI & PostgreSQL</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-cream border-b border-orange-200/40 py-10">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '8+', label: 'Tech Career Paths' },
            { value: '12-Week', label: 'Structured Roadmaps' },
            { value: '24/7', label: 'AI Career Mentor' },
            { value: '100%', label: 'Skill Gap Clarity' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl sm:text-3xl font-extrabold text-navy">{stat.value}</p>
              <p className="text-sm text-text-secondary mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy mb-4">
            Everything You Need to Launch Your Tech Career
          </h2>
          <p className="text-text-secondary">
            Answer three key questions: Where do I stand? What do I need? What do I do next?
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all border border-gray-100"
            >
              <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4">
                <f.icon size={24} />
              </div>
              <h3 className="text-lg font-bold text-navy mb-2">{f.title}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-navy text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Your Journey to Your Dream Career
            </h2>
            <p className="text-gray-300">Four guided steps from uncertainty to job-ready clarity.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div
                key={s.num}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 relative"
              >
                <span className="text-3xl font-extrabold text-orange-400">{s.num}</span>
                <h3 className="text-lg font-bold mt-3 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Paths Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-navy mb-2">
              Explore 8 In-Demand Tech Career Paths
            </h2>
            <p className="text-text-secondary">Compare requirements and discover your best fit.</p>
          </div>
          <Link to="/register">
            <Button variant="outline" rightIcon={<ArrowRight size={16} />}>
              Explore Careers
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {careerPreviews.map((c) => (
            <div
              key={c.title}
              className="bg-white rounded-2xl p-5 shadow-card border border-gray-100 hover:border-orange-300 transition-all"
            >
              <div className="text-3xl mb-3">{c.icon}</div>
              <h3 className="font-bold text-navy mb-1.5">{c.title}</h3>
              <p className="text-xs text-text-secondary leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-navy mb-2">What Students Are Saying</h2>
            <p className="text-sm text-text-secondary">
              Illustrative demo testimonials showcasing student journeys
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-cream rounded-2xl p-6 border border-orange-100 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[11px] font-semibold mb-4">
                    Demo Testimonial
                  </span>
                  <p className="text-sm text-navy leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-navy text-white flex items-center justify-center font-bold text-xs">
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-navy">{t.name}</p>
                    <p className="text-xs text-text-secondary">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <h2 className="text-3xl font-extrabold text-navy text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((item, i) => (
            <div key={item.q} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left font-semibold text-navy"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`transition-transform ${openFaq === i ? 'rotate-180 text-orange-500' : ''}`}
                />
              </button>
              {openFaq === i && (
                <div className="px-5 pb-5 text-sm text-text-secondary leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-navy to-[#2a3140] text-white py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-4">Ready to Start Your Tech Career Journey?</h2>
          <p className="text-gray-300 mb-8">
            Assess your skills, uncover your gaps, and get a personalized roadmap in minutes.
          </p>
          <Link to="/register">
            <Button size="lg" rightIcon={<ArrowRight size={18} />}>
              Build My Career Path
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy text-gray-300 py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <span>🧭</span>
            <span>CareerCompass AI</span>
          </div>
          <p className="text-xs text-gray-400 text-center">
            Your Career. Your Skills. Your Future. • Hackathon Demo Platform (does not guarantee employment).
          </p>
          <div className="flex gap-5 text-xs">
            <Link to="/login" className="hover:text-orange-400">Login</Link>
            <Link to="/register" className="hover:text-orange-400">Get Started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
