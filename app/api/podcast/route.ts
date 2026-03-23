import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const { prompt, level, durationMinutes } = await req.json()

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: `Create a German language learning podcast script based on this prompt: "${prompt}"

Level: ${level ?? 'A1/A2 Beginner'}
Target duration: ${durationMinutes ?? 3} minutes

Format the script EXACTLY like this:
[HOST] <host line in German>
[A] <Speaker A line in German>
[B] <Speaker B line in German>

Rules:
- Write entirely in German (appropriate for the level)
- HOST introduces and narrates
- A and B are two people having a conversation
- Include natural, everyday language
- After the script, add a VOCABULARY section listing 8-10 key words from the script as:
VOCABULARY:
- word = translation

Keep it educational but natural-sounding.`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  return Response.json({ script: text })
}
