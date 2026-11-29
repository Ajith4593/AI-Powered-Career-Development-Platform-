import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Download, Map as MapIcon } from 'lucide-react';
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
      toast.success(`Generated personalized roadmap for ${targetCareer}!`);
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
    // Optimistic update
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
      toast.success(nextCompleted ? 'Task marked complete! 🎉' : 'Task reopened');
    } catch {
      toast.error('Could not update task status.');
    }
  };

  const groupedWeeks = useMemo(() => {
    if (!roadmap?.tasks) return [];
    const map: Record<number, CardTask[]> = {};
    for (const t of roadmap.tasks) {
      const wk = t.week_number || 1;
      if (!map[wk]) map[wk] = [];
      const prio =
        t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Medium';
      map[wk].push({
        id: String(t.id),
        title: t.title,
        description: t.description || 'Complete this milestone and practice with a small project.',
        skillCategory: t.skill_category || 'Core Skill',
        priority: prio,
        estimatedHours: '4–6 hours',
        resources: (t.resources || []).map(parseResourceString),
        completed: t.is_completed,
        week: wk,
      });
    }
    return Object.entries(map)
      .map(([week, tasks]) => ({ weekNumber: Number(week), tasks }))
      .sort((a, b) => a.weekNumber - b.weekNumber);
  }, [roadmap]);

  const pct =
    roadmap && roadmap.total_tasks > 0
      ? Math.round((roadmap.completed_tasks / roadmap.total_tasks) * 100)
      : 0;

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
            <h1 className="text-2xl font-extrabold text-navy">🗺️ My Learning Roadmap</h1>
            <p className="text-sm text-text-secondary">
              {roadmap
                ? `${roadmap.career_path} • ${roadmap.estimated_weeks} weeks | ${roadmap.total_tasks} tasks | ${pct}% complete`
                : 'Generate a personalized week-by-week plan tailored to your skill gaps'}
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
                onClick={() => toast('PDF export coming soon!', { icon: '📄' })}
                leftIcon={<Download size={16} />}
              >
                Export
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
              Select your target career above and let CareerCompass AI create a structured,
              week-by-week roadmap with curated resources.
            </p>
            <Button size="lg" loading={generating} onClick={handleGenerate} leftIcon={<Sparkles size={18} />}>
              Generate My Roadmap
            </Button>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-4 gap-6 items-start">
            <div className="lg:col-span-3 space-y-6">
              {groupedWeeks.map((wk) => (
                <WeekSection
                  key={wk.weekNumber}
                  weekNumber={wk.weekNumber}
                  theme={wk.tasks[0]?.skillCategory || `Week ${wk.weekNumber} Focus`}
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
                  <p>{roadmap.estimated_weeks} weeks estimated</p>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
