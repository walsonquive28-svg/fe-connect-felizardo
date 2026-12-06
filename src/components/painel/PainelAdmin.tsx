import { useCallback, useEffect, useState } from 'react'
import type { Produto } from '../../lib/catalogo'
import { avaliarProduto, listarProdutosAdmin } from '../../lib/catalogo'
import Definicoes from './Definicoes'
import EditorPaginaInicial from './EditorPaginaInicial'
import GestaoVideos from './GestaoVideos'
import Indicadores from './Indicadores'
import Moldura, { type PropsPainel, type Seccao } from './Moldura'
import RevisaoProdutos from './RevisaoProdutos'

const menu: Seccao[] = [
  { id: 'visao-geral', nome: 'Visão geral', icone: 'inicio' },
  { id: 'revisao-produtos', nome: 'Revisão de produtos', icone: 'cursos' },
  { id: 'videos', nome: 'Gestão de vídeos', icone: 'video' },
  { id: 'pagina-inicial', nome: 'Página inicial', icone: 'pagina' },
  { id: 'definicoes', nome: 'Definições', icone: 'definicoes' },
]

const produtoDemonstracao: Produto = {
  id: 'demo-pending-product',
  producerId: 'demo-producer',
  producerName: 'Produtor de demonstração',
  categoryId: null,
  categoryName: 'Estudos bíblicos',
  kind: 'curso',
  title: 'Curso de exemplo aguardando revisão',
  description: 'Este produto fictício demonstra a revisão administrativa.',
  priceMzn: 500,
  status: 'pending_review',
  submittedAt: new Date().toISOString(),
  rejectionReason: null,
  createdAt: '',
  updatedAt: '',
}

export default function PainelAdmin({ utilizador, demonstracao, aoMudar }: PropsPainel) {
  const [produtos, setProdutos] = useState<Produto[]>(demonstracao ? [produtoDemonstracao] : [])
  const [carregando, setCarregando] = useState(!demonstracao)
  const [erro, setErro] = useState('')

  const carregar = useCallback(async () => {
    if (demonstracao) {
      setCarregando(false)
      return
    }

    setCarregando(true)
    setErro('')
    try {
      setProdutos(await listarProdutosAdmin())
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível carregar os produtos.')
    } finally {
      setCarregando(false)
    }
  }, [demonstracao])

  useEffect(() => {
    void carregar()
  }, [carregar])

  async function avaliar(id: string, aprovado: boolean, motivo?: string) {
    await avaliarProduto(id, aprovado, motivo)
    await carregar()
  }

  return (
    <Moldura utilizador={utilizador} demonstracao={demonstracao} menu={menu}>
      {(seccao) => {
        if (seccao === 'definicoes') {
          return <Definicoes utilizador={utilizador} demonstracao={demonstracao} aoMudarNome={(nome) => aoMudar({ ...utilizador, nome })} />
        }
        if (seccao === 'pagina-inicial') return <EditorPaginaInicial />
        if (seccao === 'videos') return <GestaoVideos demonstracao={demonstracao} />
        if (seccao === 'revisao-produtos') {
          return (
            <RevisaoProdutos
              produtos={produtos}
              carregando={carregando}
              erro={erro}
              demonstracao={demonstracao}
              aoAvaliar={avaliar}
            />
          )
        }
        return (
          <>
            {carregando && <p role="status">A carregar os dados do painel…</p>}
            {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
            <Indicadores
              itens={[
                { rotulo: 'Produtos', valor: String(produtos.length) },
                { rotulo: 'Aguardando revisão', valor: String(produtos.filter((produto) => produto.status === 'pending_review').length) },
                { rotulo: 'Publicados', valor: String(produtos.filter((produto) => produto.status === 'published').length) },
                { rotulo: 'Rejeitados', valor: String(produtos.filter((produto) => produto.status === 'rejected').length) },
              ]}
            />
          </>
        )
      }}
    </Moldura>
  )
}
