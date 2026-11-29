import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend,
} from 'recharts'
import {
  CheckCircle2, Circle, Map, Zap,
  Target, BookOpen, MessageSquare, ChevronRight, AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { AppLayout } from '@/components/layout/AppLayout'
import { useAuth } from '@/context/AuthContext'
import { progressApi, roadmapApi } from '@/services/api'
import type { DashboardMetrics } from '@/types'

// ─── Demo data ────────────────────────────────────────────────

const DEMO: DashboardMetrics = {
  career_readiness_score: 42,
  profile_completion: 70,
  learning_streak: 3,
  skills_mastered: 8,
  skills_remaining: 12,
  roadmap_completion: 23,
  recommended_career: 'Full Stack Developer',
  weekly_activity: [
    { day: 'Mon', hours: 1.5, tasks: 2 },
    { day: 'Tue', hours: 2.0, tasks: 3 },
    { day: 'Wed', hours: 0.5, tasks: 1 },
    { day: 'Thu', hours: 2.5, tasks: 4 },
    { day: 'Fri', hours: 1.0, tasks: 2 },
    { day: 'Sat', hours: 3.0, tasks: 5 },
    { day: 'Sun', hours: 0.0, tasks: 0 },
  ],
  recent_achievements: [
    { title: 'Profile Complete', description: 'Filled in your student profile', earned_at: '2024-01-10', icon: '🎯' },
    { title: 'First Day Streak', description: 'Logged in and studied on day 1', earned_at: '2024-01-11', icon: '🔥' },
    { title: 'Roadmap Started', description: 'Generated your first learning roadmap', earned_at: '2024-01-12', icon: '🚀' },
    { title: 'First Task Complete', description: 'Marked your first task as done', earned_at: '2024-01-13', icon: '📚' },
  ],
  upcoming_tasks: [
    { title: 'Learn HTML Basics', skill_category: 'Frontend', priority: 'high', week_number: 1 },
    { title: 'CSS Flexbox & Grid', skill_category: 'Frontend', priority: 'high', week_number: 1 },
    { title: 'JavaScript Fundamentals', skill_category: 'Programming', priority: 'high', week_number: 2 },
    { title: 'React Components', skill_category: 'Framework', priority: 'medium', week_number: 3 },
    { title: 'Node.js Basics', skill_category: 'Backend', priority: 'medium', week_number: 4 },
  ],
}

const RADAR_DATA = [
  { subject: 'Languages', A: 65, fullMark: 100 },
  { subject: 'Frameworks', A: 40, fullMark: 100 },
  { subject: 'Tools', A: 55, fullMark: 100 },
  { subject: 'Databases', A: 30, fullMark: 100 },
  { subject: 'DevOps', A: 20, fullMark: 100 },
  { subject: 'Soft Skills', A: 70, fullMark: 100 },
]

// ─── Helpers ──────────────────────────────────────────────────

function readinessColor(score: number) {
  if (score < 40) return '#ef4444'
  if (score < 70) return '#D99335'
  return '#269B72'
}

function priorityBadge(p: string) {
  const map: Record<string, string> = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-orange/20 text-orange',
    low: 'bg-green-100 text-green-700',
  }
  return map[p] ?? 'bg-gray-100 text-gray-600'
}

// ─── Skeleton ─────────────────────────────────────────────────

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

// ─── Circular Progress Ring ───────────────────────────────────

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
        style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease' }}
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontSize={size > 80 ? 18 : 14} fontWeight="bold" fill={color}>
        {score}%
      </text>
    </svg>
  )
}

// ─── Calendar mini-view ───────────────────────────────────────

function StreakCalendar({ streak }: { streak: number }) {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className="flex gap-1 mt-2">
      {days.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-0.5">
          <div className={`w-6 h-6 rounded-md text-[10px] flex items-center justify-center font-bold ${i < streak % 7 ? 'bg-orange text-white' : 'bg-black/8 text-navy/40'}`}>
            {d}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── DashboardPage ────────────────────────────────────────────

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardMetrics | null>(null)
  const [isDemo, setIsDemo] = useState(false)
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
    try {
      const d = await progressApi.getDashboard()
      setData(d)
      setIsDemo(false)
    } catch {
      setData(DEMO)
      setIsDemo(true)
    } finally {
      setLoading(false)
    }
  }, [])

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

  const metrics = data ?? DEMO

  const containerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  }

  return (
    <AppLayout
      pageTitle={`Welcome back, ${firstName}!`}
      currentPath="/dashboard"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Demo banner */}
        <AnimatePresence>
          {isDemo && !loading && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-orange/10 border border-orange/30 rounded-xl px-4 py-3 text-sm"
            >
              <AlertCircle size={18} className="text-orange shrink-0" />
              <span className="text-navy/80">
                <strong>Demo Data</strong> — Complete your profile to see real data.
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-navy/60 text-sm">Here's your career progress overview</p>

        {/* Row 1 — Metrics */}
        {loading ? <MetricsSkeleton /> : (
          <motion.div
            variants={containerVariants} initial="hidden" animate="show"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Career Readiness */}
            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-black/5 flex flex-col items-center gap-2">
              <CircularProgress score={metrics.career_readiness_score} />
              <p className="font-semibold text-navy text-sm text-center">Career Readiness</p>
              <p className="text-xs text-navy/50 text-center">
                Target: {metrics.recommended_career || 'Not set yet'}
              </p>
            </motion.div>

            {/* Learning Streak */}
            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-black/5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">🔥</span>
                <span className="text-3xl font-bold text-navy">{metrics.learning_streak}</span>
                <span className="text-sm text-navy/60 mt-1">Days</span>
              </div>
              <p className="text-xs text-navy/50 font-medium mb-1">Keep it up!</p>
              <StreakCalendar streak={metrics.learning_streak} />
            </motion.div>

            {/* Skills Mastered */}
            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-black/5">
              <CheckCircle2 size={24} className="text-green-500 mb-2" />
              <p className="text-2xl font-bold text-navy">{metrics.skills_mastered} <span className="text-base font-normal text-navy/40">/ {metrics.skills_mastered + metrics.skills_remaining}</span></p>
              <p className="text-xs text-navy/60 mb-2">Skills Mastered</p>
              <div className="w-full bg-black/8 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-green-500 transition-all duration-700"
                  style={{ width: `${(metrics.skills_mastered / Math.max(1, metrics.skills_mastered + metrics.skills_remaining)) * 100}%` }}
                />
              </div>
              <p className="text-xs text-navy/40 mt-1">{metrics.skills_remaining} remaining</p>
            </motion.div>

            {/* Roadmap Progress */}
            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-5 shadow-sm border border-black/5">
              <Map size={24} className="text-orange mb-2" />
              <p className="text-2xl font-bold text-navy">{metrics.roadmap_completion}%</p>
              <p className="text-xs text-navy/60 mb-2">Roadmap Progress</p>
              <div className="w-full bg-black/8 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-green-500 transition-all duration-700"
                  style={{ width: `${metrics.roadmap_completion}%` }}
                />
              </div>
              <p className="text-xs text-navy/40 mt-1">Keep going!</p>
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
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Weekly Activity */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-black/5">
              <h3 className="font-semibold text-navy mb-4">📅 This Week's Activity</h3>
              {metrics.weekly_activity.every(d => d.hours === 0) ? (
                <div className="h-48 flex items-center justify-center text-navy/40 text-sm">
                  Start learning to see your activity!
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

            {/* Skill Radar */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-black/5">
              <h3 className="font-semibold text-navy mb-4">🕸️ Skills Breakdown</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={RADAR_DATA}>
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#1E232D80' }} />
                  <Radar name="Your Skills" dataKey="A" stroke="#D99335" fill="#D99335" fillOpacity={0.3} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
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
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Upcoming Tasks */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-black/5 lg:col-span-2">
              <h3 className="font-semibold text-navy mb-4">📋 My Upcoming Tasks</h3>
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
                        ? <CheckCircle2 size={20} className="text-green-500" />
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
            </div>

            {/* Recent Achievements */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-black/5">
              <h3 className="font-semibold text-navy mb-4">🏆 Recent Achievements</h3>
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
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-navy rounded-2xl p-6"
        >
          <h3 className="font-semibold text-white mb-4">⚡ Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { emoji: '🎯', label: 'Assess My Skills', href: '/skill-gap', icon: Target },
              { emoji: '🗺️', label: 'Explore Careers', href: '/careers', icon: Map },
              { emoji: '📋', label: 'Generate Roadmap', href: '/roadmap', icon: BookOpen },
              { emoji: '🤖', label: 'Ask AI Mentor', href: '/chat', icon: MessageSquare },
            ].map(({ emoji, label, href }) => (
              <motion.button
                key={href}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(href)}
                className="flex flex-col items-center gap-2 bg-white/10 hover:bg-orange transition-all duration-200 rounded-xl p-4 text-white group"
              >
                <span className="text-2xl">{emoji}</span>
                <span className="text-xs font-medium text-center">{label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Row 5 — Recommended Career */}
        {loading ? <Skeleton className="h-36" /> : (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-black/5"
          >
            {metrics.recommended_career ? (
              <>
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <h3 className="font-bold text-navy text-lg">🎯 Your Recommended Career: {metrics.recommended_career}</h3>
                    <p className="text-navy/60 text-sm mt-1">Based on your skills and goals, this is your best-fit career path.</p>
                  </div>
                  <div className="flex gap-3 flex-wrap">
                    <button
                      onClick={() => navigate('/careers')}
                      className="text-sm border border-navy/20 text-navy px-4 py-2 rounded-xl hover:bg-cream transition-colors"
                    >
                      View Career Details →
                    </button>
                    <button
                      onClick={() => navigate('/roadmap')}
                      className="text-sm bg-orange text-white px-4 py-2 rounded-xl hover:bg-orange/90 transition-colors font-semibold"
                    >
                      Generate Roadmap →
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
                      transition={{ duration: 0.8, delay: 0.3 }}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-semibold text-navy/60 mb-2">TOP 3 SKILLS TO LEARN</p>
                  <div className="flex flex-wrap gap-2">
                    {['React', 'Node.js', 'PostgreSQL'].map(s => (
                      <span key={s} className="text-xs bg-orange/10 text-orange border border-orange/20 px-3 py-1 rounded-full font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Zap size={32} className="text-orange shrink-0" />
                <div>
                  <h3 className="font-semibold text-navy">Take the career quiz to get your recommendation</h3>
                  <p className="text-navy/50 text-sm">We'll match you to the perfect career path based on your skills.</p>
                </div>
                <button
                  onClick={() => navigate('/careers')}
                  className="ml-auto shrink-0 bg-orange text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange/90 transition-colors"
                >
                  Explore Careers
                </button>
              </div>
            )}
          </motion.div>
        )}

      </div>
    </AppLayout>
  )
}
