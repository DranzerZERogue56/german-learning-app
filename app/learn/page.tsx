'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Circle, Clock, ChevronRight, Lock } from 'lucide-react'
import { units } from '@/lib/curriculum'
import { getProgress } from '@/lib/progress'
import type { UserProgress } from '@/lib/types'

const lessonTypeColors: Record<string, string> = {
  phonetics:    'text-amber-400 bg-amber-400/10',
  syntax:       'text-blue-400 bg-blue-400/10',
  semantics:    'text-violet-400 bg-violet-400/10',
  pragmatics:   'text-pink-400 bg-pink-400/10',
  vocabulary:   'text-emerald-400 bg-emerald-400/10',
  conversation: 'text-sky-400 bg-sky-400/10',
}

const unitColors: Record<string, { header: string; border: string; badge: string }> = {
  amber:  { header: 'text-amber-400',  border: 'border-amber-400/20',  badge: 'bg-amber-400/10 text-amber-400' },
  blue:   { header: 'text-blue-400',   border: 'border-blue-400/20',   badge: 'bg-blue-400/10 text-blue-400' },
  green:  { header: 'text-green-400',  border: 'border-green-400/20',  badge: 'bg-green-400/10 text-green-400' },
  violet: { header: 'text-violet-400', border: 'border-violet-400/20', badge: 'bg-violet-400/10 text-violet-400' },
}

export default function LearnPage() {
  const [progress, setProgress] = useState<UserProgress | null>(null)

  useEffect(() => {
    setProgress(getProgress())
  }, [])

  // Build a flat ordered list of lesson IDs to determine which are unlocked
  const allLessonIds = units.flatMap(u => u.lessons.map(l => l.id))

  function isUnlocked(lessonId: string): boolean {
    const idx = allLessonIds.indexOf(lessonId)
    if (idx === 0) return true
    if (!progress) return idx === 0
    const prevId = allLessonIds[idx - 1]
    return !!progress.completedLessons[prevId]?.completed
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Learn</h1>
        <p className="text-slate-400">Work through each unit to build fluency</p>
      </div>

      <div className="space-y-8">
        {units.map(unit => {
          const colors = unitColors[unit.color] ?? unitColors.amber
          const completedInUnit = progress
            ? unit.lessons.filter(l => progress.completedLessons[l.id]?.completed).length
            : 0

          return (
            <div key={unit.id}>
              {/* Unit header */}
              <div className={`flex items-center justify-between mb-3 pb-3 border-b ${colors.border}`}>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.badge}`}>
                    {unit.level}
                  </span>
                  <div>
                    <h2 className={`font-semibold ${colors.header}`}>{unit.title}</h2>
                    <p className="text-slate-500 text-xs">{unit.subtitle}</p>
                  </div>
                </div>
                <span className="text-xs text-slate-500">
                  {completedInUnit}/{unit.lessons.length}
                </span>
              </div>

              {/* Lessons */}
              <div className="space-y-2">
                {unit.lessons.map(lesson => {
                  const lp = progress?.completedLessons[lesson.id]
                  const done = !!lp?.completed
                  const unlocked = isUnlocked(lesson.id)
                  const typeColor = lessonTypeColors[lesson.type] ?? 'text-slate-400 bg-slate-800'

                  if (!unlocked) {
                    return (
                      <div
                        key={lesson.id}
                        className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800/50 opacity-50"
                      >
                        <Lock size={16} className="text-slate-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-500 font-medium text-sm truncate">{lesson.title}</p>
                          <p className="text-slate-600 text-xs">{lesson.subtitle}</p>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <Link
                      key={lesson.id}
                      href={`/learn/${lesson.id}`}
                      className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                        done
                          ? 'bg-emerald-400/5 border-emerald-400/20 hover:bg-emerald-400/10'
                          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                      ) : (
                        <Circle size={18} className="text-slate-600 shrink-0" />
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-white font-medium text-sm truncate">{lesson.title}</p>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full shrink-0 ${typeColor}`}>
                            {lesson.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="text-slate-400 text-xs truncate">{lesson.subtitle}</p>
                          <span className="flex items-center gap-1 text-slate-500 text-xs shrink-0">
                            <Clock size={10} />
                            {lesson.duration}m
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {done && lp?.score !== undefined && (
                          <span className="text-xs text-emerald-400 font-medium">{lp.score}%</span>
                        )}
                        <ChevronRight size={14} className="text-slate-600" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
