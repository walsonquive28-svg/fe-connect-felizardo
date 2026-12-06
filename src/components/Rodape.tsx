import type { ReactNode } from 'react'
import { categorias, contacto, ligacoes, redes } from '../data'
import Logotipo from './Logotipo'

const traco = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const icones: Record<string, ReactNode> = {
  Facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  Instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  YouTube: (
    <>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </>
  ),
  LinkedIn: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  WhatsApp: (
    <>
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .75a3.5 3.5 0 0 1-1.75-1.75l.75-1-1-2z" />
    </>
  ),
}

export default function Rodape() {
  const naPaginaInicial = window.location.pathname === '/'
  const hrefDeNavegacao = (href: string) =>
    href.startsWith('#') && !naPaginaInicial ? `/${href}` : href

  return (
    <footer className="rodape">
      <div className="rodape-grelha">
        <div className="rodape-marca">
          <a href={naPaginaInicial ? '#inicio' : '/'} aria-label="Fé Connect, início">
            <Logotipo />
          </a>
          <p>Cursos online para estudar a Palavra e aprender novas competências, ao seu ritmo e onde estiver.</p>
          <ul className="redes">
            {redes.map((r) => (
              <li key={r.nome}>
                <a href={r.href} target="_blank" rel="noreferrer" aria-label={r.nome}>
                  <svg width="20" height="20" viewBox="0 0 24 24" {...traco} aria-hidden="true">
                    {icones[r.nome]}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Navegação do rodapé">
          <h3>Navegação</h3>
          <ul>
            {ligacoes.map((l) => (
              <li key={l.href}>
                <a href={hrefDeNavegacao(l.href)}>{l.nome}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Categorias">
          <h3>Categorias</h3>
          <ul>
            {categorias.map((c) => (
              <li key={c.titulo}>
                <a href="/marketplace">{c.titulo}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3>Contactos</h3>
          <ul className="rodape-contactos">
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" {...traco} aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-10 6L2 7" />
              </svg>
              <a href={`mailto:${contacto.email}`}>{contacto.email}</a>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" {...traco} aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <a href={`tel:${contacto.telefone.replace(/\s/g, '')}`}>{contacto.telefone}</a>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" {...traco} aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{contacto.localizacao}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="rodape-fim">
        <p>© {new Date().getFullYear()} Fé Connect. Todos os direitos reservados.</p>
        <ul>
          <li><a href={hrefDeNavegacao('#privacidade')}>Privacidade</a></li>
          <li><a href={hrefDeNavegacao('#termos')}>Termos de uso</a></li>
        </ul>
      </div>
    </footer>
  )
}
