import { useState, type FormEvent } from 'react'
import { conteudoOriginal, guardarConteudo, lerConteudo, type ConteudoSite } from '../../conteudoSite'

export default function EditorPaginaInicial() {
  const [conteudo, setConteudo] = useState(lerConteudo)
  const [estado, setEstado] = useState('')

  function alterar(novo: Partial<ConteudoSite>) {
    setConteudo({ ...conteudo, ...novo })
    setEstado('Há alterações por guardar.')
  }

  const mudarItem = <T,>(lista: T[], indice: number, novo: Partial<T>) =>
    lista.map((item, i) => (i === indice ? { ...item, ...novo } : item))

  function guardar(e: FormEvent) {
    e.preventDefault()
    setEstado(guardarConteudo(conteudo) ? 'Guardado neste navegador.' : 'O navegador não permitiu guardar.')
  }

  function repor() {
    if (!window.confirm('Repor o conteúdo original da página inicial?')) return
    guardarConteudo(null)
    setConteudo(conteudoOriginal)
    setEstado('Conteúdo original reposto.')
  }

  return (
    <form className="dash-editor" onSubmit={guardar}>
      <p className="dash-nota">Nesta versão as alterações só aparecem neste navegador, não para os outros visitantes.</p>

      <fieldset className="dash-bloco">
        <legend>Destaque (topo da página)</legend>
        <label className="formulario-campo">
          <span>Título</span>
          <input value={conteudo.titulo} maxLength={100} required onChange={(e) => alterar({ titulo: e.target.value })} />
        </label>
        <label className="formulario-campo">
          <span>Descrição</span>
          <textarea rows={2} value={conteudo.descricao} maxLength={200} required onChange={(e) => alterar({ descricao: e.target.value })} />
        </label>
      </fieldset>

      <fieldset className="dash-bloco">
        <legend>O que oferecemos</legend>
        {conteudo.oferecemos.map((o, i) => (
          <div key={o.icone} className="dash-item">
            <label className="formulario-campo">
              <span>Título do cartão {i + 1}</span>
              <input value={o.titulo} maxLength={40} required onChange={(e) => alterar({ oferecemos: mudarItem(conteudo.oferecemos, i, { titulo: e.target.value }) })} />
            </label>
            <label className="formulario-campo">
              <span>Texto do cartão {i + 1}</span>
              <textarea rows={2} value={o.descricao} maxLength={200} required onChange={(e) => alterar({ oferecemos: mudarItem(conteudo.oferecemos, i, { descricao: e.target.value }) })} />
            </label>
          </div>
        ))}
      </fieldset>

      <fieldset className="dash-bloco">
        <legend>Perguntas frequentes</legend>
        {conteudo.perguntas.map((p, i) => (
          <div key={i} className="dash-item">
            <label className="formulario-campo">
              <span>Pergunta {i + 1}</span>
              <input value={p.pergunta} required onChange={(e) => alterar({ perguntas: mudarItem(conteudo.perguntas, i, { pergunta: e.target.value }) })} />
            </label>
            <label className="formulario-campo">
              <span>Resposta {i + 1}</span>
              <textarea rows={2} value={p.resposta} required onChange={(e) => alterar({ perguntas: mudarItem(conteudo.perguntas, i, { resposta: e.target.value }) })} />
            </label>
            <button type="button" className="dash-ligacao perigo" onClick={() => alterar({ perguntas: conteudo.perguntas.filter((_, n) => n !== i) })}>
              Remover pergunta {i + 1}
            </button>
          </div>
        ))}
        <button type="button" className="botao botao-contorno" onClick={() => alterar({ perguntas: [...conteudo.perguntas, { pergunta: '', resposta: '' }] })}>
          + Adicionar pergunta
        </button>
      </fieldset>

      <div className="dash-barra">
        <button type="button" className="botao botao-contorno" onClick={repor}>Repor original</button>
        <span className="dash-acoes">
          <a className="botao botao-contorno" href="/" target="_blank" rel="noopener noreferrer">Ver página</a>
          <button type="submit" className="botao">Guardar alterações</button>
        </span>
      </div>
      <p role="status">{estado}</p>
    </form>
  )
}
