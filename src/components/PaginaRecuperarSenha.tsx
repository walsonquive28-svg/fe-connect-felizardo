import { useState, type FormEvent } from 'react'
import Logotipo from './Logotipo'
import { mensagemErroAuth, obterSupabase } from '../lib/supabase'

export default function PaginaRecuperarSenha() {
  const [estado, setEstado] = useState<{ tipo: 'erro' | 'sucesso'; mensagem: string } | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim()
    if (!email) {
      setEstado({ tipo: 'erro', mensagem: 'Informe o e-mail usado no cadastro.' })
      return
    }

    setEnviando(true)
    setEstado(null)
    try {
      const { error } = await obterSupabase().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?flow=recovery`,
      })

      if (error) {
        setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'enviar o link de recuperação') })
        return
      }

      setEstado({
        tipo: 'sucesso',
        mensagem: 'Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha.',
      })
    } catch (error) {
      setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'enviar o link de recuperação') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="pagina-conta">
      <a className="conta-voltar" href="/entrar">← Voltar para o login</a>
      <section className="conta-cartao entrar-cartao" aria-labelledby="recuperar-titulo">
        <a className="conta-marca" href="/" aria-label="Fé Connect, página inicial">
          <Logotipo />
        </a>
        <p className="etiqueta">Recuperação de acesso</p>
        <h1 id="recuperar-titulo">Redefina sua senha</h1>
        <p className="conta-descricao">
          Informe seu e-mail e enviaremos um link seguro para criar uma nova senha.
        </p>

        <form className="conta-formulario" onSubmit={enviar}>
          <label className="formulario-campo">
            <span>E-mail</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              required
            />
          </label>
          <button type="submit" className="botao conta-submit" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar link de recuperação'}
          </button>
          {estado && (
            <p className={`formulario-estado auth-estado ${estado.tipo}`} role={estado.tipo === 'erro' ? 'alert' : 'status'}>
              {estado.mensagem}
            </p>
          )}
        </form>

        <p className="conta-aviso">
          Para recuperar uma conta Google, use a <a href="https://accounts.google.com/signin/recovery" target="_blank" rel="noopener noreferrer">recuperação do Google</a>.
        </p>
      </section>
    </main>
  )
}
