import { useRef, useState, type FormEvent } from 'react'
import type { CategoriaProduto, EntradaProduto, EstadoProduto, Produto, TipoProduto } from '../../lib/catalogo'
import { formatarPreco, normalizar } from '../../formatos'
import Tabela from './Tabela'

type Props = {
  produtos: Produto[]
  categorias: CategoriaProduto[]
  carregando: boolean
  erro: string
  aoGuardar: (entrada: EntradaProduto, estado: Extract<EstadoProduto, 'draft' | 'pending_review'>, id?: string) => Promise<void>
  aoApagar: (id: string) => Promise<void>
}

const nomesEstado: Record<EstadoProduto, string> = {
  draft: 'Rascunho',
  pending_review: 'Aguardando revisão',
  published: 'Publicado',
  rejected: 'Rejeitado',
  archived: 'Arquivado',
}

const nomesTipo: Record<TipoProduto, string> = { curso: 'Curso', formacao: 'Formação' }

export default function CursosProdutor({ produtos, categorias, carregando, erro, aoGuardar, aoApagar }: Props) {
  const [pesquisa, setPesquisa] = useState('')
  const [emEdicao, setEmEdicao] = useState<Produto | null>(null)
  const [dialogoAberto, setDialogoAberto] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [erroAcao, setErroAcao] = useState('')
  const dialogo = useRef<HTMLDialogElement>(null)
  const filtrados = produtos.filter((produto) =>
    normalizar(`${produto.title} ${produto.categoryName ?? ''}`).includes(normalizar(pesquisa)),
  )

  function abrir(produto: Produto | null = null) {
    setEmEdicao(produto)
    setErroAcao('')
    setDialogoAberto(true)
    dialogo.current?.showModal()
  }

  function fechar() {
    dialogo.current?.close()
    setDialogoAberto(false)
    setEmEdicao(null)
    setErroAcao('')
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const dados = new FormData(form)
    const titulo = String(dados.get('titulo') ?? '').trim()
    const precoMzn = Number(dados.get('preco'))
    const submitter = (e.nativeEvent as SubmitEvent).submitter
    const estado = submitter instanceof HTMLButtonElement && submitter.value === 'pending_review'
      ? 'pending_review'
      : 'draft'

    if (!titulo || !Number.isFinite(precoMzn) || precoMzn < 0) {
      setErroAcao('Informe um título e um preço válido.')
      return
    }

    const kind = dados.get('tipo')
    if (kind !== 'curso' && kind !== 'formacao') {
      setErroAcao('Escolha se está a criar um curso ou uma formação.')
      return
    }

    setSalvando(true)
    setErroAcao('')
    try {
      await aoGuardar({
        kind,
        title: titulo,
        description: String(dados.get('descricao') ?? '').trim(),
        categoryId: String(dados.get('categoria') ?? '') || null,
        priceMzn: precoMzn,
      }, estado, emEdicao?.id)
      fechar()
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : 'Não foi possível guardar o produto.')
    } finally {
      setSalvando(false)
    }
  }

  async function apagar(produto: Produto) {
    if (!window.confirm(`Apagar o produto “${produto.title}”?`)) return
    setErroAcao('')
    try {
      await aoApagar(produto.id)
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : 'Não foi possível apagar o produto.')
    }
  }

  return (
    <>
      <div className="dash-barra">
        <input
          type="search"
          className="dash-pesquisa"
          placeholder="Pesquisar nos meus produtos"
          aria-label="Pesquisar nos meus produtos"
          value={pesquisa}
          onChange={(e) => setPesquisa(e.target.value)}
        />
        <button type="button" className="botao" onClick={() => abrir()}>
          + Novo produto
        </button>
      </div>

      {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
      {erroAcao && <p className="formulario-estado erro" role="alert">{erroAcao}</p>}

      <div className="dash-bloco">
        {carregando ? (
          <p role="status">A carregar os seus produtos…</p>
        ) : filtrados.length ? (
          <Tabela
            legenda="Meus produtos"
            colunas={['Produto', 'Tipo', 'Categoria', 'Preço', 'Estado', 'Ações']}
            linhas={filtrados.map((produto) => ({
              chave: produto.id,
              celulas: [
                <strong>{produto.title}</strong>,
                nomesTipo[produto.kind],
                produto.categoryName ?? 'Sem categoria',
                formatarPreco(produto.priceMzn),
                <span className={`dash-estado ${produto.status}`}>{nomesEstado[produto.status]}</span>,
                <span className="dash-acoes">
                  {(produto.status === 'draft' || produto.status === 'rejected') && (
                    <>
                      <button type="button" className="dash-ligacao" onClick={() => abrir(produto)}>Editar</button>
                      <button type="button" className="dash-ligacao perigo" onClick={() => void apagar(produto)}>Apagar</button>
                    </>
                  )}
                  {produto.status === 'pending_review' && <span>Aguarde a decisão do administrador.</span>}
                </span>,
              ],
            }))}
          />
        ) : (
          <p role="status">{produtos.length ? 'Nenhum produto corresponde à pesquisa.' : 'Ainda não tem produtos. Crie o primeiro em “Novo produto”.'}</p>
        )}
      </div>

      <dialog
        ref={dialogo}
        className="dash-dialogo"
        aria-labelledby="produto-titulo"
        onClose={() => {
          setDialogoAberto(false)
          setEmEdicao(null)
        }}
      >
        {dialogoAberto && (
          <form key={emEdicao?.id ?? 'novo'} className="conta-formulario" onSubmit={(e) => void guardar(e)}>
            <div className="dash-dialogo-cabecalho">
              <h2 id="produto-titulo">{emEdicao ? 'Editar produto' : 'Novo produto'}</h2>
              <button
                type="button"
                className="dash-dialogo-fechar"
                aria-label="Fechar formulário"
                onClick={fechar}
                disabled={salvando}
              >
                ×
              </button>
            </div>
            <label className="formulario-campo">
              <span>Tipo</span>
              <select name="tipo" defaultValue={emEdicao?.kind ?? 'curso'}>
                <option value="curso">Curso</option>
                <option value="formacao">Formação</option>
              </select>
            </label>
            <label className="formulario-campo">
              <span>Título</span>
              <input name="titulo" defaultValue={emEdicao?.title ?? ''} maxLength={160} pattern=".*\S.*" required />
            </label>
            <label className="formulario-campo">
              <span>Descrição</span>
              <textarea name="descricao" rows={4} maxLength={5000} defaultValue={emEdicao?.description ?? ''} />
            </label>
            <label className="formulario-campo">
              <span>Categoria</span>
              <select name="categoria" defaultValue={emEdicao?.categoryId ?? ''}>
                <option value="">Sem categoria</option>
                {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.name}</option>)}
              </select>
            </label>
            <label className="formulario-campo">
              <span>Preço (MZN)</span>
              <input name="preco" type="number" min="0" step="0.01" defaultValue={emEdicao?.priceMzn ?? 0} required />
            </label>
            {emEdicao?.rejectionReason && (
              <p className="formulario-estado erro">Motivo da rejeição: {emEdicao.rejectionReason}</p>
            )}
            {erroAcao && <p className="formulario-estado erro" role="alert">{erroAcao}</p>}
            <div className="dash-dialogo-botoes">
              <button type="button" className="botao botao-contorno" onClick={fechar} disabled={salvando}>Cancelar</button>
              <button type="submit" className="botao botao-contorno" name="estado" value="draft" disabled={salvando}>
                Guardar rascunho
              </button>
              <button type="submit" className="botao" name="estado" value="pending_review" disabled={salvando}>
                {salvando ? 'A guardar…' : 'Enviar para revisão'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  )
}
