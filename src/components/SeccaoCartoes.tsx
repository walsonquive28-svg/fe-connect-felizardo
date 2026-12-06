import type { Cartao } from '../data'

type Props = {
  id: string
  etiqueta: string
  titulo: string
  cartoes: Cartao[]
  acao?: { texto: string; href: string }
}

export default function SeccaoCartoes({ id, etiqueta, titulo, cartoes, acao }: Props) {
  return (
    <section id={id} className="seccao">
      <div className="seccao-topo">
        <div>
          <p className="etiqueta">{etiqueta}</p>
          <h2>{titulo}</h2>
        </div>
        {acao && (
          <a href={acao.href} className="ver-mais">
            {acao.texto}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        )}
      </div>
      <ul className="cartoes">
        {cartoes.map((c) => (
          <li key={c.titulo} className={c.icone ? 'cartao cartao-centrado' : 'cartao'}>
            {c.icone && <img src={c.icone} alt="" className="cartao-icone" />}
            {c.etiqueta && <p className="etiqueta">{c.etiqueta}</p>}
            <h3>{c.titulo}</h3>
            <p>{c.descricao}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
