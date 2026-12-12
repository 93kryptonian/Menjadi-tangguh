import { initials } from '../../utils/format'

const TONES = [
  'bg-pink text-coral-700', 'bg-sky text-sky-900', 'bg-coral text-white', 'bg-blush text-coral-700 ring-1 ring-pink',
  'bg-mist text-sky-900 ring-1 ring-sky', 'bg-coral-700 text-white', 'bg-sky-800 text-white', 'bg-ink text-white',
]
export const AVATAR_TONE_COUNT = TONES.length

export function Avatar({ name, tone = 0, size = 40 }: { name: string; tone?: number; size?: number }) {
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${TONES[tone % TONES.length]}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}>{initials(name)}</span>
  )
}
