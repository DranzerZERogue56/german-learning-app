'use client'

let voicesLoaded = false
let germanVoice: SpeechSynthesisVoice | null = null

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) {
      resolve(voices)
      return
    }
    window.speechSynthesis.onvoiceschanged = () => {
      resolve(window.speechSynthesis.getVoices())
    }
  })
}

export async function initTTS() {
  if (voicesLoaded || typeof window === 'undefined') return
  const voices = await loadVoices()
  // Prefer high-quality German voices
  germanVoice =
    voices.find((v) => v.lang === 'de-DE' && v.name.includes('Google')) ||
    voices.find((v) => v.lang === 'de-DE' && !v.localService) ||
    voices.find((v) => v.lang === 'de-DE') ||
    voices.find((v) => v.lang.startsWith('de')) ||
    null
  voicesLoaded = true
}

export function speak(
  text: string,
  options: { rate?: number; pitch?: number; volume?: number; lang?: string } = {}
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      resolve()
      return
    }
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = options.lang ?? 'de-DE'
    utterance.rate = options.rate ?? 0.85
    utterance.pitch = options.pitch ?? 1.0
    utterance.volume = options.volume ?? 1.0

    if (germanVoice) utterance.voice = germanVoice

    utterance.onend = () => resolve()
    utterance.onerror = () => reject()

    window.speechSynthesis.speak(utterance)
  })
}

export function stopSpeaking() {
  if (typeof window !== 'undefined') {
    window.speechSynthesis.cancel()
  }
}

export function isSpeaking(): boolean {
  if (typeof window === 'undefined') return false
  return window.speechSynthesis.speaking
}

// For podcasts: alternate voices for two speakers
export async function speakConversation(
  lines: Array<{ speaker: 'A' | 'B' | 'HOST'; text: string }>,
  onLine?: (index: number) => void
) {
  if (typeof window === 'undefined') return

  const voices = await loadVoices()
  const deVoices = voices.filter((v) => v.lang.startsWith('de'))

  const voiceA =
    deVoices.find((v) => v.name.includes('Google')) ||
    deVoices[0] ||
    null
  const voiceB = deVoices.find((v) => v !== voiceA) || deVoices[1] || null

  for (let i = 0; i < lines.length; i++) {
    if (onLine) onLine(i)
    const { speaker, text } = lines[i]
    await new Promise<void>((resolve) => {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'de-DE'
      utterance.rate = speaker === 'HOST' ? 0.8 : 0.9
      utterance.pitch = speaker === 'B' ? 1.2 : 1.0

      if (speaker === 'A' && voiceA) utterance.voice = voiceA
      if (speaker === 'B' && voiceB) utterance.voice = voiceB
      if (speaker === 'HOST' && voiceA) utterance.voice = voiceA

      utterance.onend = () => setTimeout(resolve, 300)
      utterance.onerror = () => resolve()
      window.speechSynthesis.speak(utterance)
    })
  }
}

export function parsePodcastScript(script: string): Array<{ speaker: 'A' | 'B' | 'HOST'; text: string }> {
  const lines: Array<{ speaker: 'A' | 'B' | 'HOST'; text: string }> = []
  const raw = script.split('\n')

  for (const line of raw) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const hostMatch = trimmed.match(/^\[?(HOST|MODERATOR|ERZÄHLER)\]?[:\s]+(.+)$/i)
    const speakerAMatch = trimmed.match(/^\[?(SPRECHER\s*A|SPEAKER\s*A|ANNA|A)\]?[:\s]+(.+)$/i)
    const speakerBMatch = trimmed.match(/^\[?(SPRECHER\s*B|SPEAKER\s*B|BERND|B)\]?[:\s]+(.+)$/i)

    if (hostMatch) lines.push({ speaker: 'HOST', text: hostMatch[2] })
    else if (speakerAMatch) lines.push({ speaker: 'A', text: speakerAMatch[2] })
    else if (speakerBMatch) lines.push({ speaker: 'B', text: speakerBMatch[2] })
  }

  return lines
}
