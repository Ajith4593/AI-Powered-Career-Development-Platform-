import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ArrowRight, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { skillsApi, profileApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CircularProgress } from '@/components/ui/Progress';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import type { SkillGap } from '@/types';

const DEMO_GAP: SkillGap = {
  existing_skills: [
    { name: 'HTML', level: 'intermediate', target_level: 'advanced', gap: 1 },
    { name: 'CSS', level: 'intermediate', target_level: 'advanced', gap: 1 },
    { name: 'JavaScript', level: 'beginner', target_level: 'advanced', gap: 2 },
    { name: 'Git', level: 'beginner', target_level: 'intermediate', gap: 1 },
  ],
  missing_skills: [
    { name: 'React', priority: 'high', estimated_weeks: 3 },
    { name: 'Node.js', priority: 'high', estimated_weeks: 3 },
    { name: 'REST APIs', priority: 'medium', estimated_weeks: 2 },
    { name: 'SQL', priority: 'medium', estimated_weeks: 2 },
    { name: 'MongoDB', priority: 'low', estimated_weeks: 1 },
  ],
  improvement_skills: [
    { name: 'JavaScript', current_level: 'beginner', target_level: 'advanced', priority: 'high' },
    { name: 'Git', current_level: 'beginner', target_level: 'intermediate', priority: 'medium' },
  ],
  overall_readiness: 42,
  summary:
    'You already have a solid start with HTML, CSS, and basic JavaScript. Focus first on deepening JavaScript (ES6+, async/await) and learning React, followed by Node.js and SQL to become job-ready for Full Stack roles.',
};

const LEVEL_SCORE: Record<string, number> = {
  none: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

export default function SkillGapPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [gap, setGap] = useState<SkillGap | null>(null);
  const [targetCareer, setTargetCareer] = useState('Full Stack Developer');
  const [activeTab, setActiveTab] = useState<'overview' | 'missing' | 'improve'>('overview');
  const [loading, setLoading] = useState(true);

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
        const [gapRes, prof] = await Promise.all([
          skillsApi.getSkillGap(),
          profileApi.getProfile().catch(() => null),
        ]);
        if (prof?.target_career) setTargetCareer(prof.target_career);
        setGap(gapRes || DEMO_GAP);
      } catch {
        setGap(DEMO_GAP);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const data = gap || DEMO_GAP;

  const chartData = [
    ...data.existing_skills.map((s) => ({
      name: s.name,
      Current: LEVEL_SCORE[s.level] || 1,
      Target: LEVEL_SCORE[s.target_level] || 3,
    })),
    ...data.missing_skills.slice(0, 5).map((m) => ({
      name: m.name,
      Current: 0,
      Target: 3,
    })),
  ];

  return (
    <AppLayout
      pageTitle="Skill Gap Analysis"
      currentPath="/skill-gap"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">🎯 Skill Gap Analysis</h1>
            <p className="text-sm text-text-secondary">
              Comparing your current skills against <span className="font-semibold text-navy">{targetCareer}</span>
            </p>
          </div>
          <Button onClick={() => navigate('/roadmap')} rightIcon={<ArrowRight size={16} />}>
            Generate My Learning Roadmap
          </Button>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <>
            {/* Readiness Summary Banner */}
            <Card className="bg-gradient-to-r from-navy to-[#29303f] text-white border-none">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <CircularProgress value={data.overall_readiness} size={110} strokeWidth={10} color="#D99335" />
                <div className="flex-1 space-y-2 text-center md:text-left">
                  <h2 className="text-xl font-bold">Overall Career Readiness: {data.overall_readiness}%</h2>
                  <p className="text-sm text-gray-300 leading-relaxed">{data.summary}</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2 text-xs">
                    <span className="px-3 py-1 rounded-full bg-white/10">
                      ✅ {data.existing_skills.length} matching skills
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/10">
                      🎯 {data.missing_skills.length} missing skills
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/10">
                      ⚡ {data.improvement_skills.length} skills to level up
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 pb-2">
              {[
                { id: 'overview', label: 'Skills Overview Chart' },
                { id: 'missing', label: `Missing Skills (${data.missing_skills.length})` },
                { id: 'improve', label: `Skills to Improve (${data.improvement_skills.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    activeTab === t.id
                      ? 'bg-orange-500 text-white'
                      : 'text-text-secondary hover:bg-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="grid lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <h3 className="font-bold text-navy mb-4">Current vs. Target Proficiency (0–4 Scale)</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Current" fill="#D99335" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Target" fill="#1E232D" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card>
                  <h3 className="font-bold text-navy mb-4">Your Existing Skills</h3>
                  {data.existing_skills.length === 0 ? (
                    <p className="text-sm text-text-secondary">No matching skills yet. Start with the missing skills tab!</p>
                  ) : (
                    <div className="space-y-3">
                      {data.existing_skills.map((s) => (
                        <div key={s.name} className="p-3 rounded-xl bg-cream flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-success" />
                            <span className="font-semibold text-sm text-navy">{s.name}</span>
                          </div>
                          <Badge variant="success" size="sm">
                            {s.level}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}

            {activeTab === 'missing' && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.missing_skills.map((skill) => (
                  <Card key={skill.name} hover className="flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-navy text-base">{skill.name}</h4>
                        <Badge
                          variant={
                            skill.priority === 'high'
                              ? 'error'
                              : skill.priority === 'medium'
                              ? 'warning'
                              : 'neutral'
                          }
                          size="sm"
                        >
                          {skill.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-text-secondary flex items-center gap-1.5">
                        <AlertTriangle size={13} className="text-orange-500" />
                        Est. learning time: {skill.estimated_weeks} week(s)
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        toast.success(`Included ${skill.name} in your roadmap priorities!`);
                        navigate('/roadmap');
                      }}
                    >
                      Add to Roadmap
                    </Button>
                  </Card>
                ))}
              </div>
            )}

            {activeTab === 'improve' && (
              <div className="grid sm:grid-cols-2 gap-4">
                {data.improvement_skills.map((item) => (
                  <Card key={item.name} className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-navy">{item.name}</h4>
                      <p className="text-xs text-text-secondary mt-1 flex items-center gap-1.5">
                        <TrendingUp size={14} className="text-orange-500" />
                        <span className="capitalize">{item.current_level}</span> →{' '}
                        <span className="capitalize font-semibold text-navy">{item.target_level}</span>
                      </p>
                    </div>
                    <Badge variant={item.priority === 'high' ? 'error' : 'warning'} size="sm">
                      {item.priority}
                    </Badge>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
