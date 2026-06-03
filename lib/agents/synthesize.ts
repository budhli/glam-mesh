import { streamText } from 'ai'
import { xai } from '@ai-sdk/xai'
import type { SharedCart } from '@/lib/store'
import { getProductById } from '@/lib/products'

export async function streamSynthesis(cart: SharedCart): Promise<Response> {
  const itemLines = cart.items
    .map(item => {
      const p = getProductById(item.productId)
      return `• ${p?.icon ?? '💄'} ${p?.name ?? item.productId} ×${item.quantity} — $${p?.price ?? '?'}`
    })
    .join('\n')

  const upvotes = cart.votes.filter(v => v.vote === 'up').length
  const downvotes = cart.votes.filter(v => v.vote === 'down').length
  const commentLines = cart.votes
    .filter(v => v.comment.trim())
    .map(v => `  ${v.voter} (${v.vote === 'up' ? '👍' : '👎'}): "${v.comment}"`)
    .join('\n')

  const result = streamText({
    model: xai('grok-3-latest'),
    system: 'You are a warm and fun social shopping advisor. Keep your verdict under 150 words. Be direct with your final recommendation.',
    prompt: `"${cart.owner}" shared their Glam Mesh cart with friends before buying and wants a group verdict.

CART ITEMS:
${itemLines}

FRIEND VOTES: ${upvotes} 👍  ${downvotes} 👎
${commentLines ? `FRIEND COMMENTS:\n${commentLines}` : '(no comments yet)'}

Give a synthesis verdict: summarise the group's sentiment, highlight any standout feedback, and give a clear final recommendation on whether they should buy.`,
  })
  return result.toTextStreamResponse()
}
