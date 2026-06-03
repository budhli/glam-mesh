import { streamText } from 'ai'
import { xai } from '@ai-sdk/xai'
import { PRODUCTS } from '@/lib/products'

export interface UserProfile {
  skinTone?: string
  skinType?: string
  preferences?: string
  budget?: string
  question: string
}

// Build catalog text once at module load (not per request)
const CATALOG_TEXT = PRODUCTS.map(p =>
  `[${p.id}] ${p.name} by ${p.brand} — ${p.category} — $${p.price}\n  ${p.description}\n  Tags: ${p.tags.join(', ')}`
).join('\n\n')

export async function streamRecommendation(profile: UserProfile): Promise<Response> {
  const result = streamText({
    model: xai('grok-3-latest'),
    system: `You are a cosmetics recommendation expert helping users find the right products. You have access to the following product catalog:\n\n${CATALOG_TEXT}\n\nWhen recommending products, always cite them by ID in square brackets like [p1] or [p3] so the UI can highlight them. Suggest 2–4 products maximum. For each suggestion, explain briefly why it fits the user's profile. Be friendly and concise.`,
    prompt: `Skin tone: ${profile.skinTone ?? 'not specified'}
Skin type: ${profile.skinType ?? 'not specified'}
Preferences: ${profile.preferences ?? 'none'}
Budget: ${profile.budget ?? 'flexible'}

Question: ${profile.question}`,
  })
  return result.toTextStreamResponse()
}
