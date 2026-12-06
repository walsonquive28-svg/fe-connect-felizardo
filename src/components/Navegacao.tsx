import { useEffect, useRef, useState, type FormEvent } from 'react'
import { categoriasMenu, ligacoes, ofertasMenu } from '../data'
import Botao from './Botao'
import { iconesCategorias } from './IconesCategorias'
import Logotipo from './Logotipo'
import { icones as iconesOfertas } from './Oferecemos'

type Props = {
  pesquisa: string
  aoPesquisar: (valor: string) => void
  alvoPesquisa?: string
  textoPesquisa?: string
}

type Painel = 'categorias' | 'cursos' | null

export default function Navegacao({ pesquisa, aoPesquisar, alvoPesquisa = 'cursos', textoPesquisa = 'Pesquisar cursos' }: Props) {
  const [aberto, setAberto] = useState(false)
  const [painel, setPainel] = useState<Painel>(null)
  const cabecalho = useRef<HTMLElement>(null)
  const naPaginaInicial = window.location.pathname === '/'
  const fechar = () => {
    setAberto(false)
    setPainel(null)
  }
  const alternar = (p: Exclude<Painel, null>) => {
    setAberto(false)
    setPainel(painel === p ? null : p)
  }

  useEffect(() => {
    if (!painel) return
    const fora = (e: MouseEvent) => {
      if (!cabecalho.current?.contains(e.target as Node)) setPainel(null)
    }
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setPainel(null)
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('mousedown', fora)
      document.removeEventListener('keydown', tecla)
    }
  }, [painel])

  function enviar(e: FormEvent) {
    e.preventDefault()
    fechar()
    const alvo = document.getElementById(alvoPesquisa)
    if (alvo) alvo.scrollIntoView()
    else window.location.href = '/marketplace'
  }

  return (
    <header className="cabecalho" ref={cabecalho}>
      <a href={naPaginaInicial ? '#inicio' : '/'} className="marca" onClick={fechar}>
        <Logotipo />
      </a>

      <form className="pesquisa" role="search" onSubmit={enviar}>
        <input
          type="search"
          placeholder={textoPesquisa}
          aria-label={textoPesquisa}
          value={pesquisa}
          onChange={(e) => aoPesquisar(e.target.value)}
        />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
      </form>

      <nav id="menu" className={aberto ? 'menu menu-aberto' : 'menu'}>
        <ul>
          {ligacoes
            .filter((l) => l.href !== '#categorias')
            .map((l) => (
              <li key={l.href}>
                {l.href === '#inicio' ? (
                  // No cabeçalho, "Início" dá lugar a "Cursos"; o logotipo continua a levar ao início.
                  <button type="button" aria-expanded={painel === 'cursos'} aria-controls="painel-cursos" onClick={() => alternar('cursos')}>
                    Cursos
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                ) : (
                  <a href={l.href.startsWith('#') && !naPaginaInicial ? `/${l.href}` : l.href} onClick={fechar}>
                    {l.nome}
                  </a>
                )}
              </li>
            ))}
        </ul>
      </nav>

      <div className="cabecalho-acoes">
        <button
          type="button"
          className="icone-botao"
          aria-label="Categorias"
          aria-expanded={painel === 'categorias'}
          aria-controls="painel-categorias"
          onClick={() => alternar('categorias')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
          </svg>
        </button>

        <Botao
          href="/entrar"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Entrar (abre em nova aba)"
          className="entrar"
          onClick={fechar}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
          </svg>
          Entrar
        </Botao>

        <button
          type="button"
          className="botao botao-menu"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls="menu"
          onClick={() => {
            setPainel(null)
            setAberto(!aberto)
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d={aberto ? 'M6 6l12 12M18 6L6 18' : 'M3 6h18M3 12h18M3 18h18'} />
          </svg>
        </button>
      </div>

      <div id="painel-cursos" className={painel === 'cursos' ? 'painel painel-aberto' : 'painel'}>
        <div className="painel-interno">
          <ul className="painel-corpo">
            {categoriasMenu.map((c) => (
              <li key={c.nome}>
                <a href="/marketplace" onClick={fechar}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {iconesCategorias[c.icone]}
                  </svg>
                  {c.nome}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div id="painel-categorias" className={painel === 'categorias' ? 'painel painel-aberto' : 'painel'}>
        <div className="painel-interno">
          <ul className="painel-corpo">
            {ofertasMenu.map((o) => (
              <li key={o.nome}>
                <a href={o.href} onClick={fechar}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {iconesOfertas[o.icone]}
                  </svg>
                  {o.nome}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  )
}
