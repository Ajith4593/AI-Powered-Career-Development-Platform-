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
import {
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  AlertCircle,
  Plus,
  Trash2,
  Upload,
  FileText,
  Sparkles,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { skillsApi, profileApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CircularProgress } from '@/components/ui/Progress';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import type { DocumentAnalysisReport, Skill, SkillGap } from '@/types';

const CAREER_OPTIONS = [
  { id: 'full_stack_dev', title: 'Full Stack Developer' },
  { id: 'python_backend_dev', title: 'Python Backend Developer' },
  { id: 'ai_ml_engineer', title: 'AI / ML Engineer' },
  { id: 'data_scientist', title: 'Data Scientist' },
  { id: 'data_analyst', title: 'Data Analyst' },
  { id: 'cloud_engineer', title: 'Cloud Engineer' },
  { id: 'cybersecurity_analyst', title: 'Cybersecurity Analyst' },
  { id: 'mobile_app_developer', title: 'Mobile App Developer' },
];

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
  const [selectedCareerId, setSelectedCareerId] = useState('full_stack_dev');
  const [targetCareerTitle, setTargetCareerTitle] = useState('Full Stack Developer');
  const [activeTab, setActiveTab] = useState<'overview' | 'missing' | 'improve'>('overview');
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [userSkills, setUserSkills] = useState<Skill[]>([]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced' | 'expert'>('intermediate');
  const [savingSkill, setSavingSkill] = useState(false);
  const [docReport, setDocReport] = useState<DocumentAnalysisReport | null>(null);
  const [analyzingDoc, setAnalyzingDoc] = useState(false);
  const [syncingDocSkills, setSyncingDocSkills] = useState(false);

  const initials = (user?.full_name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      try {
        const prof = await profileApi.getProfile().catch(() => null);
        let initialId = 'full_stack_dev';
        if (prof?.target_career) {
          setTargetCareerTitle(prof.target_career);
          const norm = (s: string) => s.toLowerCase().replace(/\s*\/\s*/g, '/').trim();
          const match = CAREER_OPTIONS.find(
            (c) => norm(c.title) === norm(prof.target_career)
          );
          if (match) initialId = match.id;
        }
        setSelectedCareerId(initialId);
        const gapRes = await skillsApi.getSkillGap(initialId);
        setGap(gapRes);
      } catch {
        toast.error('Could not load skill gap analysis.');
        setGap(null);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  const handleCareerChange = async (careerId: string) => {
    setSelectedCareerId(careerId);
    const found = CAREER_OPTIONS.find((c) => c.id === careerId);
    if (found) setTargetCareerTitle(found.title);
    setLoading(true);
    try {
      const gapRes = await skillsApi.getSkillGap(careerId);
      setGap(gapRes);
    } catch {
      toast.error('Could not load skill gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  const openSkillEditor = async () => {
    setEditModalOpen(true);
    try {
      const list = await profileApi.getSkills();
      setUserSkills(list || []);
    } catch {
      setUserSkills([]);
    }
  };

  const handleAddQuickSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setSavingSkill(true);
    try {
      const created = await profileApi.addSkill({
        name: newSkillName.trim(),
        category: 'programming',
        proficiency_level: newSkillLevel,
        years_experience: 1,
        is_target_skill: false,
        target_proficiency: 'advanced',
      });
      setUserSkills((prev) => {
        const filtered = prev.filter((s) => s.id !== created.id);
        return [...filtered, created];
      });
      setNewSkillName('');
      const refreshed = await skillsApi.getSkillGap(selectedCareerId);
      setGap(refreshed);
      toast.success('Skill saved & gap updated!');
    } catch {
      toast.error('Could not save skill.');
    } finally {
      setSavingSkill(false);
    }
  };

  const handleRemoveQuickSkill = async (skillId: number) => {
    try {
      await profileApi.deleteSkill(skillId);
      setUserSkills((prev) => prev.filter((s) => s.id !== skillId));
      const refreshed = await skillsApi.getSkillGap(selectedCareerId);
      setGap(refreshed);
      toast.success('Skill removed');
    } catch {
      toast.error('Could not remove skill.');
    }
  };

  const handleDocumentUpload = async (file: File | undefined) => {
    if (!file) return;
    setAnalyzingDoc(true);
    try {
      const report = await skillsApi.analyzeDocument(file, selectedCareerId);
      setDocReport(report);
      setGap(report.skill_gap);
      toast.success(`Analyzed ${report.filename} for ${report.target_career}!`);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Could not analyze uploaded document.';
      toast.error(typeof msg === 'string' ? msg : 'Document analysis failed.');
    } finally {
      setAnalyzingDoc(false);
    }
  };

  const handleSyncDetectedSkills = async () => {
    if (!docReport?.detected_skills?.length) return;
    setSyncingDocSkills(true);
    try {
      await Promise.all(
        docReport.detected_skills.map((sk) =>
          profileApi.addSkill({
            name: sk.name,
            category: 'programming',
            proficiency_level: sk.level,
            years_experience: 1,
            is_target_skill: false,
            target_proficiency: 'advanced',
          })
        )
      );
      toast.success(`Synced ${docReport.detected_skills.length} skills to your profile!`);
      const refreshed = await skillsApi.getSkillGap(selectedCareerId);
      setGap(refreshed);
    } catch {
      toast.error('Could not sync detected skills.');
    } finally {
      setSyncingDocSkills(false);
    }
  };

  const data = gap ?? {
    existing_skills: [],
    missing_skills: [],
    improvement_skills: [],
    overall_readiness: 0,
    summary: 'Complete your onboarding skills to run a personalized skill gap analysis.',
  };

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

  const strengths = data.existing_skills.filter((s) => s.gap <= 1);
  const highPriorityGaps = data.missing_skills.filter((m) => m.priority === 'high');

  return (
    <AppLayout
      pageTitle="Skill Gap Analysis"
      currentPath="/skill-gap"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">🎯 Skill Gap Analysis</h1>
            <p className="text-sm text-text-secondary">
              Comparing your current skills against{' '}
              <span className="font-semibold text-navy">{targetCareerTitle}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCareerId}
              onChange={(e) => handleCareerChange(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-navy"
            >
              {CAREER_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  Target: {c.title}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={openSkillEditor} leftIcon={<Plus size={15} />}>
              Edit Skills
            </Button>
            <Button onClick={() => navigate('/roadmap')} rightIcon={<ArrowRight size={16} />}>
              Generate My Learning Roadmap
            </Button>
          </div>
        </div>

        {/* Resume / Document Skill Gap Analyzer */}
        <Card className="border-2 border-dashed border-brand-border bg-white/90">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange flex items-center justify-center shrink-0">
                <FileText size={22} />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy">
                  Resume &amp; Document Skill Gap Analyzer
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Upload your resume, transcript, or project document (.pdf, .docx, .txt, .md) to generate an AI analysis report and skill gap breakdown for <span className="font-semibold text-navy">{targetCareerTitle}</span>.
                </p>
              </div>
            </div>

            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy/90 cursor-pointer shrink-0 transition-colors">
              {analyzingDoc ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Analyzing Document...
                </>
              ) : (
                <>
                  <Upload size={15} /> Upload Resume / Doc
                </>
              )}
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md"
                disabled={analyzingDoc}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  handleDocumentUpload(f);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>

          {docReport && (
            <div className="mt-5 pt-5 border-t border-brand-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-orange" />
                  <span className="font-bold text-sm text-navy">
                    Analysis Report: {docReport.filename}
                  </span>
                  <Badge variant={docReport.ai_powered ? 'success' : 'warning'} size="sm">
                    {docReport.ai_powered ? 'AI Report' : 'Skill Scan Report'}
                  </Badge>
                </div>

                {docReport.detected_skills.length > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    loading={syncingDocSkills}
                    onClick={handleSyncDetectedSkills}
                  >
                    Save {docReport.detected_skills.length} Detected Skills to Profile
                  </Button>
                )}
              </div>

              <p className="text-sm text-text-primary bg-cream rounded-2xl p-4 border border-brand-border leading-relaxed">
                {docReport.report_summary}
              </p>

              {docReport.detected_skills.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-navy mb-2">
                    Detected Skills ({docReport.detected_skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {docReport.detected_skills.map((s) => (
                      <span
                        key={s.name}
                        className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange border border-orange-200 text-xs font-semibold"
                      >
                        {s.name} · <span className="capitalize">{s.level}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-green-50/70 border border-green-100 rounded-2xl p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-success mb-2">
                    Document Strengths
                  </h4>
                  <ul className="space-y-1.5 text-xs text-navy list-disc ml-4">
                    {docReport.strengths.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-red-50/70 border border-red-100 rounded-2xl p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-error mb-2">
                    Gaps &amp; Weaknesses
                  </h4>
                  <ul className="space-y-1.5 text-xs text-navy list-disc ml-4">
                    {docReport.weaknesses.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-cream border border-brand-border rounded-2xl p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-orange mb-2">
                    Recommendations
                  </h4>
                  <ul className="space-y-1.5 text-xs text-navy list-disc ml-4">
                    {docReport.recommendations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </Card>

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
                  <h2 className="text-xl font-bold">
                    Overall Career Readiness: {data.overall_readiness}%
                  </h2>
                  <p className="text-sm text-gray-300 leading-relaxed">{data.summary}</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2 text-xs">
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

            {/* Strengths & Weaknesses Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck size={20} className="text-success" />
                  <h3 className="font-bold text-navy">Your Strengths</h3>
                </div>
                {strengths.length === 0 && data.existing_skills.length === 0 ? (
                  <p className="text-sm text-text-secondary">
                    Add your current skills in your profile to highlight strengths for {targetCareerTitle}.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(strengths.length > 0 ? strengths : data.existing_skills).map((s) => (
                      <span
                        key={s.name}
                        className="px-3 py-1.5 rounded-xl bg-green-50 text-green-700 border border-green-200 text-xs font-semibold"
                      >
                        ✓ {s.name} ({s.level})
                      </span>
                    ))}
                  </div>
                )}
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle size={20} className="text-orange-500" />
                  <h3 className="font-bold text-navy">Key Weaknesses & Priority Gaps</h3>
                </div>
                {highPriorityGaps.length === 0 && data.improvement_skills.length === 0 ? (
                  <p className="text-sm text-success font-medium">
                    Great news — no critical gaps detected! Focus on portfolio projects.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {highPriorityGaps.map((m) => (
                      <span
                        key={m.name}
                        className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold"
                      >
                        ! Missing: {m.name} (High Priority)
                      </span>
                    ))}
                    {data.improvement_skills.map((imp) => (
                      <span
                        key={imp.name}
                        className="px-3 py-1.5 rounded-xl bg-orange-50 text-orange-700 border border-orange-200 text-xs font-semibold"
                      >
                        ↑ Level up: {imp.name} ({imp.current_level} → {imp.target_level})
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 pb-2 overflow-x-auto">
              {[
                { id: 'overview', label: 'Skills Overview Chart' },
                { id: 'missing', label: `Missing Skills (${data.missing_skills.length})` },
                { id: 'improve', label: `Skills to Improve (${data.improvement_skills.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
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
                    <p className="text-sm text-text-secondary">
                      No matching skills yet. Start with the missing skills tab!
                    </p>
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
                {data.improvement_skills.length === 0 ? (
                  <Card className="sm:col-span-2 text-center py-8 text-sm text-text-secondary">
                    No partial skills requiring upgrade for this role.
                  </Card>
                ) : (
                  data.improvement_skills.map((item) => (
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
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick Edit Skills Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Quick Edit Your Skills"
        size="md"
      >
        <div className="space-y-4">
          <form onSubmit={handleAddQuickSkill} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Skill (e.g. React, Docker, SQL)"
              className="flex-1 px-3 py-2 rounded-xl border border-brand-border text-sm focus:outline-none focus:border-orange"
            />
            <select
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-brand-border text-sm bg-white"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
            <Button type="submit" size="sm" loading={savingSkill}>
              Save
            </Button>
          </form>

          <div className="max-h-60 overflow-y-auto space-y-2">
            {userSkills.length === 0 ? (
              <p className="text-xs text-text-secondary text-center py-4">No skills saved yet.</p>
            ) : (
              userSkills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-cream text-sm"
                >
                  <div>
                    <span className="font-semibold text-navy">{s.name}</span>
                    <span className="ml-2 text-xs text-text-secondary capitalize">({s.proficiency_level})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveQuickSkill(s.id)}
                    className="text-text-secondary hover:text-error p-1"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
