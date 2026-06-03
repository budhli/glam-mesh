'use client'

import { useState } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'

interface SynthesisResultProps {
  shareId: string
  upvotes: number
  downvotes: number
}

export function SynthesisResult({ shareId, upvotes, downvotes }: SynthesisResultProps) {
  const [loading, setLoading] = useState(false)
  const [synthesisText, setSynthesisText] = useState('')

  async function handleSynthesize() {
    setLoading(true)
    setSynthesisText('')

    try {
      const res = await fetch('/api/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shareId }),
      })

      if (!res.body) {
        setSynthesisText('No response received.')
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        setSynthesisText(fullText)
      }
    } catch (err) {
      setSynthesisText('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const total = upvotes + downvotes
  const upPct = total > 0 ? Math.round((upvotes / total) * 100) : 0
  const downPct = total > 0 ? Math.round((downvotes / total) * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Vote tally */}
      <GlassCard className="p-6">
        <h2
          className="text-sm font-bold uppercase tracking-widest mb-4"
          style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
        >
          Vote Tally
        </h2>
        <div className="flex gap-4">
          <div
            className="flex-1 rounded-xl p-4 text-center"
            style={{ backgroundColor: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <p className="text-3xl font-bold text-emerald-600">{upvotes}</p>
            <p
              className="text-[10px] uppercase tracking-widest mt-1"
              style={{ color: '#6b7c6b', fontFamily: 'var(--font-body)' }}
            >
              👍 Yes ({upPct}%)
            </p>
          </div>
          <div
            className="flex-1 rounded-xl p-4 text-center"
            style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <p className="text-3xl font-bold text-red-500">{downvotes}</p>
            <p
              className="text-[10px] uppercase tracking-widest mt-1"
              style={{ color: '#7c6b6b', fontFamily: 'var(--font-body)' }}
            >
              👎 Skip ({downPct}%)
            </p>
          </div>
        </div>

        {total > 0 && (
          <div
            className="mt-4 h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: '#e8ddd4' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${upPct}%`,
                background: 'linear-gradient(to right, #c4956a, #d4776a)',
              }}
            />
          </div>
        )}
      </GlassCard>

      {/* AI Synthesis button */}
      <button
        onClick={handleSynthesize}
        disabled={loading}
        className={`text-xs font-bold uppercase tracking-widest py-4 rounded-xl transition-all active:scale-[0.99] text-white ${
          loading ? 'cursor-not-allowed animate-pulse opacity-60' : 'hover:opacity-90'
        }`}
        style={{
          backgroundColor: '#c4956a',
          fontFamily: 'var(--font-body)',
        }}
      >
        {loading ? '🤖 Synthesising...' : '🤖 Run AI Synthesis'}
      </button>

      {/* Streaming synthesis output */}
      {synthesisText && (
        <GlassCard className="p-6">
          <h3
            className="text-[10px] uppercase tracking-widest font-semibold mb-3"
            style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
          >
            AI Synthesis
          </h3>
          <p
            className="text-sm leading-relaxed whitespace-pre-wrap"
            style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
          >
            {synthesisText}
          </p>
        </GlassCard>
      )}
    </div>
  )
}
