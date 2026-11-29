import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Flame, Clock, CheckSquare, Award } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { progressApi, profileApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { DashboardMetrics, Skill } from '@/types';

const ALL_ACHIEVEMENTS = [
  { title: 'Welcome Aboard', desc: 'Created your CareerCompass AI account', icon: '🧭', xp: 20 },
  { title: 'Profile Pioneer', desc: 'Completed your student onboarding profile', icon: '🎯', xp: 25 },
  { title: 'Roadmap Starter', desc: 'Generated your personalized learning roadmap', icon: '🚀', xp: 30 },
  { title: 'First Step', desc: 'Completed your first roadmap task', icon: '📚', xp: 40 },
  { title: 'On Fire', desc: 'Maintain a 7-day learning streak', icon: '🔥', xp: 50 },
  { title: 'Career Ready', desc: 'Reach 80%+ career readiness score', icon: '🏆', xp: 100 },
];

export default function ProgressPage() {
  const { user, logout } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);

  const initials = (user?.full_name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    Promise.all([
      progressApi.getDashboard().catch(() => null),
      profileApi.getSkills().catch(() => []),
    ]).then(([dash, sk]) => {
      if (dash) setMetrics(dash);
      setSkills(sk || []);
    });
  }, []);

  const activity = metrics?.weekly_activity || [
    { day: 'Mon', hours: 1.5, tasks: 1 },
    { day: 'Tue', hours: 2.0, tasks: 2 },
    { day: 'Wed', hours: 1.0, tasks: 1 },
    { day: 'Thu', hours: 2.5, tasks: 2 },
    { day: 'Fri', hours: 1.5, tasks: 1 },
    { day: 'Sat', hours: 3.0, tasks: 3 },
    { day: 'Sun', hours: 2.0, tasks: 1 },
  ];

  const totalHours = activity.reduce((acc, d) => acc + d.hours, 0);
  const totalTasks = activity.reduce((acc, d) => acc + d.tasks, 0);
  const earnedTitles = new Set((metrics?.recent_achievements || []).map((a) => a.title));

  return (
    <AppLayout
      pageTitle="My Progress"
      currentPath="/progress"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">📈 My Progress</h1>
          <p className="text-sm text-text-secondary">
            Track your study consistency, skill growth, and unlocked milestones.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Study Hours (Week)</p>
              <p className="text-2xl font-extrabold text-navy">{totalHours.toFixed(1)}h</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-50 text-success flex items-center justify-center">
              <CheckSquare size={22} />
            </div>
            <div>
              <p className="text-xs text-text-secondary">Tasks Done</p>
              <p className="text-2xl font-extrabold text-navy">{totalTasks}</p>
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

        {/* Activity Chart */}
        <Card>
          <h3 className="font-bold text-navy mb-4">Weekly Learning Activity</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activity}>
                <defs>
                  <linearGradient id="orangeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D99335" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#D99335" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#D99335"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#orangeFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Skills Matrix */}
        <Card>
          <h3 className="font-bold text-navy mb-4">Your Tracked Skills ({skills.length})</h3>
          {skills.length === 0 ? (
            <p className="text-sm text-text-secondary">
              Complete onboarding to see your tracked skills here.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {skills.map((s) => (
                <div key={s.id} className="p-3.5 rounded-xl bg-cream flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm text-navy">{s.name}</p>
                    <p className="text-xs text-text-secondary capitalize">{s.category}</p>
                  </div>
                  <Badge variant="warning" size="sm">
                    {s.proficiency_level}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Achievements */}
        <Card>
          <h3 className="font-bold text-navy mb-4">Achievements Gallery</h3>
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
