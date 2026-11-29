import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import type {
  User,
  StudentProfile,
  Skill,
  CareerPath,
  LearningRoadmap,
  RoadmapTask,
  ChatMessage,
  Conversation,
  SkillGap,
  DocumentAnalysisReport,
  DashboardMetrics,
} from '@/types'

// ─── Axios instance ───────────────────────────────────────────

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
})

// ─── Request interceptor: attach JWT ─────────────────────────

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('careercompass_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response interceptor: handle 401 ────────────────────────

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      window.location.pathname !== '/login' &&
      window.location.pathname !== '/register'
    ) {
      localStorage.removeItem('careercompass_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ─────────────────────────────────────────────────────

export const authApi = {
  login: async (email: string, password: string): Promise<{ access_token: string; token_type: string }> => {
    // OAuth2 form encoding required
    const params = new URLSearchParams()
    params.append('username', email)
    params.append('password', password)
    const { data } = await api.post('/api/auth/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return data
  },

  register: async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ access_token: string; token_type: string; user: User }> => {
    const { data } = await api.post('/api/auth/register', {
      email,
      password,
      full_name: fullName,
    })
    return data
  },

  getMe: async (token?: string): Promise<User> => {
    const { data } = await api.get('/api/auth/me', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
    return data
  },
}

// ─── Profile ──────────────────────────────────────────────────

export const profileApi = {
  getProfile: async (): Promise<StudentProfile> => {
    const { data } = await api.get('/api/profile/me')
    return data
  },

  updateProfile: async (payload: Partial<StudentProfile>): Promise<StudentProfile> => {
    const { data } = await api.put('/api/profile/me', payload)
    return data
  },

  submitOnboarding: async (payload: Partial<StudentProfile>): Promise<StudentProfile> => {
    const { data } = await api.post('/api/profile/onboarding', payload)
    return data
  },

  getSkills: async (): Promise<Skill[]> => {
    const { data } = await api.get('/api/profile/skills')
    return data
  },

  addSkill: async (skill: Omit<Skill, 'id'>): Promise<Skill> => {
    const { data } = await api.post('/api/profile/skills', skill)
    return data
  },

  deleteSkill: async (skillId: number): Promise<void> => {
    await api.delete(`/api/profile/skills/${skillId}`)
  },
}

// ─── Careers ─────────────────────────────────────────────────

export const careersApi = {
  getCareers: async (): Promise<CareerPath[]> => {
    const { data } = await api.get('/api/careers')
    return data
  },

  getRecommendations: async (): Promise<CareerPath[]> => {
    const { data } = await api.get('/api/careers/recommendations')
    return data
  },

  getCareerSkills: async (careerId: string): Promise<string[]> => {
    const { data } = await api.get(`/api/careers/${careerId}/skills`)
    return data
  },

  compareCareers: async (careerIds: string[]): Promise<CareerPath[]> => {
    const { data } = await api.post('/api/careers/compare', { career_ids: careerIds })
    return data
  },
}

// ─── Skills / Skill Gap ───────────────────────────────────────

export const skillsApi = {
  getSkillGap: async (careerId?: string): Promise<SkillGap> => {
    const params = careerId ? { career_id: careerId } : {}
    const { data } = await api.get('/api/skills/gap', { params })
    return data
  },

  assessSkills: async (assessments: Array<{ skill_id: number; level: string }>): Promise<void> => {
    await api.post('/api/skills/assess', { assessments })
  },

  analyzeDocument: async (file: File, careerId?: string): Promise<DocumentAnalysisReport> => {
    const formData = new FormData()
    formData.append('file', file)
    if (careerId) formData.append('career_id', careerId)
    const { data } = await api.post('/api/skills/analyze-document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45_000,
    })
    return data
  },
}

// ─── Roadmap ─────────────────────────────────────────────────

export const roadmapApi = {
  generateRoadmap: async (careerPath: string): Promise<LearningRoadmap> => {
    const { data } = await api.post('/api/roadmap/generate', { career_path: careerPath })
    return data
  },

  getRoadmap: async (): Promise<LearningRoadmap | null> => {
    const { data } = await api.get('/api/roadmap')
    return data
  },

  updateTask: async (taskId: number, updates: Partial<RoadmapTask>): Promise<RoadmapTask> => {
    const { data } = await api.patch(`/api/roadmap/tasks/${taskId}`, updates)
    return data
  },

  getProgress: async (): Promise<{ completed: number; total: number; percentage: number }> => {
    const { data } = await api.get('/api/roadmap/progress')
    return data
  },
}

// ─── Chat ─────────────────────────────────────────────────────

export const chatApi = {
  createConversation: async (title?: string): Promise<Conversation> => {
    const { data } = await api.post('/api/chat/conversations', { title })
    return data
  },

  getConversations: async (): Promise<Conversation[]> => {
    const { data } = await api.get('/api/chat/conversations')
    return data
  },

  getMessages: async (conversationId: number): Promise<ChatMessage[]> => {
    const { data } = await api.get(`/api/chat/conversations/${conversationId}/messages`)
    return data
  },

  sendMessage: async (conversationId: number, content: string): Promise<ChatMessage> => {
    const { data } = await api.post(`/api/chat/conversations/${conversationId}/messages`, {
      content,
    })
    return data
  },

  deleteConversation: async (conversationId: number): Promise<void> => {
    await api.delete(`/api/chat/conversations/${conversationId}`)
  },
}

// ─── Progress / Dashboard ─────────────────────────────────────

export const progressApi = {
  getDashboard: async (): Promise<DashboardMetrics> => {
    const { data } = await api.get('/api/progress/dashboard')
    return data
  },

  getWeeklyActivity: async (): Promise<DashboardMetrics['weekly_activity']> => {
    const { data } = await api.get('/api/progress/weekly-activity')
    return data
  },

  getAchievements: async (): Promise<DashboardMetrics['recent_achievements']> => {
    const { data } = await api.get('/api/progress/achievements')
    return data
  },

  logProgress: async (payload: {
    date: string
    tasks_completed: number
    study_hours: number
    skills_gained: number
    notes?: string
  }): Promise<void> => {
    await api.post('/api/progress/record', payload)
  },
}

export default api
