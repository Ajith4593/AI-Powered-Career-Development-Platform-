import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Flame, Clock, CheckSquare, Award, PlusCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { progressApi, profileApi, roadmapApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { DashboardMetrics, LearningRoadmap, Skill } from '@/types';

const ALL_ACHIEVEMENTS = [
  { title: 'Welcome Aboard', desc: 'Created your CareerCompass AI account', icon: '🧭', xp: 20 },
  { title: 'Profile Pioneer', desc: 'Completed your student onboarding profile', icon: '🎯', xp: 25 },
  { title: 'Roadmap Starter', desc: 'Generated your personalized learning roadmap', icon: '🚀', xp: 30 },
  { title: 'First Step', desc: 'Completed your first roadmap task', icon: '📚', xp: 40 },
  { title: 'On Fire', desc: 'Maintain a 7-day learning streak', icon: '🔥', xp: 50 },
  { title: 'Career Ready', desc: 'Reach 80%+ career readiness score', icon: '🏆', xp: 100 },
];

const PROFICIENCY_PCT: Record<string, number> = {
  beginner: 25,
  intermediate: 55,
  advanced: 80,
  expert: 100,
};

export default function ProgressPage() {
  const { user, logout } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(null);

  // Quick study log form
  const [studyHours, setStudyHours] = useState(2);
  const [tasksDone, setTasksDone] = useState(1);
  const [notes, setNotes] = useState('');
  const [logging, setLogging] = useState(false);

  const initials = (user?.full_name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const loadAll = async () => {
    const [dash, sk, rm] = await Promise.all([
      progressApi.getDashboard().catch(() => null),
      profileApi.getSkills().catch(() => []),
      roadmapApi.getRoadmap().catch(() => null),
    ]);
    if (dash) setMetrics(dash);
    setSkills(sk || []);
    setRoadmap(rm);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleLogStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogging(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      await progressApi.logProgress({
        date: today,
        study_hours: studyHours,
        tasks_completed: tasksDone,
        skills_gained: 0,
        notes: notes.trim() || undefined,
      });
      setNotes('');
      toast.success('Study session logged!');
      await loadAll();
    } catch {
      toast.error('Could not log study session.');
    } finally {
      setLogging(false);
    }
  };

  const activity = metrics?.weekly_activity || [
    { day: 'Mon', hours: 0, tasks: 0 },
    { day: 'Tue', hours: 0, tasks: 0 },
    { day: 'Wed', hours: 0, tasks: 0 },
    { day: 'Thu', hours: 0, tasks: 0 },
    { day: 'Fri', hours: 0, tasks: 0 },
    { day: 'Sat', hours: 0, tasks: 0 },
    { day: 'Sun', hours: 0, tasks: 0 },
  ];

  const totalHours = activity.reduce((acc, d) => acc + d.hours, 0);
  const completedTasksList = (roadmap?.tasks || []).filter((t) => t.is_completed);
  const earnedTitles = new Set((metrics?.recent_achievements || []).map((a) => a.title));

  return (
    <AppLayout
      pageTitle="My Progress"
      currentPath="/progress"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">📈 Progress & Analytics</h1>
            <p className="text-sm text-text-secondary">
              Track completed tasks, learning milestones, skill development, and study analytics.
            </p>
          </div>
          <Link to="/roadmap">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight size={15} />}>
              Go to Roadmap
            </Button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Logged Study Hours</p>
              <p className="text-2xl font-extrabold text-navy">{totalHours.toFixed(1)}h</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-50 text-success flex items-center justify-center">
              <CheckSquare size={22} />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Completed Roadmap Tasks</p>
              <p className="text-2xl font-extrabold text-navy">
                {completedTasksList.length} / {roadmap?.total_tasks ?? 0}
              </p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
              <Flame size={22} />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Current Streak</p>
              <p className="text-2xl font-extrabold text-navy">{metrics?.learning_streak ?? 1} Days</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Award size={22} />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Readiness Score</p>
              <p className="text-2xl font-extrabold text-navy">
                {metrics?.career_readiness_score ?? 0}%
              </p>
            </div>
          </Card>
        </div>

        {/* Analytics Charts + Quick Log */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <h3 className="font-bold text-navy mb-4">Weekly Study Hours & Tasks Analytics</h3>
            <div className="grid sm:grid-cols-2 gap-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activity}>
                  <defs>
                    <linearGradient id="orangeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D99335" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#D99335" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="Study Hours"
                    stroke="#D99335"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#orangeFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>

              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activity}>
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="tasks" name="Tasks Done" fill="#1E232D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-navy mb-3 flex items-center gap-2">
              <PlusCircle size={18} className="text-orange-500" />
              Log Study Session
            </h3>
            <form onSubmit={handleLogStudy} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-navy mb-1">Study Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  max={16}
                  value={studyHours}
                  onChange={(e) => setStudyHours(Number(e.target.value))}
                  className="input-field py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-navy mb-1">Tasks Completed</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={tasksDone}
                  onChange={(e) => setTasksDone(Number(e.target.value))}
                  className="input-field py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-navy mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Built React components"
                  className="input-field py-2"
                />
              </div>
              <Button type="submit" fullWidth loading={logging}>
                Save Session
              </Button>
            </form>
          </Card>
        </div>

        {/* Completed Tasks & Skill Development */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-bold text-navy mb-4">
              Completed Tasks ({completedTasksList.length})
            </h3>
            {completedTasksList.length === 0 ? (
              <div className="text-sm text-text-secondary py-6 text-center space-y-2">
                <p>No roadmap tasks completed yet.</p>
                <Link to="/roadmap" className="text-orange-500 font-semibold hover:underline inline-block">
                  Check off your first task →
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {completedTasksList.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-green-50/70 border border-green-100 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={16} className="text-success flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-navy">{t.title}</p>
                        <p className="text-xs text-text-secondary">
                          Week {t.week_number} • {t.skill_category}
                        </p>
                      </div>
                    </div>
                    <Badge variant="success" size="sm">Done</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="font-bold text-navy mb-4">Skill Development ({skills.length})</h3>
            {skills.length === 0 ? (
              <p className="text-sm text-text-secondary py-6 text-center">
                Complete onboarding to track your skill development here.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {skills.map((s) => {
                  const pct = PROFICIENCY_PCT[s.proficiency_level] || 25;
                  return (
                    <div key={s.id} className="p-3 rounded-xl bg-cream space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-navy">{s.name}</span>
                        <Badge variant="warning" size="sm">{s.proficiency_level}</Badge>
                      </div>
                      <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Learning Milestones / Achievements */}
        <Card>
          <h3 className="font-bold text-navy mb-4">Learning Milestones</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_ACHIEVEMENTS.map((ach) => {
              const unlocked = earnedTitles.has(ach.title);
              return (
                <div
                  key={ach.title}
                  className={`p-4 rounded-2xl border transition-all ${
                    unlocked
                      ? 'bg-orange-50/60 border-orange-200'
                      : 'bg-gray-50 border-gray-100 opacity-60 grayscale'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{ach.icon}</span>
                    <Badge variant={unlocked ? 'success' : 'neutral'} size="sm">
                      {unlocked ? `+${ach.xp} XP` : 'Locked'}
                    </Badge>
                  </div>
                  <h4 className="font-bold text-sm text-navy">{ach.title}</h4>
                  <p className="text-xs text-text-secondary mt-0.5">{ach.desc}</p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
