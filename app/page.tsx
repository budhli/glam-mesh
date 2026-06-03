import Link from 'next/link'
import { GlassCard } from '@/components/ui/GlassCard'

const steps = [
  {
    icon: '🛍️',
    title: 'Browse & Get Recommended',
    description: 'Tell the AI your skin tone and type. Get personalised product recommendations.',
  },
  {
    icon: '💬',
    title: 'Share Your Cart',
    description: 'Add products and share your cart via WhatsApp with friends. One tap, pre-filled message.',
  },
  {
    icon: '🤖',
    title: 'AI Group Verdict',
    description: "Friends vote and comment. Our AI synthesises the group's opinion into a final verdict.",
  },
]

const techBadges = [
  'Next.js 16', 'React 19', 'Google Gemini 1.5 Flash',
  'Vercel AI SDK', 'Upstash Redis', 'Tailwind CSS 4',
]

export default function LandingPage() {
  return (
    <main className="min-h-screen antialiased" style={{ backgroundColor: '#faf8f4' }}>
      <div className="max-w-4xl mx-auto px-6 py-20 flex flex-col gap-24">

        {/* Hero */}
        <section className="flex flex-col items-center text-center gap-8">
          <div className="text-7xl select-none" aria-hidden>💄</div>
          <div className="flex flex-col gap-3">
            <h1
              className="text-6xl sm:text-7xl font-black tracking-tight leading-none"
              style={{
                background: 'linear-gradient(135deg, #9a7597 0%, #b194ac 40%, #cba8be 70%, #ddc4d3 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontFamily: 'var(--font-display)',
              }}
            >
              Glam Mesh
            </h1>
            <p
              className="text-lg sm:text-xl font-light tracking-wide"
              style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
            >
              Social shopping, powered by AI
            </p>
          </div>
          <p
            className="max-w-md text-base leading-relaxed"
            style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
          >
            Share your cart with friends, let them vote, and get an AI-powered group verdict. Shopping as a team sport.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <Link
              href="/shop"
              className="px-8 py-3.5 rounded-full text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: '#c4956a', fontFamily: 'var(--font-body)' }}
            >
              Enter the Shop →
            </Link>
            <a
              href="#how-it-works"
              className="text-sm transition-colors"
              style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}
            >
              See how it works ↓
            </a>
          </div>
        </section>

        {/* Divider */}
        <div className="w-16 h-px mx-auto" style={{ backgroundColor: '#e8ddd4' }} />

        {/* How it works */}
        <section id="how-it-works" className="flex flex-col gap-8">
          <h2
            className="text-xs uppercase tracking-widest text-center font-semibold"
            style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
          >
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <GlassCard key={i} className="p-7 flex flex-col gap-4 items-center text-center">
                <span className="text-4xl">{step.icon}</span>
                <div className="flex flex-col gap-1.5">
                  <span
                    className="text-[9px] uppercase tracking-widest font-semibold"
                    style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
                  >
                    Step {i + 1}
                  </span>
                  <h3
                    className="text-sm font-bold leading-snug"
                    style={{ color: '#1a1208', fontFamily: 'var(--font-display)' }}
                  >
                    {step.title}
                  </h3>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: '#6b5b4e', fontFamily: 'var(--font-body)' }}
                  >
                    {step.description}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* Tech stack */}
        <section className="flex flex-col gap-5 items-center">
          <h2
            className="text-xs uppercase tracking-widest font-semibold"
            style={{ color: '#c4956a', fontFamily: 'var(--font-body)' }}
          >
            Built With
          </h2>
          <div className="flex flex-wrap gap-2.5 justify-center">
            {techBadges.map(badge => (
              <span
                key={badge}
                className="text-xs px-4 py-1.5 rounded-full border"
                style={{
                  color: '#6b5b4e',
                  borderColor: '#e8ddd4',
                  backgroundColor: '#ffffff',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {badge}
              </span>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center border-t pt-8" style={{ borderColor: '#e8ddd4' }}>
          <p className="text-xs" style={{ color: '#b8a89a', fontFamily: 'var(--font-body)' }}>
            Built as a portfolio demo · Real AI · Real integrations
          </p>
        </footer>

      </div>
    </main>
  )
}
