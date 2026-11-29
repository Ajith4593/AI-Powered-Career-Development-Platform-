import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Download, Map as MapIcon, Calendar, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { roadmapApi, profileApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CircularProgress } from '@/components/ui/Progress';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import WeekSection from '@/components/roadmap/WeekSection';
import type { RoadmapTask as CardTask } from '@/components/roadmap/TaskCard';
import type { LearningRoadmap } from '@/types';

const CAREER_OPTIONS = [
  'Full Stack Developer',
  'Python Backend Developer',
  'AI / ML Engineer',
  'Data Scientist',
  'Data Analyst',
  'Cloud Engineer',
  'Cybersecurity Analyst',
  'Mobile App Developer',
];

type PlanPhase = 'all' | '30' | '60' | '90';

function parseResourceString(str: string): { title: string; url: string; type: 'docs' | 'article' } {
  const match = str.match(/^(.*?)\s*\((https?:\/\/[^)]+)\)$/);
  if (match) {
    return { title: match[1].trim(), url: match[2], type: 'docs' };
  }
  return { title: str, url: 'https://developer.mozilla.org', type: 'article' };
}

export default function RoadmapPage() {
  const { user, logout } = useAuth();
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(null);
  const [targetCareer, setTargetCareer] = useState('Full Stack Developer');
  const [phaseFilter, setPhaseFilter] = useState<PlanPhase>('all');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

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
        const [rm, prof] = await Promise.all([
          roadmapApi.getRoadmap().catch(() => null),
          profileApi.getProfile().catch(() => null),
        ]);
        if (prof?.target_career) setTargetCareer(prof.target_career);
        setRoadmap(rm);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const created = await roadmapApi.generateRoadmap(targetCareer);
      setRoadmap(created);
      setPhaseFilter('all');
      toast.success(`Generated personalized 30/60/90-day roadmap for ${targetCareer}!`);
    } catch {
      toast.error('Could not generate roadmap. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (taskIdStr: string) => {
    if (!roadmap) return;
    const taskId = Number(taskIdStr);
    const current = roadmap.tasks.find((t) => t.id === taskId);
    if (!current) return;

    const nextCompleted = !current.is_completed;
    setRoadmap((prev) => {
      if (!prev) return prev;
      const tasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, is_completed: nextCompleted } : t
      );
      return {
        ...prev,
        tasks,
        completed_tasks: tasks.filter((t) => t.is_completed).length,
      };
    });

    try {
      await roadmapApi.updateTask(taskId, { is_completed: nextCompleted });
      toast.success(nextCompleted ? 'Daily task marked complete! 🎉' : 'Task reopened');
    } catch {
      toast.error('Could not update task status.');
    }
  };

  const { groupedWeeks, phaseStats } = useMemo(() => {
    if (!roadmap?.tasks?.length) {
      return {
        groupedWeeks: [],
        phaseStats: {
          '30': { done: 0, total: 0 },
          '60': { done: 0, total: 0 },
          '90': { done: 0, total: 0 },
        },
      };
    }

    const maxWeek = Math.max(...roadmap.tasks.map((t) => t.week_number || 1), 3);
    const p1End = Math.ceil(maxWeek / 3);
    const p2End = Math.ceil((maxWeek * 2) / 3);

    const getPhase = (wk: number): '30' | '60' | '90' => {
      if (wk <= p1End) return '30';
      if (wk <= p2End) return '60';
      return '90';
    };

    const stats = {
      '30': { done: 0, total: 0 },
      '60': { done: 0, total: 0 },
      '90': { done: 0, total: 0 },
    };

    const map: Record<number, CardTask[]> = {};
    roadmap.tasks.forEach((t, idx) => {
      const wk = t.week_number || 1;
      const ph = getPhase(wk);
      stats[ph].total += 1;
      if (t.is_completed) stats[ph].done += 1;

      if (phaseFilter !== 'all' && ph !== phaseFilter) return;

      if (!map[wk]) map[wk] = [];
      const prio =
        t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Medium';
      const daySlot = (idx % 3) * 2 + 1;
      map[wk].push({
        id: String(t.id),
        title: `Day ${daySlot}–${daySlot + 1}: ${t.title}`,
        description: t.description || 'Complete this daily milestone and practice with a small exercise.',
        skillCategory: t.skill_category || 'Core Skill',
        priority: prio,
        estimatedHours: '2–3 hrs/day',
        resources: (t.resources || []).map(parseResourceString),
        completed: t.is_completed,
        week: wk,
      });
    });

    const weeks = Object.entries(map)
      .map(([week, tasks]) => ({ weekNumber: Number(week), tasks }))
      .sort((a, b) => a.weekNumber - b.weekNumber);

    return { groupedWeeks: weeks, phaseStats: stats };
  }, [roadmap, phaseFilter]);

  const pct =
    roadmap && roadmap.total_tasks > 0
      ? Math.round((roadmap.completed_tasks / roadmap.total_tasks) * 100)
      : 0;

  const handleExportMarkdown = () => {
    if (!roadmap) return;
    const lines: string[] = [
      `# ${roadmap.title}`,
      `**Target Career:** ${roadmap.career_path}`,
      `**Progress:** ${roadmap.completed_tasks}/${roadmap.total_tasks} tasks (${pct}%)`,
      '',
    ];
    for (const wk of groupedWeeks) {
      lines.push(`## Week ${wk.weekNumber}`);
      for (const t of wk.tasks) {
        lines.push(`- [${t.completed ? 'x' : ' '}] **${t.title}** (${t.priority}) — ${t.description}`);
      }
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${roadmap.career_path.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-roadmap.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Roadmap exported as Markdown!');
  };

  return (
    <AppLayout
      pageTitle="My Learning Roadmap"
      currentPath="/roadmap"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">🗺️ Personalized 30/60/90-Day Roadmap</h1>
            <p className="text-sm text-text-secondary">
              {roadmap
                ? `${roadmap.career_path} • ${roadmap.total_tasks} daily/weekly tasks | ${pct}% complete`
                : 'Generate a personalized 30/60/90-day plan with weekly schedules and resources'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={targetCareer}
              onChange={(e) => setTargetCareer(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-navy"
            >
              {CAREER_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <Button
              loading={generating}
              onClick={handleGenerate}
              leftIcon={<Sparkles size={16} />}
            >
              {roadmap ? 'Regenerate Roadmap' : 'Generate Roadmap'}
            </Button>

            {roadmap && (
              <Button
                variant="outline"
                onClick={handleExportMarkdown}
                leftIcon={<Download size={16} />}
              >
                Export .MD
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : !roadmap ? (
          <Card className="text-center py-14 max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto">
              <MapIcon size={32} />
            </div>
            <h2 className="text-xl font-bold text-navy">No Learning Roadmap Yet</h2>
            <p className="text-sm text-text-secondary max-w-md mx-auto">
              Select your target career above and let CareerCompass AI create a structured
              30/60/90-day roadmap with weekly schedules, daily tasks, and curated resources.
            </p>
            <Button size="lg" loading={generating} onClick={handleGenerate} leftIcon={<Sparkles size={18} />}>
              Generate My 30/60/90-Day Roadmap
            </Button>
          </Card>
        ) : (
          <>
            {/* 30 / 60 / 90-Day Milestone Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { key: '30' as const, label: 'Days 1–30: Foundation', desc: 'Core syntax, fundamentals & setup' },
                { key: '60' as const, label: 'Days 31–60: Builder', desc: 'Frameworks, APIs & real projects' },
                { key: '90' as const, label: 'Days 61–90: Job-Ready', desc: 'Testing, deployment & portfolio' },
              ].map((m) => {
                const st = phaseStats[m.key];
                const active = phaseFilter === m.key;
                const handleExportMarkdown = () => {
    if (!roadmap) return;
    const lines: string[] = [
      `# ${roadmap.title}`,
      `**Target Career:** ${roadmap.career_path}`,
      `**Progress:** ${roadmap.completed_tasks}/${roadmap.total_tasks} tasks (${pct}%)`,
      '',
    ];
    for (const wk of groupedWeeks) {
      lines.push(`## Week ${wk.weekNumber}`);
      for (const t of wk.tasks) {
        lines.push(`- [${t.completed ? 'x' : ' '}] **${t.title}** (${t.priority}) — ${t.description}`);
      }
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${roadmap.career_path.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-roadmap.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Roadmap exported as Markdown!');
  };

  return (
                  <button
                    key={m.key}
                    onClick={() => setPhaseFilter(active ? 'all' : m.key)}
                    className={`text-left p-4 rounded-2xl border transition-all ${
                      active
                        ? 'bg-navy text-white border-navy shadow-md'
                        : 'bg-white text-navy border-gray-100 hover:border-orange-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-500 flex items-center gap-1">
                        <Calendar size={13} /> {m.key}-Day Plan
                      </span>
                      <span className="text-xs font-semibold">
                        {st.done}/{st.total} tasks
                      </span>
                    </div>
                    <h3 className="font-bold text-sm">{m.label}</h3>
                    <p className={`text-xs mt-1 ${active ? 'text-gray-300' : 'text-text-secondary'}`}>
                      {m.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-4 gap-6 items-start">
              <div className="lg:col-span-3 space-y-6">
                {groupedWeeks.map((wk) => (
                  <WeekSection
                    key={wk.weekNumber}
                    weekNumber={wk.weekNumber}
                    theme={wk.tasks[0]?.skillCategory || `Week ${wk.weekNumber} Schedule`}
                    tasks={wk.tasks}
                    onToggleTask={handleToggleTask}
                  />
                ))}
              </div>

              <div className="space-y-4 lg:sticky lg:top-24">
                <Card className="text-center space-y-4">
                  <h3 className="font-bold text-navy">Roadmap Progress</h3>
                  <div className="flex justify-center">
                    <CircularProgress value={pct} size={110} strokeWidth={10} color="#269B72" />
                  </div>
                  <div className="text-sm text-text-secondary space-y-1">
                    <p>
                      <strong className="text-navy">{roadmap.completed_tasks}</strong> of{' '}
                      <strong className="text-navy">{roadmap.total_tasks}</strong> tasks completed
                    </p>
                    <p className="flex items-center justify-center gap-1 text-xs text-success font-medium">
                      <CheckCircle2 size={14} /> Click any task to mark complete
                    </p>
                  </div>
                  {phaseFilter !== 'all' && (
                    <Button size="sm" variant="outline" fullWidth onClick={() => setPhaseFilter('all')}>
                      Show All 90 Days
                    </Button>
                  )}
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
