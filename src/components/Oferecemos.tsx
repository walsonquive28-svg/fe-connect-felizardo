import type { ReactNode } from 'react'
import { lerConteudo } from '../conteudoSite'

// Ícones desta secção (traço, mesmo estilo dos restantes ícones do projeto)
export const icones: Record<string, ReactNode> = {
  cursos: (
    <>
      <path d="M12 6.5C10.5 5 8 4.5 4 4.5v13c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-13c-4 0-6.5.5-8 2Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  formacao: (
    <>
      <path d="M2 9l10-5 10 5-10 5Z" />
      <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
      <path d="M22 9v6" />
    </>
  ),
  eventos: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M8 14h2M14 14h2M8 17.5h2" />
    </>
  ),
}

export default function Oferecemos() {
  return (
    <section id="oferecemos" className="seccao">
      <div className="seccao-topo">
        <p className="etiqueta">Oferecemos</p>
        <h2>O que oferecemos</h2>
      </div>
      <ul className="cartoes">
        {lerConteudo().oferecemos.map((o) => (
          <li key={o.titulo} className="cartao cartao-centrado">
            <span className="oferta-icone">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icones[o.icone]}
              </svg>
            </span>
            <h3>{o.titulo}</h3>
            <p>{o.descricao}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
