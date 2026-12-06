import { useEffect, useRef, useState, type FormEvent } from 'react'
import Logotipo from './Logotipo'
import { consumirPerfilOAuth, mensagemErroAuth, obterSupabase } from '../lib/supabase'

type Estado = { tipo: 'carregando' | 'erro' | 'sucesso' | 'recuperacao' | 'senhaAtualizada'; mensagem: string }

export default function PaginaCallbackAuth() {
  const [estado, setEstado] = useState<Estado>({
    tipo: 'carregando',
    mensagem: 'Validando seu acesso…',
  })
  const iniciado = useRef(false)
  const fluxoRecuperacao = new URLSearchParams(window.location.search).get('flow') === 'recovery'

  useEffect(() => {
    if (iniciado.current) return
    iniciado.current = true

    async function confirmarAcesso() {
      const code = new URLSearchParams(window.location.search).get('code')
      if (!code) {
        setEstado({ tipo: 'erro', mensagem: 'Este link é inválido ou já foi usado. Solicite um novo link e tente novamente.' })
        return
      }

      try {
        const supabase = obterSupabase()
        const { data, error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) throw error
        if (!data.session) throw new Error('Não foi possível iniciar a sessão.')

        const perfil = consumirPerfilOAuth()
        if (perfil && !fluxoRecuperacao) {
          const { error: perfilError } = await supabase.auth.updateUser({ data: { profile: perfil } })
          if (perfilError) throw perfilError
        }

        setEstado(fluxoRecuperacao
          ? { tipo: 'recuperacao', mensagem: 'Link validado. Agora escolha uma nova senha.' }
          : { tipo: 'sucesso', mensagem: 'Acesso confirmado! Sua conta está pronta para uso.' })
      } catch (error) {
        setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'validar o link de acesso') })
      }
    }

    void confirmarAcesso()
  }, [fluxoRecuperacao])

  useEffect(() => {
    if (estado.tipo !== 'sucesso') return
    const temporizador = window.setTimeout(() => window.location.replace('/painel'), 900)
    return () => window.clearTimeout(temporizador)
  }, [estado.tipo])

  async function atualizarSenha(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const senha = String(new FormData(e.currentTarget).get('password') ?? '')
    if (senha.length < 8) {
      setEstado({ tipo: 'erro', mensagem: 'A nova senha precisa ter pelo menos 8 caracteres.' })
      return
    }

    setEstado({ tipo: 'carregando', mensagem: 'Atualizando sua senha…' })
    try {
      const { error } = await obterSupabase().auth.updateUser({ password: senha })
      if (error) throw error
      setEstado({ tipo: 'senhaAtualizada', mensagem: 'Senha atualizada com sucesso. Você já pode entrar.' })
    } catch (error) {
      setEstado({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'atualizar a senha') })
    }
  }

  return (
    <main className="pagina-conta">
      <section className="conta-cartao callback-cartao" aria-labelledby="callback-titulo">
        <a className="conta-marca" href="/" aria-label="Fé Connect, página inicial">
          <Logotipo />
        </a>
        <p className="etiqueta">{fluxoRecuperacao ? 'Recuperação de acesso' : 'Autenticação segura'}</p>
        <h1 id="callback-titulo">
          {estado.tipo === 'sucesso' || estado.tipo === 'senhaAtualizada'
            ? 'Tudo certo!'
            : estado.tipo === 'recuperacao'
              ? 'Crie uma nova senha'
              : estado.tipo === 'erro'
                ? 'Não foi possível confirmar'
                : 'Só um momento'}
        </h1>
        <p className={`formulario-estado auth-estado ${estado.tipo}`} role={estado.tipo === 'erro' ? 'alert' : 'status'}>
          {estado.mensagem}
        </p>
        {estado.tipo === 'recuperacao' && (
          <form className="conta-formulario" onSubmit={atualizarSenha}>
            <label className="formulario-campo">
              <span>Nova senha</span>
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={8}
                placeholder="Mínimo de 8 caracteres"
                required
              />
            </label>
            <button type="submit" className="botao conta-submit">Salvar nova senha</button>
          </form>
        )}
        {(estado.tipo === 'sucesso' || estado.tipo === 'senhaAtualizada') && (
          <a className="botao conta-submit" href={estado.tipo === 'sucesso' ? '/painel' : '/entrar'}>
            {estado.tipo === 'sucesso' ? 'Ir para o meu painel' : 'Ir para o login'}
          </a>
        )}
        {estado.tipo === 'erro' && (
          <a className="conta-alternativa" href={fluxoRecuperacao ? '/recuperar-senha' : '/cadastro'}>
            {fluxoRecuperacao ? 'Solicitar outro link' : 'Voltar ao cadastro'}
          </a>
        )}
      </section>
    </main>
  )
}
