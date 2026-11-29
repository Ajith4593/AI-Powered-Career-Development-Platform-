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
  const [detailCareer, setDetailCareer] = useState<CareerPath | null>(null);
  const [refreshingAi, setRefreshingAi] = useState(false);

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
        const [list, prof] = await Promise.all([
          careersApi.getCareers(),
          profileApi.getProfile().catch(() => null),
        ]);
        setCareers(list || []);
        if (prof?.target_career) setTargetCareer(prof.target_career);
      } catch {
        toast.error('Could not load career paths from server.');
        setCareers([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAiRefresh = async () => {
    setRefreshingAi(true);
    try {
      const recs = await careersApi.getRecommendations();
      if (recs?.length) {
        setCareers(recs);
        toast.success('Updated AI career match scores!');
      }
    } catch {
      toast.error('AI recommendations timed out. Showing skill-based matches.');
    } finally {
      setRefreshingAi(false);
    }
  };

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
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" loading={refreshingAi} onClick={handleAiRefresh}>
              <Sparkles size={15} className="mr-1.5" /> AI Match Refresh
            </Button>
            {compareIds.length === 2 && (
              <Button onClick={() => setCompareOpen(true)} leftIcon={<GitCompare size={16} />}>
                Compare Selected (2)
              </Button>
            )}
          </div>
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

                    <div className="flex items-center justify-between gap-2 pt-5 mt-5 border-t border-gray-100">
                      <div className="flex items-center gap-1.5">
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
                          variant="outline"
                          onClick={() => setDetailCareer(career)}
                        >
                          Details
                        </Button>
                      </div>

                      <Button
                        size="sm"
                        variant={isSelected ? 'secondary' : 'primary'}
                        onClick={() => handleSelectCareer(career.title)}
                        leftIcon={isSelected ? <CheckCircle2 size={14} /> : undefined}
                      >
                        {isSelected ? 'Target Career' : 'Select Career'}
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
      {/* Career Details Modal */}
      <Modal
        isOpen={!!detailCareer}
        onClose={() => setDetailCareer(null)}
        title={detailCareer ? `${detailCareer.icon} ${detailCareer.title}` : 'Career Details'}
        size="md"
      >
        {detailCareer && (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary leading-relaxed">{detailCareer.description}</p>
            <div className="bg-cream rounded-xl p-3.5 text-xs text-navy space-y-1">
              <p><strong>Skill Match:</strong> {detailCareer.match_percentage}%</p>
              <p><strong>Difficulty:</strong> {detailCareer.difficulty}</p>
              <p><strong>Recommended Next Step:</strong> {detailCareer.next_action}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-navy mb-2">Required Technical Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {detailCareer.required_skills.map((s) => (
                  <span key={s} className="px-2.5 py-1 rounded-lg bg-cream text-navy text-xs font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  handleSelectCareer(detailCareer.title);
                  setDetailCareer(null);
                  navigate('/skill-gap');
                }}
              >
                Analyze Skill Gaps →
              </Button>
              <Button
                onClick={() => {
                  handleSelectCareer(detailCareer.title);
                  setDetailCareer(null);
                }}
              >
                Select This Career
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
