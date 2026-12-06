import { useState } from 'react'
import banner from './assets/banner.webp'
import Botao from './components/Botao'
import Apresentacao from './components/Apresentacao'
import Beneficios from './components/Beneficios'
import FormularioWhatsapp from './components/FormularioWhatsapp'
import Navegacao from './components/Navegacao'
import Oferecemos from './components/Oferecemos'
import Perguntas from './components/Perguntas'
import Rodape from './components/Rodape'
import { lerConteudo } from './conteudoSite'

export default function App() {
  const [pesquisa, setPesquisa] = useState('')
  const [conteudo] = useState(lerConteudo)

  return (
    <div id="inicio">
      <Navegacao pesquisa={pesquisa} aoPesquisar={setPesquisa} />

      <main>
        <section className="destaque">
          <img src={banner} alt="Bíblia aberta sobre uma mesa, com uma cruz ao pôr do sol" className="destaque-imagem" />
          <div className="destaque-conteudo">
            <div className="destaque-texto">
            
              <h1>{conteudo.titulo}</h1>
              <p className="destaque-descricao">
                {conteudo.descricao}
              </p>
              <div className="destaque-botoes">
                <Botao href="/marketplace">Explorar cursos</Botao>
                <Botao href="/cadastro" variante="contorno">Criar conta</Botao>
              </div>
            </div>
          </div>
        </section>

        <Oferecemos />

        <Beneficios />

        <Apresentacao />

        <FormularioWhatsapp />

        <Perguntas />
      </main>

      <Rodape />
    </div>
  )
}
