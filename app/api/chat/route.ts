import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const { messages, level } = await req.json()

  const stream = client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: `You are a friendly German language tutor. The student is at ${level ?? 'beginner'} level.
Conduct conversation practice in German, but switch to English when explaining grammar or correcting mistakes.
Keep responses concise. After each German sentence you write, provide the English translation in parentheses.
Gently correct mistakes and explain why. Encourage the student.`,
    messages,
  })

  const response = await stream.finalMessage()
  return Response.json({ content: response.content[0].type === 'text' ? response.content[0].text : '' })
}
