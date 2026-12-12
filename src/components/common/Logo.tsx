import { Link } from 'react-router-dom'
import logo from '../../assets/brand/menjadi-tangguh-logo-web.png'

/** Logo resmi: proporsi asli, latar transparan, tanpa kontainer tambahan. */
export function Logo({ to = '/', className = 'h-10', asLink = true }: { to?: string; className?: string; asLink?: boolean }) {
  const img = <img src={logo} alt="Menjadi Tangguh" className={`w-auto ${className}`} width={1400} height={445} />
  return asLink ? <Link to={to} aria-label="Menjadi Tangguh — beranda" className="inline-block shrink-0">{img}</Link> : img
}
