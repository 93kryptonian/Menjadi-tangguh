import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, CheckCircle2, Clock, Mic, MicOff, PhoneOff, ShieldAlert, Video } from 'lucide-react'
import { consultationService } from '../../services/consultationService'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { useData } from '../../hooks/useData'
import { Avatar } from '../../components/common/Avatar'
import { Disclaimer, EmptyState } from '../../components/common/States'
import { formatDate, formatDuration, formatTime } from '../../utils/format'

const EXPERTS = [
  { name: 'Konselor Ilustrasi A', focus: 'Kecemasan & manajemen stres', tone: 1 },
  { name: 'Konselor Ilustrasi B', focus: 'Relasi & keluarga', tone: 0 },
  { name: 'Konselor Ilustrasi C', focus: 'Karier & pengembangan diri', tone: 4 },
]
const TOPICS = ['Kecemasan & stres', 'Hubungan & keluarga', 'Pekerjaan & karier', 'Kepercayaan diri', 'Parenting', 'Lainnya']
type Phase = 'lobby' | 'connecting' | 'call' | 'ended'

export default function VideoPage() {
  useData()
  const { user } = useAuth()
  const { toast, confirm } = useUI()
  const [phase, setPhase] = useState<Phase>('lobby')
  const [expert, setExpert] = useState(0)
  const [topic, setTopic] = useState(TOPICS[0])
  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  const [sec, setSec] = useState(0)
  const startedAt = useRef<string>('')
  const [lastDuration, setLastDuration] = useState(0)

  useEffect(() => {
    if (phase !== 'call') return
    const t = setInterval(() => setSec((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'connecting') return
    const t = setTimeout(() => { startedAt.current = new Date().toISOString(); setSec(0); setPhase('call') }, 1800)
    return () => clearTimeout(t)
  }, [phase])

  if (!user) return null
  const history = consultationService.listSessions(user.id)
  const ex = EXPERTS[expert]

  const endCall = async () => {
    if (!(await confirm({ title: 'Akhiri konsultasi?', message: 'Sesi simulasi akan diakhiri dan dicatat di riwayat.', confirmLabel: 'Akhiri' }))) return
    consultationService.saveSession({ userId: user.id, type: 'video', expertName: ex.name, topic, startedAt: startedAt.current, endedAt: new Date().toISOString(), durationSec: sec })
    setLastDuration(sec); setPhase('ended'); toast('Sesi konsultasi selesai dan tersimpan di riwayat')
  }

  const ctl = (on: boolean) => `flex h-12 w-12 items-center justify-center rounded-full transition ${on ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-white text-ink'}`

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Konsultasi via Video</h1>
      <p className="mt-1 text-muted">Rasakan pengalaman sesi tatap muka secara virtual.</p>
      <div className="mt-4"><Disclaimer><strong>Simulasi antarmuka.</strong> Tidak ada koneksi video, kamera, atau mikrofon sungguhan yang digunakan, dan tidak ada konselor nyata di seberang. Profil konselor adalah ilustrasi.</Disclaimer></div>

      {phase === 'lobby' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="card p-6" aria-labelledby="info-h">
            <h2 id="info-h" className="text-lg font-bold">Informasi konsultasi</h2>
            <fieldset className="mt-4"><legend className="label">Pilih konselor (ilustrasi)</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {EXPERTS.map((e, i) => (
                  <label key={e.name} className={`cursor-pointer rounded-2xl border p-4 text-center transition ${expert === i ? 'border-coral bg-blush' : 'border-line hover:border-pink'}`}>
                    <input type="radio" name="expert" className="sr-only" checked={expert === i} onChange={() => setExpert(i)} />
                    <span className="mx-auto block w-fit"><Avatar name={e.name.replace('Konselor ', '')} tone={e.tone} size={56} /></span>
                    <span className="mt-2 block text-sm font-bold">{e.name}</span><span className="block text-xs text-muted">{e.focus}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-5"><label htmlFor="topic" className="label">Topik</label>
              <select id="topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button className={`btn btn-sm ${mic ? 'btn-secondary' : 'btn-soft'}`} onClick={() => setMic(!mic)} aria-pressed={mic}>{mic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}Mikrofon {mic ? 'aktif' : 'mati'}</button>
              <button className={`btn btn-sm ${cam ? 'btn-secondary' : 'btn-soft'}`} onClick={() => setCam(!cam)} aria-pressed={cam}>{cam ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}Kamera {cam ? 'aktif' : 'mati'}</button>
            </div>
            <button className="btn btn-primary mt-6" onClick={() => setPhase('connecting')}><Video className="h-5 w-5" />Mulai Konsultasi</button>
          </section>
          <aside className="space-y-4">
            <div className="card p-5"><h2 className="flex items-center gap-2 font-bold"><ShieldAlert className="h-5 w-5 text-coral" />Perlu bantuan segera?</h2><p className="mt-2 text-sm text-muted">Jika kamu dalam keadaan darurat, hubungi 112 atau layanan kesehatan terdekat. Kemenkes 119 (ext. 8) untuk dukungan kesehatan jiwa. Mohon verifikasi nomor terbaru.</p></div>
          </aside>
        </div>
      )}

      {phase === 'connecting' && (
        <div className="card mt-6 flex flex-col items-center gap-4 py-20 text-center" role="status">
          <Avatar name={ex.name.replace('Konselor ', '')} tone={ex.tone} size={88} />
          <p className="text-lg font-bold">Menghubungkan ke {ex.name}…</p><p className="text-sm text-muted">(simulasi)</p>
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-pink"><div className="h-full w-1/2 animate-pulse rounded-full bg-coral" /></div>
        </div>
      )}

      {phase === 'call' && (
        <div className="mt-6 overflow-hidden rounded-3xl bg-ink text-white" aria-label="Layar panggilan">
          <div className="flex items-center justify-between px-5 py-3 text-sm">
            <span className="chip bg-white/15 text-white">Simulasi</span>
            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums" role="timer"><span className="h-2 w-2 animate-pulse rounded-full bg-coral" />{formatDuration(sec)}</span>
          </div>
          <div className="relative flex h-[380px] flex-col items-center justify-center gap-3 sm:h-[440px]">
            <Avatar name={ex.name.replace('Konselor ', '')} tone={ex.tone} size={120} />
            <p className="text-xl font-bold">{ex.name}</p><p className="text-sm text-white/70">{ex.focus} · Topik: {topic}</p>
            <div className="absolute bottom-4 right-4 flex h-28 w-20 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:h-32 sm:w-24">
              {cam ? <Avatar name={user.name} tone={user.avatarTone} size={44} /> : <CameraOff className="h-6 w-6 text-white/70" />}
              <span className="absolute bottom-1 text-[10px] text-white/80">Kamu</span>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 border-t border-white/10 px-4 py-4">
            <button className={ctl(mic)} onClick={() => setMic(!mic)} aria-label={mic ? 'Matikan mikrofon' : 'Nyalakan mikrofon'} aria-pressed={!mic}>{mic ? <Mic /> : <MicOff />}</button>
            <button className={ctl(cam)} onClick={() => setCam(!cam)} aria-label={cam ? 'Matikan kamera' : 'Nyalakan kamera'} aria-pressed={!cam}>{cam ? <Camera /> : <CameraOff />}</button>
            <button className="flex h-12 items-center gap-2 rounded-full bg-coral px-6 font-semibold hover:bg-coral-600" onClick={endCall}><PhoneOff className="h-5 w-5" />Akhiri</button>
          </div>
        </div>
      )}

      {phase === 'ended' && (
        <div className="card mt-6 flex flex-col items-center gap-3 py-14 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-600" /><h2 className="text-xl font-bold">Sesi simulasi selesai</h2>
          <p className="text-muted">Durasi {formatDuration(lastDuration)} bersama {ex.name}. Terima kasih sudah mencoba!</p>
          <button className="btn btn-primary mt-2" onClick={() => setPhase('lobby')}>Kembali</button>
        </div>
      )}

      <section className="mt-10" aria-labelledby="hist-h">
        <h2 id="hist-h" className="mb-3 text-xl font-bold">Riwayat konsultasi video</h2>
        {history.length === 0 ? <EmptyState title="Belum ada riwayat" text="Sesi yang kamu selesaikan akan muncul di sini." /> : (
          <ul className="space-y-3">{history.map((s) => (
            <li key={s.id} className="card flex flex-wrap items-center gap-3 p-4 text-sm">
              <Video className="h-5 w-5 text-sky-700" /><span className="font-bold">{s.expertName}</span><span className="text-muted">· {s.topic}</span>
              <span className="ml-auto inline-flex items-center gap-1 text-muted"><Clock className="h-4 w-4" />{formatDuration(s.durationSec)} · {formatDate(s.startedAt)}, {formatTime(s.startedAt)}</span>
            </li>))}
          </ul>
        )}
      </section>
    </div>
  )
}
