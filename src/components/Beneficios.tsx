import type { ReactNode } from 'react'
import { beneficios } from '../data'

// Ícones desta secção (traço, mesmo estilo dos restantes ícones do projeto)
const icones: Record<string, ReactNode> = {
  ritmo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  fe: (
    <path d="M12 21s-7.5-4.6-9.2-9.3C1.7 8.5 3.4 5 6.8 5c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.4 0 5.1 3.5 4 6.7C19.5 16.4 12 21 12 21Z" />
  ),
  dispositivos: (
    <>
      <rect x="2" y="5" width="14" height="10" rx="1.5" />
      <path d="M6 19h6M9 15v4" />
      <rect x="17.5" y="9" width="4.5" height="10" rx="1.2" />
    </>
  ),
  publicar: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </>
  ),
}

export default function Beneficios() {
  return (
    <section id="beneficios" className="seccao beneficios">
      <div className="seccao-topo">
        <p className="etiqueta">Benefícios</p>
        <h2>Por que escolher a Fé Connect</h2>
      </div>
      <ul className="beneficios-lista">
        {beneficios.map((b) => (
          <li key={b.titulo} className="cartao cartao-centrado beneficio">
            <span className="oferta-icone">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icones[b.icone]}
              </svg>
            </span>
            <h3>{b.titulo}</h3>
            <p>{b.descricao}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
