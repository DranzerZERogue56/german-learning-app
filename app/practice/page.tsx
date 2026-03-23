'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Volume2, RotateCcw } from 'lucide-react'
import { initTTS, speak } from '@/lib/tts'

type Message = { role: 'user' | 'assistant'; content: string }

const LEVELS = ['A1 Beginner', 'A2 Elementary', 'B1 Intermediate', 'B2 Upper-Intermediate']

export default function PracticePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [level, setLevel] = useState(LEVELS[0])
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    initTTS()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    const newMessages: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, level }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.content }])
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Sorry, there was an error. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  async function handleSpeak(text: string, idx: number) {
    if (speakingIdx === idx) {
      setSpeakingIdx(null)
      return
    }
    setSpeakingIdx(idx)
    // Extract German parts (simplified: speak the full text at German rate)
    try {
      await speak(text, { rate: 0.85 })
    } finally {
      setSpeakingIdx(null)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  function reset() {
    setMessages([])
    setInput('')
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between bg-slate-900/50">
        <div>
          <h1 className="text-lg font-bold text-white">Conversation Practice</h1>
          <p className="text-slate-400 text-sm">Chat with your AI German tutor</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={level}
            onChange={e => setLevel(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-400"
          >
            {LEVELS.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <button
            onClick={reset}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="New conversation"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-amber-400/10 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl font-bold text-amber-400">DE</span>
            </div>
            <h2 className="text-white font-semibold mb-2">Start a conversation</h2>
            <p className="text-slate-400 text-sm max-w-sm mb-6">
              Practice German with your AI tutor. Try introducing yourself, asking about the weather, or any topic you want to practice.
            </p>
            <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
              {[
                'Hallo! Ich heiße...',
                'Wie ist das Wetter heute?',
                'Können Sie mir helfen?',
                'Was bedeutet das Wort...',
              ].map(prompt => (
                <button
                  key={prompt}
                  onClick={() => { setInput(prompt); inputRef.current?.focus() }}
                  className="text-left px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 text-sm hover:border-slate-700 hover:text-white transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 bg-amber-400/20 rounded-full flex items-center justify-center shrink-0 mr-2 mt-0.5">
                <span className="text-xs font-bold text-amber-400">DE</span>
              </div>
            )}
            <div className={`max-w-lg ${msg.role === 'user' ? 'order-first' : ''}`}>
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-amber-400 text-slate-900 rounded-tr-sm'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'assistant' && (
                <button
                  onClick={() => handleSpeak(msg.content, i)}
                  className="mt-1 ml-1 text-slate-500 hover:text-amber-400 transition-colors"
                >
                  <Volume2 size={13} className={speakingIdx === i ? 'text-amber-400' : ''} />
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 bg-amber-400/20 rounded-full flex items-center justify-center shrink-0 mr-2">
              <span className="text-xs font-bold text-amber-400">DE</span>
            </div>
            <div className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-800 p-4 bg-slate-900/50">
        <form onSubmit={sendMessage} className="flex gap-2 items-end max-w-2xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type in German or English… (Enter to send)"
            rows={1}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-none leading-relaxed"
            style={{ maxHeight: '120px' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 bg-amber-400 text-slate-900 rounded-xl flex items-center justify-center hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  )
}
