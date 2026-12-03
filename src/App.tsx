import { useEffect, useRef, useState } from 'react'
import Hero from './components/Hero'
import Salon from './components/Salon'
import Tarifs from './components/Tarifs'
import Booking from './components/Booking'
import Footer from './components/Footer'
import Assistant from './components/Assistant'
import Cursor from './components/Cursor'
import StickyNav from './components/StickyNav'
import { Confidentialite, MentionsLegales } from './pages/Legal'
import Planning from './pages/Planning'
import { initScroll, scrollToId, scrollTop } from './lib/scroll'
import { initTilt, observeRise } from './lib/depth'
import { t, useLang } from './lib/i18n'

// Routage minimal par hash : « #mentions-legales » etc. = page, tout autre « #id » = section de l'accueil
const PAGES = ['mentions-legales', 'confidentialite', 'planning']
const route = () => {
  const h = window.location.hash.slice(1)
  return PAGES.includes(h) ? '/' + h : '/'
}

export default function App() {
  const lang = useLang()
  const [page, setPage] = useState(route)
  const pageRef = useRef(page)
  pageRef.current = page

  useEffect(() => {
    initScroll()
    initTilt()
    // Section demandée à l'arrivée (ex. lien partagé « #tarifs »)
    const h = window.location.hash.slice(1)
    if (h && !PAGES.includes(h)) setTimeout(() => scrollToId(h, true), 50)
  }, [])

  // Tous les liens « #… » du site passent par ici : pas de saut brusque, un défilement doux
  useEffect(() => {
    const go = (id: string) => {
      if (PAGES.includes(id)) {
        setPage('/' + id)
        scrollTop()
      } else {
        if (pageRef.current !== '/') {
          // On revient d'abord à l'accueil, puis on descend à la section
          setPage('/')
          setTimeout(() => scrollToId(id, true), 30)
        } else {
          scrollToId(id)
        }
      }
      try {
        history.replaceState(null, '', '#' + id)
      } catch {
        /* aperçu en iframe : on ignore */
      }
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (!a) return
      const id = a.getAttribute('href')!.slice(1)
      if (!id) return
      e.preventDefault()
      go(id)
    }
    const onHash = () => go(window.location.hash.slice(1) || 'accueil')
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHash)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  // Apparitions 3D : on observe les nouvelles cartes à chaque changement de page
  useEffect(() => {
    const t = setTimeout(observeRise, 60)
    return () => clearTimeout(t)
  }, [page])

  useEffect(() => {
    const titres: Record<string, string> = {
      '/mentions-legales': 'Mentions légales',
      '/confidentialite': 'Politique de confidentialité',
      '/planning': 'Planning du salon',
    }
    document.title = titres[page] ? t(titres[page]) : 'Poil & Velours'
  }, [page, lang])

  return (
    <>
      {page === '/mentions-legales' ? (
        <MentionsLegales />
      ) : page === '/confidentialite' ? (
        <Confidentialite />
      ) : page === '/planning' ? (
        <Planning />
      ) : (
        <main>
          <Hero />
          <Tarifs />
          <Salon />
          <Booking />
          <Footer />
          <StickyNav />
        </main>
      )}
      {page !== '/planning' && <Assistant />}
      <Cursor />
    </>
  )
}
