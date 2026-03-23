'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Flame, Star, ChevronRight, Play, Trophy } from 'lucide-react'
import { units } from '@/lib/curriculum'
import { getProgress, getUnitProgress } from '@/lib/progress'
import type { UserProgress } from '@/lib/types'

const unitColors: Record<string, { badge: string; bar: string }> = {
  amber:   { badge: 'bg-amber-400/10 text-amber-400',   bar: 'bg-amber-400' },
  blue:    { badge: 'bg-blue-400/10 text-blue-400',     bar: 'bg-blue-400' },
  green:   { badge: 'bg-green-400/10 text-green-400',   bar: 'bg-green-400' },
  violet:  { badge: 'bg-violet-400/10 text-violet-400', bar: 'bg-violet-400' },
}

export default function Dashboard() {
  const [progress, setProgress] = useState<UserProgress | null>(null)

  useEffect(() => {
    setProgress(getProgress())
  }, [])

  const nextLesson = (() => {
    if (!progress) return null
    for (const unit of units) {
      for (const lesson of unit.lessons) {
        if (!progress.completedLessons[lesson.id]?.completed) {
          return { unit, lesson }
        }
      }
    }
    return null
  })()

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0)
  const completedCount = progress
    ? Object.values(progress.completedLessons).filter(l => l.completed).length
    : 0

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Guten Tag!</h1>
        <p className="text-slate-400">Continue your German journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <Flame size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Streak</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {progress?.streak ?? 0}
            <span className="text-sm text-slate-400 font-normal ml-1">days</span>
          </p>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="flex items-center gap-2 text-emerald-400 mb-1">
            <Star size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">XP</span>
          </div>
          <p className="text-2xl font-bold text-white">{progress?.totalXP ?? 0}</p>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="flex items-center gap-2 text-blue-400 mb-1">
            <Trophy size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Done</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {completedCount}
            <span className="text-sm text-slate-400 font-normal">/{totalLessons}</span>
          </p>
        </div>
      </div>

      {/* Continue banner */}
      {nextLesson ? (
        <Link
          href={`/learn/${nextLesson.lesson.id}`}
          className="flex items-center justify-between bg-amber-400/10 border border-amber-400/30 rounded-xl p-5 mb-8 hover:bg-amber-400/15 transition-colors"
        >
          <div>
            <p className="text-xs text-amber-400 font-semibold uppercase tracking-wide mb-1">
              Continue Learning
            </p>
            <h3 className="text-white font-semibold">{nextLesson.lesson.title}</h3>
            <p className="text-slate-400 text-sm">
              {nextLesson.lesson.subtitle} · {nextLesson.lesson.duration} min
            </p>
          </div>
          <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center shrink-0 ml-4">
            <Play size={16} className="text-slate-900 ml-0.5" />
          </div>
        </Link>
      ) : (
        <div className="flex items-center gap-3 bg-emerald-400/10 border border-emerald-400/30 rounded-xl p-5 mb-8">
          <Trophy size={20} className="text-emerald-400 shrink-0" />
          <p className="text-emerald-400 font-medium">All lessons complete! Outstanding work.</p>
        </div>
      )}

      {/* Curriculum */}
      <h2 className="text-lg font-semibold text-white mb-4">Curriculum</h2>
      <div className="space-y-3">
        {units.map(unit => {
          const pct = progress ? getUnitProgress(unit.id, unit.lessons.length) : 0
          const colors = unitColors[unit.color] ?? unitColors.amber

          return (
            <Link
              key={unit.id}
              href="/learn"
              className="block bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.badge}`}>
                    {unit.level}
                  </span>
                  <span className="text-white font-medium">{unit.title}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-xs">{pct}%</span>
                  <ChevronRight size={14} />
                </div>
              </div>
              <p className="text-slate-400 text-sm mb-3">{unit.subtitle}</p>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${colors.bar} rounded-full transition-all`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Link>
          )
        })}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3 mt-6">
        <Link
          href="/practice"
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
        >
          <BookOpen size={18} className="text-blue-400 mb-2" />
          <p className="text-white font-medium text-sm">Practice</p>
          <p className="text-slate-500 text-xs">Chat with AI tutor</p>
        </Link>
        <Link
          href="/podcast"
          className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
        >
          <Play size={18} className="text-violet-400 mb-2" />
          <p className="text-white font-medium text-sm">Podcast</p>
          <p className="text-slate-500 text-xs">Listen & learn</p>
        </Link>
      </div>
    </div>
  )
}
