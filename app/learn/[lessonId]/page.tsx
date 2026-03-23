'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Volume2, CheckCircle2, XCircle, ChevronRight,
  BookOpen, Lightbulb, Globe2, Clock, Star,
} from 'lucide-react'
import { units } from '@/lib/curriculum'
import { markLessonComplete, getLessonProgress } from '@/lib/progress'
import { initTTS, speak } from '@/lib/tts'
import type { Lesson, Unit, Exercise, MultipleChoiceExercise, FillBlankExercise, TranslateExercise, OrderWordsExercise } from '@/lib/types'

// ─── helpers ────────────────────────────────────────────────────────────────

function findLesson(id: string): { unit: Unit; lesson: Lesson } | null {
  for (const unit of units) {
    const lesson = unit.lessons.find(l => l.id === id)
    if (lesson) return { unit, lesson }
  }
  return null
}

function normalise(s: string) {
  return s.trim().toLowerCase().replace(/[.,!?;:]/g, '')
}

// ─── Exercise components ─────────────────────────────────────────────────────

function MultipleChoice({
  ex,
  onAnswer,
}: {
  ex: MultipleChoiceExercise
  onAnswer: (correct: boolean) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)

  function pick(i: number) {
    if (selected !== null) return
    setSelected(i)
    onAnswer(i === ex.correct)
  }

  return (
    <div className="space-y-2">
      {ex.options.map((opt, i) => {
        let cls = 'border border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white'
        if (selected !== null) {
          if (i === ex.correct) cls = 'border border-emerald-500 bg-emerald-500/10 text-emerald-400'
          else if (i === selected) cls = 'border border-red-500 bg-red-500/10 text-red-400'
          else cls = 'border border-slate-800 bg-slate-900/50 text-slate-500'
        }
        return (
          <button
            key={i}
            onClick={() => pick(i)}
            className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${cls}`}
          >
            {opt}
          </button>
        )
      })}
      {selected !== null && (
        <div className={`mt-3 p-3 rounded-lg text-sm ${selected === ex.correct ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>
          {selected === ex.correct ? <CheckCircle2 size={14} className="inline mr-1.5" /> : <XCircle size={14} className="inline mr-1.5" />}
          {ex.explanation}
        </div>
      )}
    </div>
  )
}

function FillBlank({ ex, onAnswer }: { ex: FillBlankExercise; onAnswer: (correct: boolean) => void }) {
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const correct = normalise(value) === normalise(ex.blank)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim() || submitted) return
    setSubmitted(true)
    onAnswer(correct)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-slate-300 text-sm">{ex.question}</p>
      {ex.hint && <p className="text-slate-500 text-xs">Hint: {ex.hint}</p>}
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={submitted}
          placeholder="Type your answer…"
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-400 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={submitted || !value.trim()}
          className="px-4 py-2 bg-amber-400 text-slate-900 rounded-lg text-sm font-medium hover:bg-amber-300 disabled:opacity-40 transition-colors"
        >
          Check
        </button>
      </div>
      {submitted && (
        <div className={`p-3 rounded-lg text-sm ${correct ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>
          {correct ? <CheckCircle2 size={14} className="inline mr-1.5" /> : <XCircle size={14} className="inline mr-1.5" />}
          {!correct && <span>Correct: <strong>{ex.blank}</strong>. </span>}
          {ex.explanation}
        </div>
      )}
    </form>
  )
}

function Translate({ ex, onAnswer }: { ex: TranslateExercise; onAnswer: (correct: boolean) => void }) {
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const correct = ex.acceptable.some(a => normalise(a) === normalise(value))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim() || submitted) return
    setSubmitted(true)
    onAnswer(correct)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-slate-300 text-sm">{ex.question}</p>
      <p className="text-xs text-slate-500">{ex.direction === 'de-en' ? 'Translate to English' : 'Translate to German'}</p>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={submitted}
          placeholder="Your translation…"
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-400 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={submitted || !value.trim()}
          className="px-4 py-2 bg-amber-400 text-slate-900 rounded-lg text-sm font-medium hover:bg-amber-300 disabled:opacity-40 transition-colors"
        >
          Check
        </button>
      </div>
      {submitted && (
        <div className={`p-3 rounded-lg text-sm ${correct ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>
          {correct ? <CheckCircle2 size={14} className="inline mr-1.5" /> : <XCircle size={14} className="inline mr-1.5" />}
          {!correct && <span>Accepted: <strong>{ex.acceptable[0]}</strong>. </span>}
          {ex.explanation}
        </div>
      )}
    </form>
  )
}

function OrderWords({ ex, onAnswer }: { ex: OrderWordsExercise; onAnswer: (correct: boolean) => void }) {
  const shuffled = [...ex.words].sort(() => Math.random() - 0.5)
  const [bank, setBank] = useState(shuffled)
  const [built, setBuilt] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)

  function pickWord(word: string, idx: number) {
    if (submitted) return
    setBank(b => b.filter((_, i) => i !== idx))
    setBuilt(b => [...b, word])
  }

  function removeWord(word: string, idx: number) {
    if (submitted) return
    setBuilt(b => b.filter((_, i) => i !== idx))
    setBank(b => [...b, word])
  }

  function submit() {
    if (submitted || built.length === 0) return
    const answer = built.join(' ')
    const correct = normalise(answer) === normalise(ex.correct)
    setSubmitted(true)
    onAnswer(correct)
  }

  const answer = built.join(' ')
  const correct = normalise(answer) === normalise(ex.correct)

  return (
    <div className="space-y-3">
      <p className="text-slate-300 text-sm">{ex.question}</p>

      {/* Built sentence */}
      <div className="min-h-10 p-3 bg-slate-800 border border-slate-700 rounded-lg flex flex-wrap gap-2">
        {built.length === 0 && (
          <span className="text-slate-500 text-sm">Click words to build the sentence…</span>
        )}
        {built.map((w, i) => (
          <button
            key={i}
            onClick={() => removeWord(w, i)}
            disabled={submitted}
            className="px-2.5 py-1 bg-amber-400/20 text-amber-300 rounded text-sm hover:bg-amber-400/30 disabled:cursor-default transition-colors"
          >
            {w}
          </button>
        ))}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap gap-2">
        {bank.map((w, i) => (
          <button
            key={i}
            onClick={() => pickWord(w, i)}
            disabled={submitted}
            className="px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-300 rounded text-sm hover:bg-slate-700 hover:text-white disabled:cursor-default transition-colors"
          >
            {w}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={submit}
          disabled={submitted || built.length === 0}
          className="px-4 py-2 bg-amber-400 text-slate-900 rounded-lg text-sm font-medium hover:bg-amber-300 disabled:opacity-40 transition-colors"
        >
          Check
        </button>
        {!submitted && (
          <button
            onClick={() => { setBuilt([]); setBank(shuffled) }}
            className="px-4 py-2 bg-slate-800 text-slate-400 rounded-lg text-sm hover:bg-slate-700 transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {submitted && (
        <div className={`p-3 rounded-lg text-sm ${correct ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>
          {correct ? <CheckCircle2 size={14} className="inline mr-1.5" /> : <XCircle size={14} className="inline mr-1.5" />}
          {!correct && <span>Correct: <strong>{ex.correct}</strong>. </span>}
          {ex.explanation}
        </div>
      )}
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const router = useRouter()

  const found = findLesson(lessonId)
  const lesson = found?.lesson ?? null

  const [exerciseAnswers, setExerciseAnswers] = useState<(boolean | null)[]>([])
  const [allAnswered, setAllAnswered] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [aiExplanation, setAiExplanation] = useState<Record<string, string>>({})
  const [loadingExplain, setLoadingExplain] = useState<string | null>(null)

  useEffect(() => {
    initTTS()
    if (lesson) {
      const lp = getLessonProgress(lesson.id)
      if (lp?.completed) setCompleted(true)
      setExerciseAnswers(new Array(lesson.exercises.length).fill(null))
    }
  }, [lesson])

  useEffect(() => {
    if (!lesson) return
    const answered = exerciseAnswers.filter(a => a !== null).length
    if (answered === lesson.exercises.length && lesson.exercises.length > 0) {
      setAllAnswered(true)
    }
  }, [exerciseAnswers, lesson])

  function handleAnswer(index: number, correct: boolean) {
    setExerciseAnswers(prev => {
      const next = [...prev]
      next[index] = correct
      return next
    })
  }

  async function handleSpeak(text: string, id: string) {
    if (speakingId === id) {
      setSpeakingId(null)
      return
    }
    setSpeakingId(id)
    try {
      await speak(text)
    } finally {
      setSpeakingId(null)
    }
  }

  async function handleExplain(concept: string, example: string, key: string) {
    if (aiExplanation[key]) return
    setLoadingExplain(key)
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept, example }),
      })
      const data = await res.json()
      setAiExplanation(prev => ({ ...prev, [key]: data.explanation }))
    } finally {
      setLoadingExplain(null)
    }
  }

  function handleComplete() {
    if (!lesson) return
    const correct = exerciseAnswers.filter(Boolean).length
    const score = lesson.exercises.length > 0
      ? Math.round((correct / lesson.exercises.length) * 100)
      : 100
    markLessonComplete(lesson.id, score)
    setCompleted(true)
  }

  if (!lesson || !found) {
    return (
      <div className="p-8 text-slate-400">
        Lesson not found.{' '}
        <Link href="/learn" className="text-amber-400 hover:underline">Go back</Link>
      </div>
    )
  }

  const { unit } = found
  const score = exerciseAnswers.filter(Boolean).length
  const totalEx = lesson.exercises.length

  return (
    <div className="max-w-2xl mx-auto p-6 pb-20">
      {/* Back + header */}
      <div className="mb-6">
        <Link href="/learn" className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-4 transition-colors">
          <ArrowLeft size={14} />
          Back to Learn
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-slate-500 font-medium">{unit.title}</span>
              <span className="text-slate-700">·</span>
              <span className="text-xs text-slate-500 capitalize">{lesson.type}</span>
            </div>
            <h1 className="text-2xl font-bold text-white">{lesson.title}</h1>
            <p className="text-slate-400 mt-0.5">{lesson.subtitle}</p>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 text-sm shrink-0">
            <Clock size={13} />
            {lesson.duration} min
          </div>
        </div>
      </div>

      {/* Theory */}
      <section className="mb-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Theory</h2>
        <div className="space-y-5">
          {lesson.theory.map((section, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-amber-400 font-semibold text-sm">{section.heading}</h3>
                <button
                  onClick={() => handleExplain(section.heading, section.content, `theory-${i}`)}
                  disabled={!!loadingExplain}
                  className="text-xs text-slate-500 hover:text-amber-400 transition-colors shrink-0 mt-0.5"
                >
                  {loadingExplain === `theory-${i}` ? 'Loading…' : aiExplanation[`theory-${i}`] ? null : 'AI explain'}
                </button>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{section.content}</p>

              {section.table && (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr>
                        {section.table.columns.map((col, j) => (
                          <th key={j} className="text-left text-xs font-semibold text-slate-400 pb-2 pr-4">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, j) => (
                        <tr key={j} className="border-t border-slate-800">
                          {row.map((cell, k) => (
                            <td key={k} className="py-2 pr-4 text-slate-300">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.tip && (
                <div className="mt-3 flex gap-2 p-3 bg-amber-400/5 border border-amber-400/20 rounded-lg">
                  <Lightbulb size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-amber-200 text-xs leading-relaxed">{section.tip}</p>
                </div>
              )}

              {aiExplanation[`theory-${i}`] && (
                <div className="mt-3 p-3 bg-blue-400/5 border border-blue-400/20 rounded-lg">
                  <p className="text-blue-200 text-xs leading-relaxed">{aiExplanation[`theory-${i}`]}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Examples */}
      {lesson.examples.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Examples</h2>
          <div className="space-y-2">
            {lesson.examples.map((ex, i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl">
                <button
                  onClick={() => handleSpeak(ex.german, `ex-${i}`)}
                  className="mt-0.5 text-slate-500 hover:text-amber-400 transition-colors shrink-0"
                >
                  <Volume2 size={15} className={speakingId === `ex-${i}` ? 'text-amber-400' : ''} />
                </button>
                <div>
                  <p className="text-white font-medium text-sm">{ex.german}</p>
                  <p className="text-slate-400 text-sm">{ex.english}</p>
                  {ex.notes && <p className="text-slate-500 text-xs mt-0.5 italic">{ex.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Exercises */}
      {lesson.exercises.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Exercises</h2>
            {allAnswered && (
              <span className="flex items-center gap-1 text-xs text-emerald-400">
                <Star size={12} />
                {score}/{totalEx} correct
              </span>
            )}
          </div>
          <div className="space-y-4">
            {lesson.exercises.map((ex, i) => {
              const answered = exerciseAnswers[i] !== null
              const wasCorrect = exerciseAnswers[i]

              return (
                <div
                  key={ex.id}
                  className={`bg-slate-900 border rounded-xl p-5 ${
                    answered
                      ? wasCorrect
                        ? 'border-emerald-500/30'
                        : 'border-red-500/30'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2 mb-3">
                    <span className="text-xs text-slate-500 font-mono shrink-0 mt-0.5">{i + 1}.</span>
                    <p className="text-white text-sm font-medium">{ex.question}</p>
                  </div>

                  {ex.type === 'multiple-choice' && (
                    <MultipleChoice ex={ex as MultipleChoiceExercise} onAnswer={c => handleAnswer(i, c)} />
                  )}
                  {ex.type === 'fill-blank' && (
                    <FillBlank ex={ex as FillBlankExercise} onAnswer={c => handleAnswer(i, c)} />
                  )}
                  {ex.type === 'translate' && (
                    <Translate ex={ex as TranslateExercise} onAnswer={c => handleAnswer(i, c)} />
                  )}
                  {ex.type === 'order-words' && (
                    <OrderWords ex={ex as OrderWordsExercise} onAnswer={c => handleAnswer(i, c)} />
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Vocabulary */}
      {lesson.vocabulary.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
            <BookOpen size={12} className="inline mr-1.5" />
            Vocabulary
          </h2>
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            {lesson.vocabulary.map((item, i) => (
              <div
                key={i}
                className={`flex items-center justify-between px-4 py-3 ${
                  i < lesson.vocabulary.length - 1 ? 'border-b border-slate-800' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleSpeak(item.german, `vocab-${i}`)}
                    className="text-slate-600 hover:text-amber-400 transition-colors"
                  >
                    <Volume2 size={13} className={speakingId === `vocab-${i}` ? 'text-amber-400' : ''} />
                  </button>
                  <div>
                    <span className="text-white text-sm font-medium">{item.german}</span>
                    {item.article && (
                      <span className="ml-1 text-xs text-amber-400">({item.article})</span>
                    )}
                    {item.plural && (
                      <span className="ml-1 text-xs text-slate-500">pl: {item.plural}</span>
                    )}
                  </div>
                </div>
                <span className="text-slate-400 text-sm">{item.english}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tips */}
      {lesson.tips.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Tips</h2>
          <div className="space-y-2">
            {lesson.tips.map((tip, i) => (
              <div key={i} className="flex gap-2 p-3 bg-amber-400/5 border border-amber-400/15 rounded-lg">
                <Lightbulb size={14} className="text-amber-400 shrink-0 mt-0.5" />
                <p className="text-amber-200 text-sm">{tip}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cultural note */}
      {lesson.culturalNote && (
        <section className="mb-8">
          <div className="flex gap-2 p-4 bg-blue-400/5 border border-blue-400/15 rounded-xl">
            <Globe2 size={16} className="text-blue-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-blue-400 mb-1">Cultural Note</p>
              <p className="text-blue-200 text-sm leading-relaxed">{lesson.culturalNote}</p>
            </div>
          </div>
        </section>
      )}

      {/* Complete button */}
      <div className="border-t border-slate-800 pt-6">
        {completed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 size={18} />
              <span className="font-medium">Lesson complete!</span>
            </div>
            <Link
              href="/learn"
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition-colors"
            >
              Next lesson <ChevronRight size={14} />
            </Link>
          </div>
        ) : (
          <button
            onClick={handleComplete}
            disabled={totalEx > 0 && !allAnswered}
            className="w-full py-3 bg-amber-400 text-slate-900 font-semibold rounded-xl hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {totalEx > 0 && !allAnswered
              ? `Complete exercises to finish (${exerciseAnswers.filter(a => a !== null).length}/${totalEx})`
              : 'Complete Lesson'}
          </button>
        )}
      </div>
    </div>
  )
}
