import { useEffect, useState, type ReactNode } from 'react'
import type { Perfil, Utilizador } from '../../dadosPainel'
import { mensagemErroAuth, obterSupabase } from '../../lib/supabase'
import Logotipo from '../Logotipo'
import Icone, { type NomeIcone } from './Icone'

export type Seccao = { id: string; nome: string; icone: NomeIcone; href?: string }

export type PropsPainel = {
  utilizador: Utilizador
  demonstracao: boolean
  aoMudar: (u: Utilizador) => void
}

export const caminhos: Record<Perfil, string> = {
  comprador: '/painel/aluno',
  produtor: '/painel/produtor',
  admin: '/painel/admin',
}

const nomes: Record<Perfil, string> = { comprador: 'Aluno', produtor: 'Produtor', admin: 'Administrador' }

const lerSeccao = () => window.location.hash.slice(1)

type Props = Pick<PropsPainel, 'utilizador' | 'demonstracao'> & {
  menu: Seccao[]
  children: (seccao: string) => ReactNode
}

// Estrutura comum aos três painéis: menu lateral, cabeçalho e avisos.
export default function Moldura({ utilizador, demonstracao, menu, children }: Props) {
  const [seccao, setSeccao] = useState(lerSeccao)
  const atual = menu.find((s) => s.id === seccao) ?? menu[0]

  useEffect(() => {
    const mudar = () => setSeccao(lerSeccao())
    window.addEventListener('hashchange', mudar)
    return () => window.removeEventListener('hashchange', mudar)
  }, [])

  async function sair() {
    try {
      if (!demonstracao) {
        const { error } = await obterSupabase().auth.signOut()
        if (error) throw error
      }
      window.location.assign('/')
    } catch (error) {
      window.alert(mensagemErroAuth(error, 'terminar a sessão'))
    }
  }

  return (
    <div className="dash">
      <aside className="dash-lateral">
        <a href="/" className="dash-marca" aria-label="Fé Connect, página inicial">
          <Logotipo />
        </a>
        <nav aria-label="Menu do painel">
          <ul>
            {menu.map((s) => (
              <li key={s.id}>
                <a href={s.href ?? `#${s.id}`} aria-current={s.id === atual.id ? 'page' : undefined}>
                  <Icone nome={s.icone} />
                  {s.nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="dash-sair" onClick={sair}>
          <Icone nome="sair" />
          Sair
        </button>
      </aside>

      <main className="dash-principal">
        <header className="dash-topo">
          <div>
            <p className="etiqueta">Painel do {nomes[utilizador.perfil].toLowerCase()}</p>
            <h1>{atual.nome}</h1>
          </div>
          <div className="dash-utilizador">
            <span className="dash-avatar" aria-hidden="true">{utilizador.nome.charAt(0).toUpperCase()}</span>
            <span>
              <strong>{utilizador.nome}</strong>
              <small>{utilizador.email}</small>
            </span>
          </div>
        </header>

        {demonstracao && (
          <nav className="dash-demo" aria-label="Painéis de demonstração">
            <span>Modo de demonstração. Ver painel:</span>
            <span className="dash-acoes">
              {(Object.keys(caminhos) as Perfil[]).map((p) => (
                <a key={p} className="dash-ligacao" href={caminhos[p]} aria-current={p === utilizador.perfil ? 'page' : undefined}>
                  {nomes[p]}
                </a>
              ))}
            </span>
          </nav>
        )}
        {demonstracao && atual.id !== 'definicoes' && atual.id !== 'pagina-inicial' && (
          <p className="dash-nota">Os dados são fictícios. Alterações não afetam o banco de dados.</p>
        )}

        {children(atual.id)}
      </main>
    </div>
  )
}
