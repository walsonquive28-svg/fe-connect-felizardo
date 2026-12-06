import { useEffect, useState } from 'react'
import { cursosExemplo } from '../data'
import { formatarPreco, normalizar } from '../formatos'
import {
  AutenticacaoNecessariaError,
  inscreverEmProdutoGratuito,
  listarProdutosPublicados,
  type Produto,
} from '../lib/catalogo'
import { supabaseConfigurado } from '../lib/supabase'
import Botao from './Botao'
import Navegacao from './Navegacao'
import Rodape from './Rodape'

const conectado = supabaseConfigurado()

const produtosExemplo: Produto[] = cursosExemplo.map((curso, indice) => ({
  id: `demo-${indice}`,
  producerId: 'demo',
  categoryId: null,
  categoryName: curso.categoria,
  kind: 'curso',
  title: curso.titulo,
  description: curso.descricao,
  priceMzn: curso.precoMzn,
  status: 'published',
  submittedAt: null,
  rejectionReason: null,
  createdAt: '',
  updatedAt: '',
}))

export default function PaginaMarketplace() {
  const [pesquisa, setPesquisa] = useState('')
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas')
  const [produtos, setProdutos] = useState<Produto[]>(conectado ? [] : produtosExemplo)
  const [carregando, setCarregando] = useState(conectado)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [inscrevendo, setInscrevendo] = useState<string | null>(null)

  useEffect(() => {
    if (!conectado) return
    let ativo = true
    listarProdutosPublicados()
      .then((itens) => {
        if (ativo) setProdutos(itens)
      })
      .catch((error: unknown) => {
        if (ativo) setErro(error instanceof Error ? error.message : 'Não foi possível carregar os produtos.')
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  async function inscrever(produto: Produto) {
    setInscrevendo(produto.id)
    setMensagem('')
    setErro('')
    try {
      await inscreverEmProdutoGratuito(produto.id)
      setMensagem(`Inscrição confirmada: ${produto.title}.`)
    } catch (error) {
      if (error instanceof AutenticacaoNecessariaError) {
        setMensagem('Entre na sua conta para se inscrever.')
      } else {
        setErro(error instanceof Error ? error.message : 'Não foi possível concluir a inscrição.')
      }
    } finally {
      setInscrevendo(null)
    }
  }

  const termo = normalizar(pesquisa)
  const categorias = ['Todas', ...new Set(produtos.map((produto) => produto.categoryName).filter((nome): nome is string => Boolean(nome)))]
  const filtrados = produtos.filter((produto) =>
    (categoriaAtiva === 'Todas' || produto.categoryName === categoriaAtiva)
      && normalizar(`${produto.title} ${produto.categoryName ?? ''} ${produto.description}`).includes(termo),
  )

  return (
    <div id="inicio">
      <Navegacao
        pesquisa={pesquisa}
        aoPesquisar={setPesquisa}
        alvoPesquisa="cursos"
        textoPesquisa="Pesquisar cursos e formações"
      />

      <main>
        <section className="marketplace-capa">
          <p className="etiqueta">Marketplace Fé Connect</p>
          <h1>Aprenda algo novo e desenvolva seus talentos</h1>
          <p>Explore cursos de diferentes áreas e encontre o próximo passo para você.</p>
          <Botao href="/cadastro">Quero ensinar</Botao>
        </section>

        <section id="cursos" className="seccao marketplace-lista">
          <div className="seccao-topo">
            <p className="etiqueta">Cursos e formações</p>
            <h2>Escolha o que quer aprender</h2>
          </div>
          {!conectado && <p className="marketplace-aviso">Cursos e preços fictícios para demonstração. Nenhuma compra está sendo realizada.</p>}
          {conectado && <p className="marketplace-aviso">Valores apresentados em MZN. Pagamentos de produtos pagos ainda não estão disponíveis.</p>}
          <div className="marketplace-filtros" role="group" aria-label="Filtrar cursos e formações por categoria">
            {categorias.map((categoria) => (
              <button
                type="button"
                key={categoria}
                className={categoriaAtiva === categoria ? 'marketplace-filtro ativo' : 'marketplace-filtro'}
                aria-pressed={categoriaAtiva === categoria}
                onClick={() => setCategoriaAtiva(categoria)}
              >
                {categoria}
              </button>
            ))}
          </div>

          {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
          {mensagem && (
            <p className="formulario-estado sucesso" role="status">
              {mensagem}
              {mensagem.startsWith('Entre') && <> <a href="/entrar">Entrar</a></>}
            </p>
          )}

          {carregando ? (
            <p className="marketplace-sem-resultados" role="status">A carregar cursos e formações…</p>
          ) : filtrados.length > 0 ? (
            <ul className="cartoes marketplace-cartoes">
              {filtrados.map((produto) => (
                <li className="cartao cartao-curso" key={produto.id}>
                  <p className="curso-categoria">{produto.categoryName ?? (produto.kind === 'curso' ? 'Curso' : 'Formação')}</p>
                  <h3>{produto.title}</h3>
                  <p className="curso-descricao">{produto.description}</p>
                  <p className="curso-duracao">{produto.kind === 'curso' ? 'Curso' : 'Formação'}</p>
                  <p className="curso-preco">{produto.priceMzn === 0 ? 'Gratuito' : formatarPreco(produto.priceMzn)}</p>
                  {!conectado ? (
                    <a className="botao curso-acao" href="/cadastro">Tenho interesse</a>
                  ) : produto.priceMzn === 0 ? (
                    <button
                      type="button"
                      className="botao curso-acao"
                      disabled={inscrevendo === produto.id}
                      onClick={() => void inscrever(produto)}
                    >
                      {inscrevendo === produto.id ? 'A inscrever…' : 'Inscrever-me'}
                    </button>
                  ) : (
                    <button type="button" className="botao curso-acao" disabled>
                      Pagamento em breve
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="marketplace-sem-resultados" role="status">
              {produtos.length ? 'Nenhum produto encontrado com esses filtros.' : 'Ainda não há cursos ou formações publicados.'}
            </p>
          )}
        </section>
      </main>

      <Rodape />
    </div>
  )
}
