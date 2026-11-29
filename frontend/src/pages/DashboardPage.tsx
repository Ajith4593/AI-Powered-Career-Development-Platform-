import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend,
} from 'recharts'
import {
  CheckCircle2, Circle, Map, Zap,
  Target, BookOpen, MessageSquare, ChevronRight, AlertCircle, RefreshCw,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { AppLayout } from '@/components/layout/AppLayout'
import { useAuth } from '@/context/AuthContext'
import { progressApi, roadmapApi, profileApi } from '@/services/api'
import type { DashboardMetrics, Skill } from '@/types'

const EMPTY_METRICS: DashboardMetrics = {
  career_readiness_score: 0,
  profile_completion: 0,
  learning_streak: 0,
  skills_mastered: 0,
  skills_remaining: 0,
  roadmap_completion: 0,
  recommended_career: '',
  weekly_activity: [],
  recent_achievements: [],
  upcoming_tasks: [],
}

const PROFICIENCY_SCORE: Record<string, number> = {
  beginner: 30,
  intermediate: 60,
  advanced: 85,
  expert: 100,
}

function readinessColor(score: number) {
  if (score < 40) return '#D9534F'
  if (score < 70) return '#D99335'
  return '#269B72'
}

function priorityBadge(p: string) {
  const map: Record<string, string> = {
    high: 'bg-red-100 text-red-700',
    critical: 'bg-red-100 text-red-700',
    medium: 'bg-orange/20 text-orange',
    low: 'bg-green-100 text-green-700',
  }
  return map[p] ?? 'bg-gray-100 text-gray-600'
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-black/8 rounded-xl ${className}`} />
}

function MetricsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-36" />
      ))}
    </div>
  )
}

function CircularProgress({ score, size = 90 }: { score: number; size?: number }) {
  const r = (size - 12) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (score / 100) * circumference
  const color = readinessColor(score)

  return (
    <svg width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#E5E7EB" strokeWidth={8} fill="none" />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        stroke={color} strokeWidth={8} fill="none"
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.8s ease' }}
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontSize={size > 80 ? 18 : 14} fontWeight="bold" fill={color}>
        {score}%
      </text>
    </svg>
  )
}

function StreakCalendar({ streak }: { streak: number }) {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className="flex gap-1.5 mt-2">
      {days.map((d, i) => {
        const active = i < Math.min(streak, 7)
        return (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-semibold ${active ? 'bg-orange text-white' : 'bg-black/8 text-navy/40'}`}>
              {d}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardMetrics | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [tasksDone, setTasksDone] = useState<Set<number>>(new Set())

  const firstName = user?.full_name?.split(' ')[0] ?? 'Student'
  const initials = (user?.full_name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const profile = await profileApi.getProfile()
      if (!profile.target_career && profile.profile_completion <= 15) {
        navigate('/onboarding', { replace: true })
        return
      }
      const [d, sk] = await Promise.all([
        progressApi.getDashboard(),
        profileApi.getSkills().catch(() => []),
      ])
      setData(d)
      setSkills(sk || [])
    } catch {
      setError(true)
      setData(EMPTY_METRICS)
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => { load() }, [load])

  const toggleTask = async (taskKey: number, taskId?: number) => {
    setTasksDone(prev => {
      const next = new Set(prev)
      if (next.has(taskKey)) next.delete(taskKey); else next.add(taskKey)
      return next
    })
    if (!taskId) {
      navigate('/roadmap')
      return
    }
    try {
      await roadmapApi.updateTask(taskId, { is_completed: !tasksDone.has(taskKey) })
      toast.success('Task updated!')
      await load()
    } catch {
      toast.error('Could not update task on server')
    }
  }

  const metrics = data ?? EMPTY_METRICS

  // Build real radar data from user's saved skills by category
  const categoryTotals: Record<string, { sum: number; count: number }> = {}
  for (const s of skills) {
    if (s.category === 'interests') continue
    const cat = s.category || 'other'
    if (!categoryTotals[cat]) categoryTotals[cat] = { sum: 0, count: 0 }
    categoryTotals[cat].sum += PROFICIENCY_SCORE[s.proficiency_level] || 30
    categoryTotals[cat].count += 1
  }
  const radarData = Object.entries(categoryTotals).map(([subject, val]) => ({
    subject: subject.charAt(0).toUpperCase() + subject.slice(1),
    A: Math.round(val.sum / val.count),
    fullMark: 100,
  }))

  const containerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  }

  return (
    <AppLayout
      pageTitle={`Welcome back, ${firstName}!`}
      currentPath="/dashboard"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {error && !loading && (
          <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} />
              <span>Could not reach the backend server. Please ensure the API is running.</span>
            </div>
            <button
              onClick={load}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-red-200 font-semibold text-xs hover:bg-red-100"
            >
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        )}

        <p className="text-navy/60 text-sm">Every small step takes you closer to your dream career.</p>

        {/* Row 1 — Metrics */}
        {loading ? <MetricsSkeleton /> : (
          <motion.div
            variants={containerVariants} initial="hidden" animate="show"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border flex flex-col items-center gap-2">
              <CircularProgress score={metrics.career_readiness_score} />
              <p className="font-semibold text-navy text-sm text-center">Career Readiness</p>
              <p className="text-xs text-navy/50 text-center">
                Target: {metrics.recommended_career || 'Not selected'}
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-3xl font-bold text-navy">{metrics.learning_streak}</span>
                <span className="text-sm text-navy/60 mt-1">Days</span>
              </div>
              <p className="text-xs text-navy/50 font-medium mb-1">Learning Streak</p>
              <StreakCalendar streak={metrics.learning_streak} />
            </motion.div>

            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border">
              <CheckCircle2 size={24} className="text-success mb-2" />
              <p className="text-2xl font-bold text-navy">
                {metrics.skills_mastered}{' '}
                <span className="text-base font-normal text-navy/40">
                  / {metrics.skills_mastered + metrics.skills_remaining}
                </span>
              </p>
              <p className="text-xs text-navy/60 mb-2">Skills Mastered</p>
              <div className="w-full bg-black/8 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-success transition-all duration-700"
                  style={{ width: `${(metrics.skills_mastered / Math.max(1, metrics.skills_mastered + metrics.skills_remaining)) * 100}%` }}
                />
              </div>
              <p className="text-xs text-navy/40 mt-1">{metrics.skills_remaining} remaining</p>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border">
              <Map size={24} className="text-orange mb-2" />
              <p className="text-2xl font-bold text-navy">{metrics.roadmap_completion}%</p>
              <p className="text-xs text-navy/60 mb-2">Roadmap Progress</p>
              <div className="w-full bg-black/8 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-success transition-all duration-700"
                  style={{ width: `${metrics.roadmap_completion}%` }}
                />
              </div>
              <p className="text-xs text-navy/40 mt-1">
                {metrics.upcoming_tasks.length > 0 ? 'Keep going!' : 'Generate a roadmap to start'}
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* Row 2 — Charts */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border">
              <h3 className="font-semibold text-navy mb-4">This Week&apos;s Activity</h3>
              {metrics.weekly_activity.length === 0 || metrics.weekly_activity.every(d => d.hours === 0) ? (
                <div className="h-48 flex flex-col items-center justify-center text-navy/50 text-sm gap-2">
                  <p>No study hours logged yet this week.</p>
                  <Link to="/progress" className="text-orange font-semibold text-xs hover:underline">
                    Log a study session →
                  </Link>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={metrics.weekly_activity} barSize={28}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#1E232D80' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#1E232D60' }} unit="h" />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                      formatter={(v: number) => [`${v}h`, 'Hours studied']}
                    />
                    <Bar dataKey="hours" fill="#D99335" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border">
              <h3 className="font-semibold text-navy mb-4">Skills Breakdown</h3>
              {radarData.length < 2 ? (
                <div className="h-48 flex flex-col items-center justify-center text-navy/50 text-sm gap-2 text-center px-4">
                  <p>Add skills across 2+ categories to visualize your skill radar.</p>
                  <Link to="/onboarding" className="text-orange font-semibold text-xs hover:underline">
                    Update Skills →
                  </Link>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#E5E7EB" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#1E232D80' }} />
                    <Radar name="Your Skills" dataKey="A" stroke="#D99335" fill="#D99335" fillOpacity={0.3} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>
        )}

        {/* Row 3 — Tasks + Achievements */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-72 lg:col-span-2" />
            <Skeleton className="h-72" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border lg:col-span-2">
              <h3 className="font-semibold text-navy mb-4">My Upcoming Tasks</h3>
              {metrics.upcoming_tasks.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-navy/50">You haven&apos;t generated your learning roadmap yet.</p>
                  <button
                    onClick={() => navigate('/roadmap')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange text-white text-xs font-semibold hover:bg-orange-dark transition-colors"
                  >
                    Generate My Roadmap <ChevronRight size={15} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {metrics.upcoming_tasks.slice(0, 5).map((task, i) => (
                      <motion.div
                        key={task.id ?? i}
                        whileHover={{ x: 3 }}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-cream transition-colors cursor-pointer"
                        onClick={() => toggleTask(i, task.id)}
                      >
                        <button className="shrink-0 text-navy/40 hover:text-orange transition-colors">
                          {tasksDone.has(i)
                            ? <CheckCircle2 size={20} className="text-success" />
                            : <Circle size={20} />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${tasksDone.has(i) ? 'line-through text-navy/40' : 'text-navy'}`}>
                            {task.title}
                          </p>
                          <p className="text-xs text-navy/50">Week {task.week_number} · {task.skill_category}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priorityBadge(task.priority)}`}>
                          {task.priority.toUpperCase()}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                  <Link to="/roadmap" className="flex items-center gap-1 mt-4 text-orange text-sm font-semibold hover:underline">
                    View Full Roadmap <ChevronRight size={16} />
                  </Link>
                </>
              )}
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-border">
              <h3 className="font-semibold text-navy mb-4">Recent Achievements</h3>
              {metrics.recent_achievements.length === 0 ? (
                <p className="text-sm text-navy/50 py-6">Complete onboarding or your first task to earn milestones.</p>
              ) : (
                <div className="space-y-3">
                  {metrics.recent_achievements.map((a, i) => (
                    <motion.div key={i} whileHover={{ x: 2 }} className="flex items-start gap-3">
                      <span className="text-xl">{a.icon}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy">{a.title}</p>
                        <p className="text-xs text-navy/50">{a.description}</p>
                        <p className="text-[10px] text-navy/30 mt-0.5">{new Date(a.earned_at).toLocaleDateString()}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
              <button
                onClick={() => navigate('/progress')}
                className="flex items-center gap-1 mt-4 text-orange text-sm font-semibold hover:underline"
              >
                View All <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {/* Row 4 — Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-navy rounded-2xl p-6"
        >
          <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Assess My Skills', href: '/skill-gap', icon: Target },
              { label: 'Explore Careers', href: '/careers', icon: Map },
              { label: 'Generate Roadmap', href: '/roadmap', icon: BookOpen },
              { label: 'Ask AI Mentor', href: '/chat', icon: MessageSquare },
            ].map(({ label, href, icon: Icon }) => (
              <motion.button
                key={href}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(href)}
                className="flex flex-col items-center gap-2 bg-white/10 hover:bg-orange transition-all duration-200 rounded-xl p-4 text-white"
              >
                <Icon size={22} />
                <span className="text-xs font-medium text-center">{label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Row 5 — Recommended Career */}
        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-brand-border"
          >
            {metrics.recommended_career ? (
              <>
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <h3 className="font-bold text-navy text-lg">Target Career: {metrics.recommended_career}</h3>
                    <p className="text-navy/60 text-sm mt-1">Your active career path based on your profile selection.</p>
                  </div>
                  <div className="flex gap-3 flex-wrap">
                    <button
                      onClick={() => navigate('/careers')}
                      className="text-sm border border-navy/20 text-navy px-4 py-2 rounded-xl hover:bg-cream transition-colors"
                    >
                      Explore Careers →
                    </button>
                    <button
                      onClick={() => navigate('/roadmap')}
                      className="text-sm bg-orange text-white px-4 py-2 rounded-xl hover:bg-orange-dark transition-colors font-semibold"
                    >
                      View Roadmap →
                    </button>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-navy/60">Current Career Readiness</span>
                    <span className="font-semibold text-orange">{metrics.career_readiness_score}%</span>
                  </div>
                  <div className="w-full bg-black/8 rounded-full h-3">
                    <motion.div
                      className="h-3 rounded-full bg-orange"
                      initial={{ width: 0 }}
                      animate={{ width: `${metrics.career_readiness_score}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Zap size={32} className="text-orange shrink-0" />
                <div>
                  <h3 className="font-semibold text-navy">Select your target domain to begin</h3>
                  <p className="text-navy/50 text-sm">Complete onboarding or explore careers to personalize your dashboard.</p>
                </div>
                <button
                  onClick={() => navigate('/onboarding')}
                  className="ml-auto shrink-0 bg-orange text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-dark transition-colors"
                >
                  Select Domain
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </AppLayout>
  )
}
