import { useEffect, useState } from 'react'
import { cursosAlunoExemplo, formacoesAlunoExemplo, pagamentosExemplo } from '../../dadosPainel'
import { formatarData, formatarPreco } from '../../formatos'
import { listarProdutosInscritos, type Produto } from '../../lib/catalogo'
import Botao from '../Botao'
import Definicoes from './Definicoes'
import Indicadores from './Indicadores'
import Moldura, { type PropsPainel, type Seccao } from './Moldura'
import Tabela from './Tabela'

const menu: Seccao[] = [
  { id: 'visao-geral', nome: 'Visão geral', icone: 'inicio' },
  { id: 'cursos', nome: 'Meus cursos', icone: 'cursos' },
  { id: 'formacoes', nome: 'Formação', icone: 'formacao' },
  { id: 'pagamentos', nome: 'Pagamentos', icone: 'pagamentos' },
  { id: 'definicoes', nome: 'Definições', icone: 'definicoes' },
]

function Progressos({ itens }: { itens: { titulo: string; etiqueta: string; progresso: number }[] }) {
  return (
    <ul className="dash-cursos">
      {itens.map((c) => (
        <li key={c.titulo} className="dash-bloco">
          <p className="curso-categoria">{c.etiqueta}</p>
          <h3>{c.titulo}</h3>
          <progress max="100" value={c.progresso} aria-label={`Progresso em ${c.titulo}`} />
          <p className="dash-nota">{c.progresso === 100 ? 'Concluído' : `${c.progresso}% concluído`}</p>
        </li>
      ))}
    </ul>
  )
}

const cursos = cursosAlunoExemplo.map((c) => ({ titulo: c.titulo, etiqueta: c.categoria, progresso: c.progresso }))
const formacoes = formacoesAlunoExemplo.map((f) => ({
  titulo: f.titulo,
  etiqueta: `${f.concluidos} de ${f.modulos} módulos`,
  progresso: Math.round((f.concluidos / f.modulos) * 100),
}))

export default function PainelAluno({ utilizador, demonstracao, aoMudar }: PropsPainel) {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [carregando, setCarregando] = useState(!demonstracao)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (demonstracao) return
    let ativo = true
    listarProdutosInscritos()
      .then((itens) => {
        if (ativo) setProdutos(itens)
      })
      .catch((error: unknown) => {
        if (ativo) setErro(error instanceof Error ? error.message : 'Não foi possível carregar as inscrições.')
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [demonstracao])

  return (
    <Moldura utilizador={utilizador} demonstracao={demonstracao} menu={menu}>
      {(seccao) => {
        if (seccao === 'definicoes') {
          return (
            <Definicoes
              utilizador={utilizador}
              demonstracao={demonstracao}
              aoMudarNome={(nome) => aoMudar({ ...utilizador, nome })}
              aoMudarPerfil={(perfil) => aoMudar({ ...utilizador, perfil })}
            />
          )
        }
        if (seccao === 'cursos' || seccao === 'formacoes') {
          if (!demonstracao) {
            const tipo = seccao === 'cursos' ? 'curso' : 'formacao'
            const itens = produtos.filter((produto) => produto.kind === tipo)
            return (
              <>
                {carregando && <p role="status">A carregar as suas inscrições…</p>}
                {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
                {itens.length ? (
                  <ul className="dash-cursos">
                    {itens.map((produto) => (
                      <li key={produto.id} className="dash-bloco">
                        <p className="curso-categoria">{produto.categoryName ?? (tipo === 'curso' ? 'Curso' : 'Formação')}</p>
                        <h3>{produto.title}</h3>
                        <p>{produto.description}</p>
                        <p className="dash-nota">Inscrição ativa · {produto.priceMzn === 0 ? 'Gratuito' : formatarPreco(produto.priceMzn)}</p>
                      </li>
                    ))}
                  </ul>
                ) : !carregando && !erro ? (
                  <div className="dash-bloco">
                    <p role="status">{seccao === 'cursos' ? 'Ainda não está inscrito em cursos.' : 'Ainda não está inscrito em formações.'}</p>
                    <Botao href="/marketplace">Explorar produtos</Botao>
                  </div>
                ) : null}
              </>
            )
          }
          return (
            <>
              <Progressos itens={seccao === 'cursos' ? cursos : formacoes} />
              <div><Botao href="/marketplace">Explorar mais</Botao></div>
            </>
          )
        }
        if (seccao === 'pagamentos') {
          if (!demonstracao) {
            return <div className="dash-bloco"><p>O histórico de pagamentos estará disponível quando integrarmos o provedor de pagamentos.</p></div>
          }
          return (
            <div className="dash-bloco">
              <Tabela
                legenda="Histórico de pagamentos"
                colunas={['Curso', 'Data', 'Valor']}
                linhas={pagamentosExemplo.map((p) => ({ chave: p.curso, celulas: [p.curso, formatarData(p.data), formatarPreco(p.valorMzn)] }))}
              />
            </div>
          )
        }
        if (!demonstracao) {
          return (
            <>
              {carregando && <p role="status">A carregar o painel…</p>}
              {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
              <Indicadores
                itens={[
                  { rotulo: 'Produtos inscritos', valor: String(produtos.length) },
                  { rotulo: 'Cursos', valor: String(produtos.filter((produto) => produto.kind === 'curso').length) },
                  { rotulo: 'Formações', valor: String(produtos.filter((produto) => produto.kind === 'formacao').length) },
                ]}
              />
              {!carregando && !erro && produtos.length === 0 && (
                <div className="dash-bloco">
                  <p>Ainda não tem inscrições ativas.</p>
                  <Botao href="/marketplace">Explorar produtos</Botao>
                </div>
              )}
            </>
          )
        }
        return (
          <>
            <Indicadores
              itens={[
                { rotulo: 'Cursos inscritos', valor: String(cursos.length) },
                { rotulo: 'Formações', valor: String(formacoes.length) },
                { rotulo: 'Concluídos', valor: String([...cursos, ...formacoes].filter((c) => c.progresso === 100).length) },
              ]}
            />
            <Progressos itens={[...cursos, ...formacoes].filter((c) => c.progresso < 100)} />
          </>
        )
      }}
    </Moldura>
  )
}
