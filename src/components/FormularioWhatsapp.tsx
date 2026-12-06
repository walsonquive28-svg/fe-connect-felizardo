import { useState, type FormEvent } from 'react'
import { assuntos, contacto } from '../data'

export default function FormularioWhatsapp() {
  const [nome, setNome] = useState('')
  const [assunto, setAssunto] = useState(assuntos[0])
  const [mensagem, setMensagem] = useState('')
  const [enviado, setEnviado] = useState(false)

  function enviar(e: FormEvent) {
    e.preventDefault()
    const texto = `Olá! Sou ${nome.trim()}.\nAssunto: ${assunto}\n\n${mensagem.trim()}`
    window.open(`https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
    setEnviado(true)
  }

  return (
    <section id="contactos" className="seccao contacto-whatsapp">
      <div className="whatsapp-texto">
        <p className="etiqueta">Fale connosco</p>
        <h2>Converse connosco pelo WhatsApp</h2>
        <p>
          Tem uma dúvida sobre um curso ou quer partilhar o seu talento? Preencha o formulário e continue a conversa
          directamente no WhatsApp.
        </p>
      </div>

      <form className="formulario" onSubmit={enviar}>
        <label className="formulario-campo">
          <span>O seu nome</span>
          <input type="text" required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Maria Silva" autoComplete="name" />
        </label>

        <label className="formulario-campo">
          <span>Assunto</span>
          <select value={assunto} onChange={(e) => setAssunto(e.target.value)}>
            {assuntos.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>

        <label className="formulario-campo">
          <span>Mensagem</span>
          <textarea required rows={4} value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Escreva a sua mensagem" />
        </label>

        <button type="submit" className="botao formulario-botao">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
            <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .75a3.5 3.5 0 0 1-1.75-1.75l.75-1-1-2z" />
          </svg>
          Enviar pelo WhatsApp
        </button>

        {enviado && (
          <p className="formulario-estado" role="status">
            A abrir o WhatsApp… Se não abrir, verifique se o navegador bloqueou a janela.
          </p>
        )}
      </form>
    </section>
  )
}
