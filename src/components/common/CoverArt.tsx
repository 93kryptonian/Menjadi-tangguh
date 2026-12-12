import { categoryMeta } from './categoryMeta'

/** Ilustrasi sampul abstrak (SVG lokal, tanpa gambar eksternal) dengan palet merek. */
export function CoverArt({ category, seed = 0, className = '' }: { category: string; seed?: number; className?: string }) {
  const m = categoryMeta(category)
  const Icon = m.icon
  const v = seed % 3
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${m.grad} ${className}`} aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
        <circle cx={v === 0 ? 330 : v === 1 ? 60 : 200} cy={v === 2 ? 270 : 40} r="120" fill="#F04459" opacity="0.08" />
        <circle cx={v === 0 ? 40 : 360} cy="230" r="90" fill="#2F7FA8" opacity="0.10" />
        <path d={`M0 ${170 + v * 10} Q 100 ${120 - v * 10} 200 ${170} T 400 ${150 + v * 8} V240 H0Z`} fill="#fff" opacity="0.55" />
        <circle cx="70" cy="60" r="6" fill={m.accent} opacity="0.35" />
        <circle cx="330" cy="150" r="9" fill={m.accent} opacity="0.25" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/80 shadow-card backdrop-blur-sm">
          <Icon className="h-8 w-8" style={{ color: m.accent }} strokeWidth={1.8} />
        </span>
      </div>
    </div>
  )
}
