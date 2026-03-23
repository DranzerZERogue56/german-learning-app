import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const { concept, example, context } = await req.json()

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 600,
    messages: [
      {
        role: 'user',
        content: `Explain this German language concept clearly and concisely for a learner:
Concept: ${concept}
${example ? `Example: ${example}` : ''}
${context ? `Context: ${context}` : ''}

Give a clear explanation with 1-2 additional examples. Use simple English. Be encouraging.`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  return Response.json({ explanation: text })
}
