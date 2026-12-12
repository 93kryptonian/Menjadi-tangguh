import { Baby, Brain, Briefcase, Coffee, Heart, HeartPulse, MessageCircle, Sprout, Wallet, BookHeart, type LucideIcon } from 'lucide-react'

export interface CategoryMeta { icon: LucideIcon; chip: string; grad: string; accent: string }

const PINK = { chip: 'bg-pink text-coral-700', grad: 'from-pink via-blush to-white', accent: '#F04459' }
const BLUE = { chip: 'bg-sky text-sky-900', grad: 'from-sky via-mist to-white', accent: '#2F7FA8' }
const MIX = { chip: 'bg-pink/70 text-coral-700', grad: 'from-pink via-white to-sky', accent: '#E0556B' }

/** Pemetaan kategori (artikel & forum) ke ikon dan nuansa warna merek. */
export function categoryMeta(name: string): CategoryMeta {
  const n = name.toLowerCase()
  if (n.includes('mental')) return { icon: Brain, ...PINK }
  if (n.includes('perempuan')) return { icon: HeartPulse, ...MIX }
  if (n.includes('relationship')) return { icon: Heart, ...PINK }
  if (n.includes('parenting')) return { icon: Baby, ...BLUE }
  if (n.includes('karier') || n.includes('career')) return { icon: Briefcase, ...BLUE }
  if (n.includes('pengembangan') || n.includes('self')) return { icon: Sprout, ...MIX }
  if (n.includes('keuangan') || n.includes('financial')) return { icon: Wallet, ...BLUE }
  if (n.includes('stories')) return { icon: BookHeart, ...PINK }
  if (n.includes('lifestyle')) return { icon: Coffee, ...MIX }
  return { icon: MessageCircle, ...BLUE }
}
