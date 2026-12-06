import { lerConteudo } from '../conteudoSite'

export default function Perguntas() {
  return (
    <section id="perguntas-frequentes" className="seccao perguntas">
      <div className="seccao-topo">
        <div>
          <p className="etiqueta">Perguntas frequentes</p>
          <h2>Tem alguma dúvida?</h2>
        </div>
      </div>

      <div className="perguntas-lista">
        {lerConteudo().perguntas.map((p) => (
          <details key={p.pergunta} name="perguntas">
            <summary>
              {p.pergunta}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </summary>
            <p>{p.resposta}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
