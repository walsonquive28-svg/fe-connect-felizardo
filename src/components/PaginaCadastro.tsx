import { useRef, useState, type FormEvent } from 'react'
import Logotipo from './Logotipo'
import { entrarComGoogle, mensagemErroAuth, obterSupabase } from '../lib/supabase'

export default function PaginaCadastro() {
  const [estado, setEstado] = useState<{ tipo: 'erro' | 'sucesso'; mensagem: string } | null>(null)
  const [enviando, setEnviando] = useState(false)
  const formularioRef = useRef<HTMLFormElement>(null)

  async function cadastrarComGoogle() {
    const dadosGoogle = formularioRef.current ? new FormData(formularioRef.current) : null
    const perfil = dadosGoogle?.get('perfil')
    if (perfil !== 'comprador' && perfil !== 'produtor') {
      setEstado({ tipo: 'erro', mensagem: 'Escolha se quer aprender ou ensinar antes de continuar com o Google.' })
      return
    }
    if (dadosGoogle?.get('termos') !== 'on') {
      setEstado({ tipo: 'erro', mensagem: 'Aceite os Termos de Uso e a Política de Privacidade para continuar.' })
      return
    }

    setEnviando(true)
    setEstado(null)
    try {
      await entrarComGoogle(perfil)
    } catch (error) {
      setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'iniciar cadastro com Google') })
      setEnviando(false)
    }
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formulario = e.currentTarget
    const dados = new FormData(formulario)
    const nome = String(dados.get('name') ?? '').trim()
    const email = String(dados.get('email') ?? '').trim()
    const senha = String(dados.get('password') ?? '')
    const perfil = dados.get('perfil')

    if (dados.get('termos') !== 'on') {
      setEstado({ tipo: 'erro', mensagem: 'Aceite os Termos de Uso e a Política de Privacidade para continuar.' })
      return
    }

    if (!nome || !email || !senha || (perfil !== 'comprador' && perfil !== 'produtor')) {
      setEstado({ tipo: 'erro', mensagem: 'Preencha todos os campos e escolha como quer usar a plataforma.' })
      return
    }

    setEnviando(true)
    setEstado(null)

    try {
      const { data, error } = await obterSupabase().auth.signUp({
        email,
        password: senha,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { name: nome, profile: perfil },
        },
      })

      if (error) {
        setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'criar a conta') })
        return
      }

      formulario.reset()
      if (data.session) {
        window.location.assign('/painel')
        return
      }

      setEstado({
        tipo: 'sucesso',
        mensagem: 'Cadastro iniciado! Confirme o e-mail recebido. Depois da confirmação, será encaminhado ao painel da sua conta.',
      })
    } catch (error) {
      setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'criar a conta') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="pagina-conta">
      <a className="conta-voltar" href="/">← Voltar para a página inicial</a>
      <section className="conta-cartao cadastro-cartao" aria-labelledby="cadastro-titulo">
        <div className="cadastro-corpo">
          <a className="conta-marca" href="/" aria-label="Fé Connect, página inicial">
            <Logotipo />
          </a>
          <h1 id="cadastro-titulo">Crie a sua conta</h1>

          <form ref={formularioRef} className="conta-formulario" onSubmit={enviar}>
            <fieldset className="perfil-opcoes">
              <legend>Como você quer usar a plataforma?</legend>
              <div className="perfil-opcoes-grelha">
                <label className="perfil-opcao">
                  <input type="radio" name="perfil" value="comprador" required />
                  <span className="perfil-opcao-texto">
                    <strong>Quero aprender</strong>
                    <span>Encontrar e comprar cursos.</span>
                  </span>
                </label>
                <label className="perfil-opcao">
                  <input type="radio" name="perfil" value="produtor" required />
                  <span className="perfil-opcao-texto">
                    <strong>Quero ensinar</strong>
                    <span>Publicar cursos como produtor.</span>
                  </span>
                </label>
              </div>
            </fieldset>

            <label className="formulario-campo">
              <span>Nome completo</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Ex.: Maria Silva"
                maxLength={100}
                required
              />
            </label>

            <label className="formulario-campo">
              <span>E-mail</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="seu e-mail"
                required
              />
            </label>

            <label className="formulario-campo">
              <span>Senha</span>
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={8}
                placeholder="Mínimo de 8 caracteres"
                required
              />
            </label>

            <label className="conta-termos">
              <input type="checkbox" name="termos" required />
              <span>
                Li e aceito os <a href="/termos" target="_blank" rel="noopener noreferrer">Termos de Uso</a> e
                a <a href="/privacidade" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.
              </span>
            </label>

            <button type="submit" className="botao conta-submit" disabled={enviando}>
              {enviando ? 'Aguarde…' : 'Criar conta com e-mail'}
            </button>

            <div className="auth-separador"><span>ou</span></div>
            <button type="button" className="botao-google" onClick={cadastrarComGoogle} disabled={enviando}>
              <svg className="google-marca" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.5-4.7 7.2l7.6 5.9c4.4-4.1 6.9-10.2 6.9-17.6z" />
                <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
              Continuar com Google
            </button>
            {estado && (
              <p className={`formulario-estado auth-estado ${estado.tipo}`} role={estado.tipo === 'erro' ? 'alert' : 'status'}>
                {estado.mensagem}
              </p>
            )}
          </form>

          <p className="conta-alternativa">
            Já tem uma conta? <a href="/entrar">Entrar</a>
          </p>
        </div>
      </section>
    </main>
  )
}
