'use client'

import { UserProgress, LessonProgress } from './types'

const KEY = 'deutsch-lernen-progress'

const defaultProgress: UserProgress = {
  completedLessons: {},
  streak: 0,
  lastActiveDate: '',
  totalXP: 0,
}

export function getProgress(): UserProgress {
  if (typeof window === 'undefined') return defaultProgress
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : defaultProgress
  } catch {
    return defaultProgress
  }
}

export function saveProgress(progress: UserProgress) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEY, JSON.stringify(progress))
}

export function markLessonComplete(lessonId: string, score: number) {
  const progress = getProgress()
  const today = new Date().toISOString().split('T')[0]

  progress.completedLessons[lessonId] = {
    completed: true,
    score,
    completedAt: new Date().toISOString(),
  }

  // Update streak
  if (progress.lastActiveDate !== today) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]
    if (progress.lastActiveDate === yesterdayStr) {
      progress.streak += 1
    } else if (progress.lastActiveDate !== today) {
      progress.streak = 1
    }
    progress.lastActiveDate = today
  }

  progress.totalXP += score * 10
  saveProgress(progress)
  return progress
}

export function getLessonProgress(lessonId: string): LessonProgress | null {
  const progress = getProgress()
  return progress.completedLessons[lessonId] ?? null
}

export function getUnitProgress(unitId: number, totalLessons: number): number {
  const progress = getProgress()
  const completed = Object.keys(progress.completedLessons).filter(
    (id) => id.startsWith(`${unitId}-`) && progress.completedLessons[id].completed
  ).length
  return Math.round((completed / totalLessons) * 100)
}
