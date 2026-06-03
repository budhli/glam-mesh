'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'ai'
  text: string
  streaming?: boolean
}

interface RecommendationChatProps {
  onRecommendedIds: (ids: string[]) => void
}

export function RecommendationChat({ onRecommendedIds }: RecommendationChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: "Hi! I'm your Glam AI stylist 💄 Tell me your skin tone, skin type, and what you're looking for — I'll find the perfect products for you." }
  ])
  const [input, setInput] = useState('')
  const [skinTone, setSkinTone] = useState('')
  const [skinType, setSkinType] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const question = input.trim()
    if (!question || loading) return

    setInput('')
    setLoading(true)

    // Add user message
    setMessages(prev => [...prev, { role: 'user', text: question }])

    // Add empty AI bubble for streaming
    setMessages(prev => [...prev, { role: 'ai', text: '', streaming: true }])

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skinTone, skinType, question }),
      })

      if (!res.ok || !res.body) {
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'ai', text: 'Sorry, something went wrong. Check your API key and try again.' }
          return updated
        })
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        fullText += decoder.decode(value, { stream: true })
        // Update the streaming bubble
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'ai', text: fullText, streaming: true }
          return updated
        })
      }

      // Finalise — remove streaming flag
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { role: 'ai', text: fullText }
        return updated
      })

      // Highlight matching products
      const ids = Array.from(fullText.matchAll(/\[p(\d+)\]/g)).map(m => `p${m[1]}`)
      if (ids.length > 0) onRecommendedIds([...new Set(ids)])

    } catch {
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = { role: 'ai', text: 'Network error. Please try again.' }
        return updated
      })
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div
      className="flex flex-col rounded-2xl overflow-hidden shadow-[0_2px_16px_rgba(26,18,8,0.07)]"
      style={{ backgroundColor: '#ffffff', border: '1px solid #e8ddd4' }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center gap-2 border-b"
        style={{ borderColor: '#e8ddd4', backgroundColor: '#fdf5fb' }}
      >
        <div
          className="w-2 h-2 rounded-full animate-pulse"
          style={{ backgroundColor: '#cba8be' }}
        />
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: '#9a7597', fontFamily: 'var(--font-body)' }}
        >
          Glam AI Stylist
        </span>
      </div>

      {/* Messages */}
      <div className="flex flex-col gap-3 p-4 overflow-y-auto" style={{ height: '320px' }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'ai' && (
              <span className="text-base mr-2 mt-0.5 flex-shrink-0">✨</span>
            )}
            <div
              className="max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed"
              style={msg.role === 'user' ? {
                background: 'linear-gradient(135deg, #9a7597 0%, #cba8be 100%)',
                color: '#fff',
                borderBottomRightRadius: '4px',
                fontFamily: 'var(--font-body)',
              } : {
                backgroundColor: '#faf8f4',
                color: '#1a1208',
                border: '1px solid #e8ddd4',
                borderBottomLeftRadius: '4px',
                fontFamily: 'var(--font-body)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {msg.text}
              {msg.streaming && (
                <span
                  className="inline-block w-1.5 h-3 ml-0.5 animate-pulse rounded-sm"
                  style={{ backgroundColor: '#cba8be', verticalAlign: 'text-bottom' }}
                />
              )}
              {!msg.text && msg.streaming && (
                <span style={{ color: '#b8a89a' }}>Thinking...</span>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Context chips */}
      <div
        className="flex gap-2 px-4 py-2 border-t"
        style={{ borderColor: '#f3ede6', backgroundColor: '#fdf5fb' }}
      >
        <input
          value={skinTone}
          onChange={e => setSkinTone(e.target.value)}
          placeholder="Skin tone"
          className="flex-1 text-[11px] px-2.5 py-1.5 rounded-full focus:outline-none"
          style={{
            backgroundColor: '#fff',
            border: '1px solid #e8ddd4',
            color: '#1a1208',
            fontFamily: 'var(--font-body)',
            cursor: 'text',
          }}
        />
        <input
          value={skinType}
          onChange={e => setSkinType(e.target.value)}
          placeholder="Skin type"
          className="flex-1 text-[11px] px-2.5 py-1.5 rounded-full focus:outline-none"
          style={{
            backgroundColor: '#fff',
            border: '1px solid #e8ddd4',
            color: '#1a1208',
            fontFamily: 'var(--font-body)',
            cursor: 'text',
          }}
        />
      </div>

      {/* Input row */}
      <div
        className="flex items-end gap-2 px-3 py-3 border-t"
        style={{ borderColor: '#e8ddd4' }}
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask me anything about products..."
          rows={1}
          disabled={loading}
          className="flex-1 text-xs rounded-xl px-3 py-2 resize-none focus:outline-none"
          style={{
            backgroundColor: '#faf8f4',
            border: '1px solid #e8ddd4',
            color: '#1a1208',
            fontFamily: 'var(--font-body)',
            cursor: 'text',
            minHeight: '36px',
            maxHeight: '80px',
          }}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-opacity disabled:opacity-40"
          style={{
            background: 'linear-gradient(135deg, #9a7597, #cba8be)',
            color: '#fff',
            cursor: 'none',
            border: 'none',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
