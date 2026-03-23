'use client'

import { useState, useRef } from 'react'
import { Play, Square, Loader2, Mic, BookOpen } from 'lucide-react'
import { speakConversation, parsePodcastScript, stopSpeaking } from '@/lib/tts'

const LEVELS = ['A1 Beginner', 'A2 Elementary', 'B1 Intermediate', 'B2 Upper-Intermediate']
const DURATIONS = [1, 2, 3, 5]

const TOPIC_SUGGESTIONS = [
  'Ordering coffee at a café',
  'Asking for directions in Berlin',
  'Talking about hobbies',
  'A job interview',
  'Shopping at a market',
  'Discussing the weather',
]

type ParsedLine = { speaker: 'A' | 'B' | 'HOST'; text: string }

function parseVocab(script: string): Array<{ word: string; translation: string }> {
  const vocabSection = script.split(/VOCABULARY:/i)[1]
  if (!vocabSection) return []
  return vocabSection
    .split('\n')
    .filter(l => l.trim().startsWith('-'))
    .map(l => {
      const [word, translation] = l.replace('-', '').split('=').map(s => s.trim())
      return { word, translation }
    })
    .filter(item => item.word && item.translation)
}

function parseScript(script: string): string {
  return script.split(/VOCABULARY:/i)[0].trim()
}

export default function PodcastPage() {
  const [prompt, setPrompt] = useState('')
  const [level, setLevel] = useState(LEVELS[0])
  const [duration, setDuration] = useState(3)
  const [lines, setLines] = useState<ParsedLine[]>([])
  const [vocab, setVocab] = useState<Array<{ word: string; translation: string }>>([])
  const [loading, setLoading] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [currentLine, setCurrentLine] = useState<number | null>(null)
  const stopRef = useRef(false)

  async function generate() {
    if (!prompt.trim() || loading) return
    setLoading(true)
    setLines([])
    setVocab([])
    setCurrentLine(null)

    try {
      const res = await fetch('/api/podcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, level, durationMinutes: duration }),
      })
      const data = await res.json()
      const raw: string = data.script
      setLines(parsePodcastScript(parseScript(raw)))
      setVocab(parseVocab(raw))
    } finally {
      setLoading(false)
    }
  }

  async function playPodcast() {
    if (playing) {
      stopRef.current = true
      stopSpeaking()
      setPlaying(false)
      setCurrentLine(null)
      return
    }
    stopRef.current = false
    setPlaying(true)
    await speakConversation(lines, idx => {
      if (!stopRef.current) setCurrentLine(idx)
    })
    setPlaying(false)
    setCurrentLine(null)
  }

  const speakerColors: Record<string, string> = {
    HOST: 'text-amber-400',
    A: 'text-sky-400',
    B: 'text-emerald-400',
  }

  const speakerLabels: Record<string, string> = {
    HOST: 'HOST',
    A: 'Anna',
    B: 'Bernd',
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">German Podcast</h1>
        <p className="text-slate-400">Generate a conversation and listen to it in German</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Topic</label>
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder="Describe the conversation topic…"
          rows={2}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-none mb-3"
        />

        <div className="flex flex-wrap gap-2 mb-4">
          {TOPIC_SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => setPrompt(s)}
              className="text-xs px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-400 rounded-full hover:text-white hover:border-slate-600 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Level</label>
            <select
              value={level}
              onChange={e => setLevel(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400"
            >
              {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Duration</label>
            <div className="flex gap-1">
              {DURATIONS.map(d => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`w-10 py-2 rounded-lg text-sm font-medium transition-colors ${
                    duration === d
                      ? 'bg-amber-400 text-slate-900'
                      : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={generate}
          disabled={!prompt.trim() || loading}
          className="w-full py-2.5 bg-amber-400 text-slate-900 font-semibold rounded-lg hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <><Loader2 size={16} className="animate-spin" /> Generating…</>
          ) : (
            <><Mic size={16} /> Generate Podcast</>
          )}
        </button>
      </div>

      {lines.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mb-6">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-800/50">
            <span className="text-sm font-medium text-white">Script</span>
            <button
              onClick={playPodcast}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                playing
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                  : 'bg-amber-400 text-slate-900 hover:bg-amber-300'
              }`}
            >
              {playing ? <><Square size={13} /> Stop</> : <><Play size={13} /> Play All</>}
            </button>
          </div>

          <div className="p-5 space-y-3 max-h-96 overflow-y-auto">
            {lines.map((line, i) => (
              <div
                key={i}
                className={`flex gap-3 p-3 rounded-lg transition-colors ${
                  currentLine === i ? 'bg-amber-400/10' : ''
                }`}
              >
                <span className={`text-xs font-bold shrink-0 w-10 pt-0.5 ${speakerColors[line.speaker] ?? 'text-slate-400'}`}>
                  {speakerLabels[line.speaker] ?? line.speaker}
                </span>
                <p className={`text-sm leading-relaxed ${currentLine === i ? 'text-white' : 'text-slate-300'}`}>
                  {line.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {vocab.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-800 bg-slate-800/50">
            <BookOpen size={14} className="text-slate-400" />
            <span className="text-sm font-medium text-white">Key Vocabulary</span>
          </div>
          <div className="divide-y divide-slate-800">
            {vocab.map((item, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-2.5">
                <span className="text-white font-medium text-sm">{item.word}</span>
                <span className="text-slate-400 text-sm">{item.translation}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
