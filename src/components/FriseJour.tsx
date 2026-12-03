import { MARGE_MIN, heureFin, joli, occupation, plages } from '../lib/planning'
import { t } from '../lib/i18n'

const toMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))

// Frise de la journée : ouverture, pause de midi, rendez-vous déjà pris et créneau choisi
export default function FriseJour({ date, duree, choix, onChoisir }: { date: string; duree: number; choix: string; onChoisir: (h: string) => void }) {
  const p = plages(date)
  if (!p.length) return null
  const debut = toMin(p[0][0])
  const fin = toMin(p[p.length - 1][1])
  const total = fin - debut
  const pct = (m: number) => `${((m - debut) / total) * 100}%`
  const larg = (a: number, b: number) => `${((b - a) / total) * 100}%`
  const pris = occupation(date)
  const heures = Array.from({ length: Math.floor(total / 60) + 1 }, (_, i) => debut + i * 60).filter((m) => m <= fin)

  return (
    <div className="select-none" aria-hidden="true">
      <div className="relative h-11 overflow-hidden rounded-2xl bg-mist shadow-[inset_0_2px_6px_rgb(23_36_43/0.08)]">
        {/* pauses entre les plages */}
        {p.slice(1).map(([o], i) => {
          const a = toMin(p[i][1])
          return (
            <div
              key={o}
              className="absolute inset-y-0"
              style={{ left: pct(a), width: larg(a, toMin(o)), background: 'repeating-linear-gradient(135deg, rgb(23 36 43 / 0.08) 0 6px, transparent 6px 12px)' }}
              title={t('Pause')}
            />
          )
        })}
        {/* rendez-vous déjà pris */}
        {pris.map((r) => (
          <div
            key={r.debut}
            className="absolute inset-y-1.5 rounded-lg bg-ink/25"
            style={{ left: pct(toMin(r.debut) - MARGE_MIN / 2), width: larg(toMin(r.debut), toMin(r.fin) + MARGE_MIN) }}
          />
        ))}
        {/* créneau choisi */}
        {choix && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => onChoisir(choix)}
            className="absolute inset-y-1 flex items-center justify-center overflow-hidden rounded-lg text-[11px] font-medium text-white shadow-[0_0_0_1px_rgb(48_133_210/0.6),0_0_18px_-2px_rgb(48_133_210/0.8)] transition-[left,width] duration-500 ease-[var(--ease-soft)]"
            style={{ left: pct(toMin(choix)), width: larg(toMin(choix), toMin(choix) + duree), background: 'linear-gradient(180deg,#4d9be0,#3085d2)' }}
          >
            <span className="truncate px-1">{joli(choix)}–{joli(heureFin(choix, duree))}</span>
          </button>
        )}
      </div>
      <div className="relative mt-1 h-4 text-[10px] text-ink/40 tabular-nums">
        {heures.map((m, i) => (
          <span key={m} className={`absolute ${i === 0 ? '' : i === heures.length - 1 && m === fin ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: pct(m) }}>
            {Math.floor(m / 60)}h
          </span>
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink/50">
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-ink/25" /> {t('déjà réservé')}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm" style={{ background: 'repeating-linear-gradient(135deg, rgb(23 36 43 / 0.25) 0 2px, transparent 2px 4px)' }} /> {t('pause')}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-sky-4" /> {t('votre créneau')}</span>
      </div>
    </div>
  )
}
