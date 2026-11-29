import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import type { StudentProfile, Skill } from '@/types'
import { profileApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'

interface UseProfileReturn {
  profile: StudentProfile | null
  skills: Skill[]
  isLoading: boolean
  error: string | null
  refetchProfile: () => Promise<void>
  refetchSkills: () => Promise<void>
  updateProfile: (updates: Partial<StudentProfile>) => Promise<void>
  addSkill: (skill: Omit<Skill, 'id'>) => Promise<void>
  removeSkill: (skillId: number) => Promise<void>
}

/**
 * Custom hook that fetches and caches the authenticated user's
 * StudentProfile and Skills. Provides helpers to mutate both.
 */
export function useProfile(): UseProfileReturn {
  const { isAuthenticated } = useAuth()

  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ── Fetch profile ─────────────────────────────────────────

  const refetchProfile = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      setIsLoading(true)
      setError(null)
      const data = await profileApi.getProfile()
      setProfile(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load profile'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  // ── Fetch skills ──────────────────────────────────────────

  const refetchSkills = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const data = await profileApi.getSkills()
      setSkills(data)
    } catch {
      // Non-critical: silently swallow skills fetch errors
    }
  }, [isAuthenticated])

  // ── On mount / auth change ────────────────────────────────

  useEffect(() => {
    if (isAuthenticated) {
      void refetchProfile()
      void refetchSkills()
    } else {
      setProfile(null)
      setSkills([])
    }
  }, [isAuthenticated, refetchProfile, refetchSkills])

  // ── Mutations ─────────────────────────────────────────────

  const updateProfile = useCallback(async (updates: Partial<StudentProfile>) => {
    try {
      const updated = await profileApi.updateProfile(updates)
      setProfile(updated)
      toast.success('Profile updated!')
    } catch {
      toast.error('Could not update profile. Please try again.')
      throw new Error('Profile update failed')
    }
  }, [])

  const addSkill = useCallback(async (skill: Omit<Skill, 'id'>) => {
    try {
      const created = await profileApi.addSkill(skill)
      setSkills((prev) => [...prev, created])
      toast.success(`Added skill: ${skill.name}`)
    } catch {
      toast.error('Could not add skill. Please try again.')
      throw new Error('Add skill failed')
    }
  }, [])

  const removeSkill = useCallback(async (skillId: number) => {
    try {
      await profileApi.deleteSkill(skillId)
      setSkills((prev) => prev.filter((s) => s.id !== skillId))
      toast.success('Skill removed')
    } catch {
      toast.error('Could not remove skill. Please try again.')
      throw new Error('Remove skill failed')
    }
  }, [])

  return {
    profile,
    skills,
    isLoading,
    error,
    refetchProfile,
    refetchSkills,
    updateProfile,
    addSkill,
    removeSkill,
  }
}
