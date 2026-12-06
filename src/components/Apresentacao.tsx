import { useEffect, useRef, useState } from 'react'
import banner from '../assets/banner.webp'
import biblia from '../assets/icones/biblia.png'
import culinaria from '../assets/icones/culinaria.png'
import idiomas from '../assets/icones/idiomas.png'
import { passos } from '../data'

// Telas de demonstração: usam as imagens reais do projeto (banner e ícones dos cursos)
function Ecra({ passo }: { passo: number }) {
  if (passo === 0)
    return (
      <div className="mock mock-conta">
        <p className="mock-titulo">Criar conta</p>
        <span className="campo-real"><small>Nome completo</small><span style={{ ['--atraso' as string]: '0.1s' }}>Maria Langa</span></span>
        <span className="campo-real"><small>Email</small><span style={{ ['--atraso' as string]: '0.8s' }}>maria@email.com</span></span>
        <span className="campo-real"><small>Palavra-passe</small><span style={{ ['--atraso' as string]: '1.5s' }}>••••••••</span></span>
        <span className="mock-perfis">
          <span className="mock-perfil mock-perfil-ativo">Quero aprender</span>
          <span className="mock-perfil">Quero ensinar</span>
        </span>
        <span className="mock-botao">Criar conta</span>
      </div>
    )
  if (passo === 1)
    return (
      <div className="mock mock-cursos">
        <p className="mock-titulo">Cursos disponíveis</p>
        <div className="mini-cartoes">
          {[
            { nome: 'Bíblia', aulas: '12 aulas', icone: biblia },
            { nome: 'Idiomas', aulas: '8 aulas', icone: idiomas },
            { nome: 'Culinária', aulas: '10 aulas', icone: culinaria },
          ].map((c, i) => (
            <span key={c.nome} className={i === 1 ? 'mini-cartao destacado' : 'mini-cartao'}>
              <img src={c.icone} alt="" />
              <strong>{c.nome}</strong>
              <small>{c.aulas}</small>
            </span>
          ))}
        </div>
        <span className="mock-botao">Ver curso</span>
      </div>
    )
  if (passo === 2)
    return (
      <div className="mock mock-aula">
        <div className="aula-video">
          <img src={banner} alt="" />
          <span className="aula-play">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5l11 7-11 7z" />
            </svg>
          </span>
        </div>
        <span className="barra"><i /></span>
        <p className="aula-titulo">Aula 3 · Primeiros passos <small>12:40</small></p>
      </div>
    )
  return (
    <div className="mock mock-progresso">
      <svg width="130" height="130" viewBox="0 0 130 130" aria-hidden="true">
        <circle cx="65" cy="65" r="52" fill="none" stroke="#d2e7eb" strokeWidth="12" />
        <circle className="anel" cx="65" cy="65" r="52" fill="none" stroke="#0f5f6f" strokeWidth="12" strokeLinecap="round" transform="rotate(-90 65 65)" />
      </svg>
      <p className="mock-percentagem">75%</p>
      <p className="mock-legenda">do curso concluído</p>
      <span className="progresso-curso">
        <img src={idiomas} alt="" />
        <span>Idiomas<small>6 de 8 aulas</small></span>
        <span className="progresso-continuar">Continuar</span>
      </span>
    </div>
  )
}

export default function Apresentacao() {
  const secao = useRef<HTMLElement>(null)
  const [visivel, setVisivel] = useState(false)
  const [ativo, setAtivo] = useState(0)
  const [pausado, setPausado] = useState(false)

  useEffect(() => {
    const el = secao.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisivel(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const proximo = () => setAtivo((a) => (a + 1) % passos.length)

  return (
    <section id="como-funciona" ref={secao} className={`seccao apresentacao${visivel ? ' visivel' : ''}`}>
      <div className="seccao-topo">
        <div>
          <p className="etiqueta">Como funciona</p>
          <h2>Comece em quatro passos</h2>
        </div>
      </div>

      <div
        className={`apresentacao-corpo${pausado ? ' pausado' : ''}`}
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
      >
        <ol className="passos">
          {passos.map((p, i) => (
            <li key={p.titulo} className={ativo === i ? 'passo passo-ativo' : 'passo'} style={{ ['--i' as string]: i }}>
              <button type="button" onClick={() => setAtivo(i)} aria-current={ativo === i ? 'step' : undefined}>
                <span className="passo-numero">{i + 1}</span>
                <span className="passo-texto">
                  <strong>{p.titulo}</strong>
                  <span>{p.descricao}</span>
                </span>
              </button>
              {ativo === i && visivel && <span className="passo-progresso" onAnimationEnd={proximo} />}
            </li>
          ))}
        </ol>

        <div className="ecra" aria-hidden="true">
          <div className="ecra-barra"><i /><i /><i /></div>
          <div className="ecra-corpo" key={ativo}>
            <Ecra passo={ativo} />
          </div>
        </div>
      </div>
    </section>
  )
}
