import { useCallback, useEffect, useState } from 'react'
import { categorias, categoriasMenu } from '../../data'
import { cursosProdutorExemplo, inscricoesExemplo, type CursoProdutor } from '../../dadosPainel'
import { formatarData, formatarPreco } from '../../formatos'
import {
  apagarProduto,
  contarInscritosPorProduto,
  guardarProduto,
  listarMembrosDoProdutor,
  listarCategorias,
  listarProdutosDoProdutor,
  type CategoriaProduto,
  type EntradaProduto,
  type EstadoProduto,
  type MembroProdutor,
  type Produto,
} from '../../lib/catalogo'
import { normalizar } from '../../formatos'
import CursosProdutor from './CursosProdutor'
import Definicoes from './Definicoes'
import Indicadores from './Indicadores'
import Moldura, { type PropsPainel, type Seccao } from './Moldura'
import Tabela from './Tabela'

const menu: Seccao[] = [
  { id: 'visao-geral', nome: 'Visão geral', icone: 'inicio' },
  { id: 'cursos', nome: 'Meus cursos', icone: 'cursos' },
  { id: 'marketplace', nome: 'Marketplace', icone: 'marketplace', href: '/marketplace' },
  { id: 'carteira', nome: 'Carteira', icone: 'pagamentos' },
  { id: 'membros', nome: 'Área de membros', icone: 'alunos' },
  { id: 'definicoes', nome: 'Definições', icone: 'definicoes' },
]

const chaveCursos = (id: string) => `fe-connect-cursos-${id}`

function lerCursos(id: string): CursoProdutor[] {
  try {
    const guardados = window.localStorage.getItem(chaveCursos(id))
    return guardados ? JSON.parse(guardados) : cursosProdutorExemplo
  } catch {
    return cursosProdutorExemplo
  }
}

function produtoDemo(curso: CursoProdutor, produtorId: string): Produto {
  return {
    id: curso.id,
    producerId: produtorId,
    categoryId: curso.categoriaId ?? (curso.categoria ? normalizar(curso.categoria).replace(/\s+/g, '-') : null),
    categoryName: curso.categoria,
    kind: curso.tipo ?? 'curso',
    title: curso.titulo,
    description: curso.descricao ?? '',
    priceMzn: curso.precoMzn,
    status: curso.estadoRevisao ?? (curso.estado === 'publicado' ? 'published' : 'draft'),
    submittedAt: null,
    rejectionReason: null,
    createdAt: '',
    updatedAt: '',
  }
}

function categoriasDemo(): CategoriaProduto[] {
  const nomes = [...new Set([
    ...categorias.map((categoria) => categoria.titulo),
    ...categoriasMenu.map((categoria) => categoria.nome),
    ...cursosProdutorExemplo.map((curso) => curso.categoria),
  ])]
  return nomes.map((name) => ({
    id: normalizar(name).replace(/\s+/g, '-'),
    name,
    slug: normalizar(name).replace(/\s+/g, '-'),
  }))
}

function Inscricoes({ produtos, contagens, limite, demonstracao }: {
  produtos: Produto[]
  contagens: Map<string, number>
  limite?: number
  demonstracao: boolean
}) {
  if (!demonstracao) {
    const linhas = (limite === undefined ? produtos : produtos.slice(0, limite)).map((produto) => ({
      chave: produto.id,
      celulas: [produto.title, String(contagens.get(produto.id) ?? 0)],
    }))
    return (
      <div className="dash-bloco">
        {linhas.length ? (
          <Tabela
            legenda="Inscrições por produto"
            colunas={['Produto', 'Alunos inscritos']}
            linhas={linhas}
          />
        ) : (
          <p role="status">Ainda não há inscrições nos seus produtos.</p>
        )}
      </div>
    )
  }

  return (
    <div className="dash-bloco">
      <Tabela
        legenda={limite ? 'Inscrições recentes' : 'Todas as inscrições'}
        colunas={['Aluno', 'Curso', 'Data', 'Valor']}
        linhas={(limite === undefined ? inscricoesExemplo : inscricoesExemplo.slice(0, limite)).map((i) => ({
          chave: `${i.aluno}-${i.curso}`,
          celulas: [i.aluno, i.curso, formatarData(i.data), formatarPreco(i.valorMzn)],
        }))}
      />
    </div>
  )
}

export default function PainelProdutor({ utilizador, demonstracao, aoMudar }: PropsPainel) {
  const [produtos, setProdutos] = useState<Produto[]>(() =>
    demonstracao ? lerCursos(utilizador.id).map((curso) => produtoDemo(curso, utilizador.id)) : [],
  )
  const [categoriasProduto, setCategoriasProduto] = useState<CategoriaProduto[]>(() =>
    demonstracao ? categoriasDemo() : [],
  )
  const [contagens, setContagens] = useState<Map<string, number>>(() =>
    demonstracao
      ? new Map(lerCursos(utilizador.id).map((curso) => [curso.id, curso.alunos] as const))
      : new Map(),
  )
  const [carregando, setCarregando] = useState(!demonstracao)
  const [erro, setErro] = useState('')
  const [membros, setMembros] = useState<MembroProdutor[]>([])
  const [carregandoMembros, setCarregandoMembros] = useState(!demonstracao)
  const [erroMembros, setErroMembros] = useState('')

  const carregar = useCallback(async () => {
    if (demonstracao) {
      setCarregando(false)
      return
    }

    setCarregando(true)
    setErro('')
    try {
      const [novosProdutos, novasCategorias] = await Promise.all([
        listarProdutosDoProdutor(),
        listarCategorias(),
      ])
      const novasContagens = await contarInscritosPorProduto(novosProdutos.map((produto) => produto.id))
      setProdutos(novosProdutos)
      setCategoriasProduto(novasCategorias)
      setContagens(novasContagens)
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível carregar os produtos.')
    } finally {
      setCarregando(false)
    }
  }, [demonstracao])

  useEffect(() => {
    void carregar()
  }, [carregar])

  useEffect(() => {
    if (demonstracao) return
    let ativo = true
    listarMembrosDoProdutor()
      .then((itens) => {
        if (ativo) setMembros(itens)
      })
      .catch((error: unknown) => {
        if (ativo) setErroMembros(error instanceof Error ? error.message : 'Não foi possível carregar os membros.')
      })
      .finally(() => {
        if (ativo) setCarregandoMembros(false)
      })
    return () => {
      ativo = false
    }
  }, [demonstracao])

  async function guardar(entrada: EntradaProduto, estado: Extract<EstadoProduto, 'draft' | 'pending_review'>, id?: string) {
    if (!demonstracao) {
      await guardarProduto(entrada, estado, id)
      await carregar()
      return
    }

    const anterior = id ? produtos.find((produto) => produto.id === id) : undefined
    const categoria = categoriasProduto.find((item) => item.id === entrada.categoryId)
    const novoProduto: Produto = {
      id: id ?? crypto.randomUUID(),
      producerId: utilizador.id,
      categoryId: entrada.categoryId,
      categoryName: categoria?.name ?? null,
      kind: entrada.kind,
      title: entrada.title,
      description: entrada.description,
      priceMzn: entrada.priceMzn,
      status: estado,
      submittedAt: estado === 'pending_review' ? new Date().toISOString() : anterior?.submittedAt ?? null,
      rejectionReason: null,
      createdAt: anterior?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const novos = anterior
      ? produtos.map((produto) => produto.id === id ? novoProduto : produto)
      : [novoProduto, ...produtos]
    guardarDemo(novos)
    setProdutos(novos)
  }

  async function apagar(id: string) {
    if (!demonstracao) {
      await apagarProduto(id)
    }
    const novos = produtos.filter((produto) => produto.id !== id)
    if (demonstracao) guardarDemo(novos)
    setProdutos(novos)
    setContagens((atuais) => {
      const atualizadas = new Map(atuais)
      atualizadas.delete(id)
      return atualizadas
    })
  }

  function guardarDemo(novos: Produto[]) {
    try {
      window.localStorage.setItem(chaveCursos(utilizador.id), JSON.stringify(novos.map((produto) => ({
        id: produto.id,
        titulo: produto.title,
        categoria: produto.categoryName ?? '',
        categoriaId: produto.categoryId,
        precoMzn: produto.priceMzn,
        alunos: contagens.get(produto.id) ?? 0,
        estado: produto.status === 'published' ? 'publicado' : 'rascunho',
        estadoRevisao: produto.status,
        tipo: produto.kind,
        descricao: produto.description,
      }))))
    } catch {
      throw new Error('O navegador não permitiu guardar as alterações de demonstração.')
    }
  }

  const produtosPublicados = produtos.filter((produto) => produto.status === 'published')
  const totalInscritos = [...contagens.values()].reduce((total, quantidade) => total + quantidade, 0)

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
        if (seccao === 'cursos') {
          return (
            <CursosProdutor
              produtos={produtos}
              categorias={categoriasProduto}
              carregando={carregando}
              erro={erro}
              aoGuardar={guardar}
              aoApagar={apagar}
            />
          )
        }
        if (seccao === 'carteira') {
          return (
            <section className="dash-bloco">
              <h2>Carteira</h2>
              <p>Saldo e extrato estarão disponíveis depois da integração e validação de um provedor de pagamentos. Ainda não há transações financeiras reais para apresentar.</p>
            </section>
          )
        }
        if (seccao === 'membros') {
          return (
            <section className="dash-bloco">
              <h2>Membros inscritos nos seus produtos</h2>
              <p className="dash-nota">Esta área lista inscrições ativas dos seus produtos.</p>
              {carregandoMembros ? (
                <p role="status">A carregar membros…</p>
              ) : erroMembros ? (
                <p className="formulario-estado erro" role="alert">{erroMembros}</p>
              ) : demonstracao ? (
                <Tabela
                  legenda="Membros de demonstração"
                  colunas={['Aluno', 'Produto', 'Data de inscrição']}
                  linhas={inscricoesExemplo.map((item, index) => ({
                    chave: `${item.aluno}-${item.curso}-${index}`,
                    celulas: [item.aluno, item.curso, formatarData(item.data)],
                  }))}
                />
              ) : membros.length ? (
                <Tabela
                  legenda="Membros inscritos"
                  colunas={['Aluno', 'Produto', 'Data de inscrição']}
                  linhas={membros.map((membro) => ({
                    chave: `${membro.studentId}-${membro.productId}`,
                    celulas: [membro.studentName, membro.productTitle, formatarData(membro.enrolledAt.slice(0, 10))],
                  }))}
                />
              ) : null}
            </section>
          )
        }
        return (
          <>
            {carregando && <p role="status">A carregar os dados do painel…</p>}
            {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
            <Indicadores
              itens={[
                { rotulo: 'Produtos publicados', valor: String(produtosPublicados.length) },
                { rotulo: 'Em revisão', valor: String(produtos.filter((produto) => produto.status === 'pending_review').length) },
                { rotulo: 'Rascunhos', valor: String(produtos.filter((produto) => produto.status === 'draft' || produto.status === 'rejected').length) },
                { rotulo: 'Alunos inscritos', valor: String(totalInscritos) },
              ]}
            />
            {!demonstracao && <p className="dash-nota">Pagamentos e receita ainda não estão integrados.</p>}
            <Inscricoes produtos={produtosPublicados} contagens={contagens} limite={3} demonstracao={demonstracao} />
          </>
        )
      }}
    </Moldura>
  )
}
