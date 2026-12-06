import { useRef, useState, type FormEvent } from 'react'
import { formatarPreco } from '../../formatos'
import type { Produto } from '../../lib/catalogo'

type Props = {
  produtos: Produto[]
  carregando: boolean
  erro: string
  demonstracao: boolean
  aoAvaliar: (id: string, aprovado: boolean, motivo?: string) => Promise<void>
}

export default function RevisaoProdutos({ produtos, carregando, erro, demonstracao, aoAvaliar }: Props) {
  const [selecionado, setSelecionado] = useState<Produto | null>(null)
  const [motivo, setMotivo] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erroAcao, setErroAcao] = useState('')
  const dialogo = useRef<HTMLDialogElement>(null)
  const pendentes = produtos.filter((produto) => produto.status === 'pending_review')

  async function aprovar(produto: Produto) {
    setSalvando(true)
    setErroAcao('')
    try {
      await aoAvaliar(produto.id, true)
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : 'Não foi possível aprovar o produto.')
    } finally {
      setSalvando(false)
    }
  }

  function abrirRejeicao(produto: Produto) {
    setSelecionado(produto)
    setMotivo('')
    setErroAcao('')
    dialogo.current?.showModal()
  }

  function fecharRejeicao() {
    dialogo.current?.close()
    setSelecionado(null)
    setMotivo('')
  }

  async function rejeitar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selecionado || !motivo.trim()) {
      setErroAcao('Informe o motivo da rejeição para orientar o produtor.')
      return
    }

    setSalvando(true)
    setErroAcao('')
    try {
      await aoAvaliar(selecionado.id, false, motivo)
      fecharRejeicao()
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : 'Não foi possível rejeitar o produto.')
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) return <p role="status">A carregar produtos pendentes…</p>

  return (
    <>
      {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
      {erroAcao && <p className="formulario-estado erro" role="alert">{erroAcao}</p>}

      {pendentes.length ? (
        <div className="dash-colunas">
          {pendentes.map((produto) => (
            <article className="dash-bloco" key={produto.id}>
              <p className="etiqueta">{produto.kind === 'curso' ? 'Curso' : 'Formação'}</p>
              <h2>{produto.title}</h2>
              <p><strong>Produtor:</strong> {produto.producerName || 'Nome não disponível'}</p>
              <p><strong>Categoria:</strong> {produto.categoryName || 'Sem categoria'}</p>
              <p><strong>Preço:</strong> {formatarPreco(produto.priceMzn)}</p>
              <p>{produto.description || 'Sem descrição.'}</p>
              {produto.submittedAt && (
                <p className="dash-nota">
                  Enviado para revisão: {new Intl.DateTimeFormat('pt-MZ', { dateStyle: 'medium' }).format(new Date(produto.submittedAt))}
                </p>
              )}
              {demonstracao ? (
                <p className="dash-nota">Modo de demonstração: decisões não são guardadas.</p>
              ) : (
                <div className="dash-dialogo-botoes">
                  <button type="button" className="botao botao-contorno" onClick={() => abrirRejeicao(produto)} disabled={salvando}>
                    Rejeitar
                  </button>
                  <button type="button" className="botao" onClick={() => void aprovar(produto)} disabled={salvando}>
                    {salvando ? 'A guardar…' : 'Aprovar e publicar'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="dash-bloco">
          <p role="status">Não há produtos aguardando revisão.</p>
        </div>
      )}

      <dialog ref={dialogo} className="dash-dialogo" aria-labelledby="rejeicao-titulo" onClose={() => setSelecionado(null)}>
        {selecionado && (
          <form className="conta-formulario" onSubmit={(e) => void rejeitar(e)}>
            <h2 id="rejeicao-titulo">Rejeitar produto</h2>
            <p>{selecionado.title}</p>
            <label className="formulario-campo">
              <span>Motivo da rejeição</span>
              <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={4} maxLength={1000} required />
            </label>
            {erroAcao && <p className="formulario-estado erro" role="alert">{erroAcao}</p>}
            <div className="dash-dialogo-botoes">
              <button type="button" className="botao botao-contorno" onClick={fecharRejeicao} disabled={salvando}>Cancelar</button>
              <button type="submit" className="botao" disabled={salvando}>
                {salvando ? 'A guardar…' : 'Confirmar rejeição'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  )
}
