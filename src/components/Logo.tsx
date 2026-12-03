import { salon } from '../content'

// Logo texte provisoire, dans l'esprit du logo easylog (serif italique + sans)
export default function Logo({ dark = false }: { dark?: boolean }) {
  const [a, b] = salon.nom.split(' & ')
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap leading-none ${dark ? 'text-ink' : 'text-white'}`} style={{ fontSize: 'calc(26 * var(--u))' }}>
      <span className="font-serif italic" style={{ fontSize: '1.15em' }}>
        {a}
      </span>
      <span className="font-sans font-medium tracking-[-0.04em]">&amp;{b?.toLowerCase()}</span>
    </span>
  )
}
