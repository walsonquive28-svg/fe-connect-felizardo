import { useState } from 'react'
import type { Conta } from '../../dadosPainel'
import { normalizar } from '../../formatos'
import Tabela from './Tabela'

const nomesEstado = { ativo: 'Ativo', pendente: 'Pendente', suspenso: 'Suspenso' }

type Props = { titulo: string; contas: Conta[]; aoAlterar: (contas: Conta[]) => void }

export default function Contas({ titulo, contas, aoAlterar }: Props) {
  const [pesquisa, setPesquisa] = useState('')
  const filtradas = contas.filter((c) => normalizar(`${c.nome} ${c.email}`).includes(normalizar(pesquisa)))
  const mudar = (id: string, estado: Conta['estado']) => aoAlterar(contas.map((c) => (c.id === id ? { ...c, estado } : c)))

  return (
    <>
      <input type="search" className="dash-pesquisa" placeholder="Pesquisar por nome ou e-mail" aria-label={`Pesquisar ${titulo.toLowerCase()}`} value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} />
      <div className="dash-bloco">
        {filtradas.length ? (
          <Tabela
            legenda={titulo}
            colunas={['Nome', 'E-mail', 'Estado', 'Ações']}
            linhas={filtradas.map((c) => ({
              chave: c.id,
              celulas: [
                <strong>{c.nome}</strong>,
                c.email,
                <span className={`dash-estado ${c.estado}`}>{nomesEstado[c.estado]}</span>,
                c.estado === 'ativo' ? (
                  <button type="button" className="dash-ligacao perigo" aria-label={`Suspender ${c.nome}`} onClick={() => window.confirm(`Suspender ${c.nome}?`) && mudar(c.id, 'suspenso')}>Suspender</button>
                ) : (
                  <button type="button" className="dash-ligacao" aria-label={`${c.estado === 'pendente' ? 'Aprovar' : 'Reativar'} ${c.nome}`} onClick={() => mudar(c.id, 'ativo')}>
                    {c.estado === 'pendente' ? 'Aprovar' : 'Reativar'}
                  </button>
                ),
              ],
            }))}
          />
        ) : (
          <p role="status">Nenhum resultado.</p>
        )}
      </div>
    </>
  )
}
