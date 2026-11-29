import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, GitCompare, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { careersApi, profileApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import type { CareerPath } from '@/types';

const DEMO_CAREERS: CareerPath[] = [
  {
    id: 'full_stack_dev',
    title: 'Full Stack Developer',
    description: 'Build complete web applications from database to user interface using React, Node.js, or Python.',
    match_percentage: 78,
    required_skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'Git', 'REST APIs'],
    difficulty: 'intermediate',
    avg_salary_range: '₹8–18 LPA',
    job_growth: 'Very High',
    why_matches: 'Matches your web fundamentals and interest in building end-to-end products.',
    next_action: 'Start learning React & REST APIs',
    icon: '🌐',
    color: '#D99335',
  },
  {
    id: 'python_backend_dev',
    title: 'Python Backend Developer',
    description: 'Design scalable server-side APIs and database architectures using FastAPI and Django.',
    match_percentage: 74,
    required_skills: ['Python', 'FastAPI', 'Django', 'PostgreSQL', 'Docker', 'REST APIs', 'Git'],
    difficulty: 'intermediate',
    avg_salary_range: '₹6–20 LPA',
    job_growth: 'Very High',
    why_matches: 'Strong alignment with Python programming and server-side logic.',
    next_action: 'Build a FastAPI CRUD service',
    icon: '🐍',
    color: '#269B72',
  },
  {
    id: 'ai_ml_engineer',
    title: 'AI / ML Engineer',
    description: 'Design, train, and deploy machine learning models for production applications.',
    match_percentage: 64,
    required_skills: ['Python', 'NumPy', 'Pandas', 'scikit-learn', 'PyTorch', 'Statistics', 'Docker'],
    difficulty: 'advanced',
    avg_salary_range: '₹12–35 LPA',
    job_growth: 'Exceptional',
    why_matches: 'Fits your Python foundation and interest in AI & Machine Learning.',
    next_action: 'Practice NumPy, Pandas & scikit-learn',
    icon: '🤖',
    color: '#6366F1',
  },
  {
    id: 'data_scientist',
    title: 'Data Scientist',
    description: 'Extract actionable insights from complex datasets using statistics and machine learning.',
    match_percentage: 60,
    required_skills: ['Python', 'Pandas', 'SQL', 'Machine Learning', 'Statistics', 'Tableau'],
    difficulty: 'advanced',
    avg_salary_range: '₹8–25 LPA',
    job_growth: 'High',
    why_matches: 'Combines analytical thinking with Python data tooling.',
    next_action: 'Master SQL & exploratory data analysis',
    icon: '📊',
    color: '#EC4899',
  },
  {
    id: 'data_analyst',
    title: 'Data Analyst',
    description: 'Collect, clean, and visualize structured data to guide business decisions.',
    match_percentage: 70,
    required_skills: ['SQL', 'Excel', 'Python', 'Power BI', 'Statistics', 'Data Visualization'],
    difficulty: 'beginner',
    avg_salary_range: '₹4–12 LPA',
    job_growth: 'High',
    why_matches: 'Accessible entry point with strong SQL and analytical focus.',
    next_action: 'Build an interactive dashboard project',
    icon: '📈',
    color: '#0EA5E9',
  },
  {
    id: 'cloud_engineer',
    title: 'Cloud Engineer',
    description: 'Architect and automate reliable cloud infrastructure on AWS, GCP, or Azure.',
    match_percentage: 52,
    required_skills: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Networking'],
    difficulty: 'intermediate',
    avg_salary_range: '₹10–28 LPA',
    job_growth: 'Very High',
    why_matches: 'Ideal if you enjoy infrastructure, automation, and DevOps workflows.',
    next_action: 'Learn Linux fundamentals & Docker',
    icon: '☁️',
    color: '#8B5CF6',
  },
  {
    id: 'cybersecurity_analyst',
    title: 'Cybersecurity Analyst',
    description: 'Protect digital systems by monitoring networks, testing vulnerabilities, and responding to threats.',
    match_percentage: 48,
    required_skills: ['Networking', 'Linux', 'SIEM', 'Penetration Testing', 'Python', 'Firewalls'],
    difficulty: 'intermediate',
    avg_salary_range: '₹6–22 LPA',
    job_growth: 'High',
    why_matches: 'Great for problem-solvers interested in security and defense.',
    next_action: 'Study TCP/IP networking & Linux security',
    icon: '🔒',
    color: '#EF4444',
  },
  {
    id: 'mobile_app_developer',
    title: 'Mobile App Developer',
    description: 'Create iOS and Android applications using React Native, Flutter, Swift, or Kotlin.',
    match_percentage: 55,
    required_skills: ['React Native', 'Flutter', 'JavaScript', 'REST APIs', 'Git', 'Firebase'],
    difficulty: 'intermediate',
    avg_salary_range: '₹7–20 LPA',
    job_growth: 'High',
    why_matches: 'Leverages JavaScript/UI skills to ship mobile experiences.',
    next_action: 'Build a React Native starter app',
    icon: '📱',
    color: '#14B8A6',
  },
];

export default function CareersPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [careers, setCareers] = useState<CareerPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetCareer, setTargetCareer] = useState<string>('');
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'match' | 'alpha' | 'easiest'>('match');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const initials = (user?.full_name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [recs, prof] = await Promise.all([
          careersApi.getRecommendations(),
          profileApi.getProfile().catch(() => null),
        ]);
        setCareers(recs || []);
        if (prof?.target_career) setTargetCareer(prof.target_career);
      } catch {
        toast.error('Could not load career recommendations from server.');
        setCareers([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    let list = [...careers];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      );
    }
    if (difficultyFilter !== 'all') {
      list = list.filter((c) => c.difficulty === difficultyFilter);
    }
    if (sortBy === 'match') list.sort((a, b) => b.match_percentage - a.match_percentage);
    if (sortBy === 'alpha') list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'easiest') {
      const rank = { beginner: 1, intermediate: 2, advanced: 3 };
      list.sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
    }
    return list;
  }, [careers, search, difficultyFilter, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) {
        toast('Select up to 2 careers to compare.', { icon: 'ℹ️' });
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSelectCareer = async (careerTitle: string) => {
    try {
      await profileApi.updateProfile({ target_career: careerTitle });
      setTargetCareer(careerTitle);
      toast.success(`Target career set to ${careerTitle}!`);
    } catch {
      setTargetCareer(careerTitle);
      toast.success(`Selected ${careerTitle} for exploration.`);
    }
  };

  const comparedCareers = careers.filter((c) => compareIds.includes(c.id));

  return (
    <AppLayout
      pageTitle="Career Discovery"
      currentPath="/careers"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">🗺️ Career Discovery</h1>
            <p className="text-sm text-text-secondary">
              Explore tech career paths matched to your skills and interests.
            </p>
          </div>
          {compareIds.length === 2 && (
            <Button onClick={() => setCompareOpen(true)} leftIcon={<GitCompare size={16} />}>
              Compare Selected (2)
            </Button>
          )}
        </div>

        {targetCareer && (
          <div className="bg-navy text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="text-orange-400" size={22} />
              <div>
                <p className="text-xs text-gray-300">Current Target Career</p>
                <p className="text-lg font-bold">{targetCareer}</p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => navigate('/skill-gap')}
              rightIcon={<ArrowRight size={15} />}
            >
              Analyze Skill Gaps
            </Button>
          </div>
        )}

        {/* Filter Bar */}
        <Card padding="sm" className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search careers (e.g., Python, AI, Cloud)..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficultyFilter(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  difficultyFilter === d
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-navy hover:bg-gray-200'
                }`}
              >
                {d}
              </button>
            ))}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-navy bg-white"
            >
              <option value="match">Sort: Best Match</option>
              <option value="alpha">Sort: Alphabetical</option>
              <option value="easiest">Sort: Easiest First</option>
            </select>
          </div>
        </Card>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filtered.map((career, i) => {
              const isSelected = targetCareer.toLowerCase() === career.title.toLowerCase();
              const isCompared = compareIds.includes(career.id);
              return (
                <motion.div
                  key={career.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Card hover className={`h-full flex flex-col justify-between ${isSelected ? 'ring-2 ring-orange-500' : ''}`}>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{career.icon}</span>
                          <div>
                            <h3 className="text-lg font-bold text-navy">{career.title}</h3>
                            <Badge
                              variant={
                                career.difficulty === 'beginner'
                                  ? 'success'
                                  : career.difficulty === 'intermediate'
                                  ? 'warning'
                                  : 'info'
                              }
                              size="sm"
                            >
                              {career.difficulty}
                            </Badge>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-orange-600">
                          {career.match_percentage}% Match
                        </span>
                      </div>

                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all"
                          style={{ width: `${career.match_percentage}%` }}
                        />
                      </div>

                      <p className="text-sm text-text-secondary leading-relaxed">{career.description}</p>

                      <div className="bg-cream rounded-xl p-3 text-xs text-navy">
                        <span className="font-semibold">Why this matches you: </span>
                        {career.why_matches}
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-navy mb-2">Required Skills</p>
                        <div className="flex flex-wrap gap-1.5">
                          {career.required_skills.slice(0, 5).map((s) => (
                            <span
                              key={s}
                              className="px-2.5 py-1 rounded-lg bg-gray-100 text-navy text-xs font-medium"
                            >
                              {s}
                            </span>
                          ))}
                          {career.required_skills.length > 5 && (
                            <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-600 text-xs font-semibold">
                              +{career.required_skills.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-5 mt-5 border-t border-gray-100">
                      <Button
                        size="sm"
                        variant={isCompared ? 'secondary' : 'ghost'}
                        onClick={() => toggleCompare(career.id)}
                        leftIcon={<GitCompare size={14} />}
                      >
                        {isCompared ? 'Comparing' : 'Compare'}
                      </Button>

                      <Button
                        size="sm"
                        variant={isSelected ? 'secondary' : 'primary'}
                        onClick={() => handleSelectCareer(career.title)}
                        leftIcon={isSelected ? <CheckCircle2 size={14} /> : undefined}
                      >
                        {isSelected ? 'Target Career' : 'Select This Career'}
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compare Modal */}
      <Modal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare Career Paths"
        size="lg"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          {comparedCareers.map((c) => (
            <div key={c.id} className="bg-cream rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{c.icon}</span>
                <h4 className="font-bold text-navy">{c.title}</h4>
              </div>
              <p className="text-xs text-text-secondary">{c.description}</p>
              <div className="text-xs space-y-1">
                <p><strong>Match:</strong> {c.match_percentage}%</p>
                <p><strong>Difficulty:</strong> {c.difficulty}</p>
                <p><strong>Next Action:</strong> {c.next_action}</p>
              </div>
              <div className="flex flex-wrap gap-1">
                {c.required_skills.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded bg-white text-[11px] text-navy">
                    {s}
                  </span>
                ))}
              </div>
              <Button
                size="sm"
                fullWidth
                onClick={() => {
                  handleSelectCareer(c.title);
                  setCompareOpen(false);
                }}
              >
                Select {c.title}
              </Button>
            </div>
          ))}
        </div>
      </Modal>
    </AppLayout>
  );
}
