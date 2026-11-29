// ─── Auth & User ─────────────────────────────────────────────

export interface User {
  id: number
  email: string
  full_name: string
  is_active: boolean
  created_at: string
}

export interface StudentProfile {
  id: number
  user_id: number
  education_level: string
  degree: string
  branch: string
  academic_year: string
  experience_level: string
  target_career: string
  target_industry: string
  profile_completion: number
  career_readiness_score: number
  learning_streak: number
  skills_mastered: number
  created_at: string
}

// ─── Skills ──────────────────────────────────────────────────

export interface Skill {
  id: number
  name: string
  category: string
  proficiency_level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  years_experience: number
  is_target_skill: boolean
  target_proficiency: string
}

// ─── Careers ─────────────────────────────────────────────────

export interface CareerPath {
  id: string
  title: string
  description: string
  match_percentage: number
  required_skills: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  avg_salary_range: string
  job_growth: string
  why_matches: string
  next_action: string
  icon: string
  color: string
}

// ─── Roadmap ─────────────────────────────────────────────────

export interface RoadmapTask {
  id: number
  title: string
  description: string
  skill_category: string
  priority: 'high' | 'medium' | 'low'
  week_number: number
  is_completed: boolean
  resources: string[]
  completed_at?: string
}

export interface LearningRoadmap {
  id: number
  career_path: string
  title: string
  description: string
  total_tasks: number
  completed_tasks: number
  estimated_weeks: number
  tasks: RoadmapTask[]
  created_at: string
}

// ─── Chat ─────────────────────────────────────────────────────

export interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface Conversation {
  id: number
  title: string
  created_at: string
  updated_at: string
  message_count: number
}

// ─── Skill Gap ───────────────────────────────────────────────

export interface SkillGap {
  existing_skills: Array<{
    name: string
    level: string
    target_level: string
    gap: number
  }>
  missing_skills: Array<{
    name: string
    priority: 'high' | 'medium' | 'low'
    estimated_weeks: number
  }>
  improvement_skills: Array<{
    name: string
    current_level: string
    target_level: string
    priority: string
  }>
  overall_readiness: number
  summary: string
}

export interface DocumentAnalysisReport {
  filename: string
  target_career: string
  detected_skills: Array<{
    name: string
    level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  }>
  report_summary: string
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
  ai_powered: boolean
  skill_gap: SkillGap
}

// ─── Dashboard ───────────────────────────────────────────────

export interface DashboardMetrics {
  career_readiness_score: number
  profile_completion: number
  learning_streak: number
  skills_mastered: number
  skills_remaining: number
  roadmap_completion: number
  recommended_career: string
  weekly_activity: Array<{
    day: string
    hours: number
    tasks: number
  }>
  recent_achievements: Array<{
    title: string
    description: string
    earned_at: string
    icon: string
  }>
  upcoming_tasks: Array<{
    id?: number
    title: string
    skill_category: string
    priority: string
    week_number: number
  }>
}

// ─── Auth Context ─────────────────────────────────────────────

export interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName: string) => Promise<void>
  logout: () => void
  isLoading: boolean
  isAuthenticated: boolean
}

// ─── API Response helpers ─────────────────────────────────────

export interface ApiError {
  detail: string | Array<{ loc: string[]; msg: string; type: string }>
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}
