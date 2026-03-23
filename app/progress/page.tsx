'use client'

import { useEffect, useState } from 'react'
import { Flame, Star, Trophy, CheckCircle2, TrendingUp } from 'lucide-react'
import { units } from '@/lib/curriculum'
import { getProgress, getUnitProgress } from '@/lib/progress'
import type { UserProgress } from '@/lib/types'

const unitColors: Record<string, { bar: string; badge: string }> = {
  amber:  { bar: 'bg-amber-400',  badge: 'bg-amber-400/10 text-amber-400' },
  blue:   { bar: 'bg-blue-400',   badge: 'bg-blue-400/10 text-blue-400' },
  green:  { bar: 'bg-green-400',  badge: 'bg-green-400/10 text-green-400' },
  violet: { bar: 'bg-violet-400', badge: 'bg-violet-400/10 text-violet-400' },
}

function formatDate(iso: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ProgressPage() {
  const [progress, setProgress] = useState<UserProgress | null>(null)

  useEffect(() => {
    setProgress(getProgress())
  }, [])

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0)
  const completedCount = progress
    ? Object.values(progress.completedLessons).filter(l => l.completed).length
    : 0
  const overallPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0

  // Flat list of all lessons with their progress
  const allLessons = units.flatMap(unit =>
    unit.lessons.map(lesson => ({
      unit,
      lesson,
      lp: progress?.completedLessons[lesson.id] ?? null,
    }))
  )

  const completed = allLessons.filter(l => l.lp?.completed)

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Progress</h1>
        <p className="text-slate-400">Track your German learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-400 mb-2">
            <Flame size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Streak</span>
          </div>
          <p className="text-3xl font-bold text-white">{progress?.streak ?? 0}</p>
          <p className="text-slate-500 text-xs mt-0.5">days</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-emerald-400 mb-2">
            <Star size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">XP</span>
          </div>
          <p className="text-3xl font-bold text-white">{progress?.totalXP ?? 0}</p>
          <p className="text-slate-500 text-xs mt-0.5">total points</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-blue-400 mb-2">
            <Trophy size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Lessons</span>
          </div>
          <p className="text-3xl font-bold text-white">{completedCount}</p>
          <p className="text-slate-500 text-xs mt-0.5">of {totalLessons} done</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-violet-400 mb-2">
            <TrendingUp size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Overall</span>
          </div>
          <p className="text-3xl font-bold text-white">{overallPct}%</p>
          <p className="text-slate-500 text-xs mt-0.5">complete</p>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-white">A1 to B2 Journey</span>
          <span className="text-sm text-slate-400">{completedCount}/{totalLessons} lessons</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full transition-all"
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-slate-500">A1</span>
          <span className="text-xs text-slate-500">A2</span>
          <span className="text-xs text-slate-500">B1</span>
          <span className="text-xs text-slate-500">B2</span>
        </div>
      </div>

      {/* Per-unit breakdown */}
      <h2 className="text-sm font-semibold text-white mb-3">By Unit</h2>
      <div className="space-y-3 mb-8">
        {units.map(unit => {
          const pct = progress ? getUnitProgress(unit.id, unit.lessons.length) : 0
          const colors = unitColors[unit.color] ?? unitColors.amber
          const doneInUnit = progress
            ? unit.lessons.filter(l => progress.completedLessons[l.id]?.completed).length
            : 0

          return (
            <div key={unit.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.badge}`}>
                    {unit.level}
                  </span>
                  <span className="text-white font-medium text-sm">{unit.title}</span>
                </div>
                <span className="text-slate-400 text-xs">{doneInUnit}/{unit.lessons.length}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${colors.bar} rounded-full transition-all`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Completed lessons list */}
      {completed.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-white mb-3">Completed Lessons</h2>
          <div className="space-y-2">
            {completed.map(({ unit, lesson, lp }) => (
              <div
                key={lesson.id}
                className="flex items-center gap-3 px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl"
              >
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{lesson.title}</p>
                  <p className="text-slate-500 text-xs">{unit.title}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-emerald-400 text-sm font-medium">{lp?.score ?? 0}%</p>
                  {lp?.completedAt && (
                    <p className="text-slate-500 text-xs">{formatDate(lp.completedAt)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {completed.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Trophy size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No lessons completed yet.</p>
          <p className="text-xs mt-1">Head to Learn to start your first lesson!</p>
        </div>
      )}
    </div>
  )
}
