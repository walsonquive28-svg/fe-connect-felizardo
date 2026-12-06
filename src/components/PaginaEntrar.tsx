import { useState, type FormEvent } from 'react'
import Logotipo from './Logotipo'
import { entrarComGoogle, mensagemErroAuth, obterSupabase } from '../lib/supabase'

const CHAVE_EMAIL = 'fe-connect-email-lembrado'

function lerEmailLembrado() {
  try {
    return window.localStorage.getItem(CHAVE_EMAIL) ?? ''
  } catch {
    return ''
  }
}

function guardarEmailLembrado(email: string | null) {
  try {
    if (email) window.localStorage.setItem(CHAVE_EMAIL, email)
    else window.localStorage.removeItem(CHAVE_EMAIL)
  } catch {
    /* armazenamento indisponível: ignora */
  }
}

export default function PaginaEntrar() {
  const [emailLembrado] = useState(lerEmailLembrado)
  const [estado, setEstado] = useState<{ tipo: 'erro' | 'sucesso'; mensagem: string } | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [verSenha, setVerSenha] = useState(false)

  async function entrarComGoogleClick() {
    setEnviando(true)
    setEstado(null)
    try {
      await entrarComGoogle()
    } catch (error) {
      setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'iniciar sessão com Google') })
      setEnviando(false)
    }
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const dados = new FormData(e.currentTarget)
    const email = String(dados.get('email') ?? '').trim()
    const senha = String(dados.get('password') ?? '')
    const lembrar = dados.get('lembrar') === 'on'

    if (!email || !senha) {
      setEstado({ tipo: 'erro', mensagem: 'Informe seu e-mail e sua senha.' })
      return
    }

    setEnviando(true)
    setEstado(null)

    try {
      const { error } = await obterSupabase().auth.signInWithPassword({ email, password: senha })

      if (error) {
        setEstado({ tipo: 'erro', mensagem: 'Não foi possível entrar. Verifique o e-mail e a senha e tente novamente.' })
        return
      }

      guardarEmailLembrado(lembrar ? email : null)
      setEstado({ tipo: 'sucesso', mensagem: 'Login realizado com sucesso.' })
      window.location.assign('/painel')
    } catch (error) {
      setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'iniciar sessão') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="pagina-conta">
      <a className="conta-voltar" href="/">← Voltar para a página inicial</a>
      <section className="conta-cartao entrar-cartao" aria-labelledby="entrar-titulo">
        <a className="conta-marca" href="/" aria-label="Fé Connect, página inicial">
          <Logotipo />
        </a>
        <h1 id="entrar-titulo">Entre na sua conta</h1>

        <form className="conta-formulario" onSubmit={enviar}>
          <label className="formulario-campo">
            <span>E-mail</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="seu e-mail"
              defaultValue={emailLembrado}
              required
            />
          </label>

          <label className="formulario-campo">
            <span>Senha</span>
            <span className="campo-senha">
              <input
                type={verSenha ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Digite sua senha"
                required
              />
              <button
                type="button"
                className="senha-alternar"
                aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={verSenha}
                onClick={() => setVerSenha((v) => !v)}
              >
                {verSenha ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
                    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                    <path d="m2 2 20 20" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </span>
          </label>

          <div className="conta-opcoes">
            <label className="conta-lembrar">
              <input type="checkbox" name="lembrar" defaultChecked={Boolean(emailLembrado)} />
              Lembrar-me
            </label>
            <a className="conta-link-senha" href="/recuperar-senha">Esqueceu sua senha?</a>
          </div>

          <button type="submit" className="botao conta-submit" disabled={enviando}>
            {enviando ? 'Aguarde…' : 'Entrar com e-mail'}
          </button>
        </form>

        <div className="auth-separador"><span>ou</span></div>
        <button type="button" className="botao-google" onClick={entrarComGoogleClick} disabled={enviando}>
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

        <p className="conta-alternativa">
          Ainda não tem uma conta? <a href="/cadastro">Cadastre-se</a>
        </p>
      </section>
    </main>
  )
}
