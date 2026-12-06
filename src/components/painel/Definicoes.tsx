import { useState, type FormEvent } from 'react'
import type { Utilizador } from '../../dadosPainel'
import { mensagemErroAuth, obterSupabase } from '../../lib/supabase'

type TipoConta = Extract<Utilizador['perfil'], 'comprador' | 'produtor'>
type Props = {
  utilizador: Utilizador
  demonstracao: boolean
  aoMudarNome: (nome: string) => void
  aoMudarPerfil?: (perfil: TipoConta) => void
}
type Estado = { tipo: 'erro' | 'sucesso'; mensagem: string } | null

export default function Definicoes({ utilizador, demonstracao, aoMudarNome, aoMudarPerfil }: Props) {
  const [estadoPerfil, setEstadoPerfil] = useState<Estado>(null)
  const [estadoSenha, setEstadoSenha] = useState<Estado>(null)
  const [enviando, setEnviando] = useState(false)
  const outroPerfil: TipoConta | null = utilizador.perfil === 'produtor'
    ? 'comprador'
    : utilizador.perfil === 'comprador' ? 'produtor' : null

  async function atualizar(dados: { password?: string; data?: { name: string } }, definir: (e: Estado) => void, sucesso: string) {
    setEnviando(true)
    definir(null)
    try {
      if (!demonstracao) {
        const { error } = await obterSupabase().auth.updateUser(dados)
        if (error) throw error
      }
      definir({ tipo: 'sucesso', mensagem: demonstracao ? 'Modo de demonstração: nada foi enviado.' : sucesso })
      return true
    } catch (error) {
      definir({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'guardar as alterações') })
      return false
    } finally {
      setEnviando(false)
    }
  }

  async function guardarPerfil(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const nome = String(new FormData(e.currentTarget).get('name') ?? '').trim()
    if (!nome) return setEstadoPerfil({ tipo: 'erro', mensagem: 'Escreva o seu nome.' })
    if (await atualizar({ data: { name: nome } }, setEstadoPerfil, 'Perfil atualizado.')) aoMudarNome(nome)
  }

  async function guardarSenha(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formulario = e.currentTarget
    const dados = new FormData(formulario)
    const senha = String(dados.get('password') ?? '')
    if (senha !== dados.get('confirmacao')) return setEstadoSenha({ tipo: 'erro', mensagem: 'As senhas não coincidem.' })
    if (await atualizar({ password: senha }, setEstadoSenha, 'Senha atualizada.')) formulario.reset()
  }

  async function mudarTipoConta() {
    if (!outroPerfil || !aoMudarPerfil) return
    const aviso = utilizador.perfil === 'produtor'
      ? 'Os seus produtos continuarão associados à conta, mas não poderá geri-los enquanto estiver como comprador. Pode voltar a produtor nas Definições. Continuar?'
      : 'Ao mudar para produtor, poderá criar produtos para revisão. Continuar?'
    if (!window.confirm(aviso)) return

    setEnviando(true)
    setEstadoPerfil(null)
    try {
      if (demonstracao) {
        aoMudarPerfil(outroPerfil)
        return
      }

      const { error } = await obterSupabase().auth.updateUser({ data: { profile: outroPerfil } })
      if (error) throw error
      window.location.replace('/painel')
    } catch (error) {
      setEstadoPerfil({ tipo: 'erro', mensagem: mensagemErroAuth(error, 'alterar o tipo de conta') })
    } finally {
      setEnviando(false)
    }
  }

  const aviso = (estado: Estado) =>
    estado && <p className={`formulario-estado auth-estado ${estado.tipo}`} role={estado.tipo === 'erro' ? 'alert' : 'status'}>{estado.mensagem}</p>

  return (
    <div className="dash-colunas">
      <section className="dash-bloco">
        <h2>Perfil</h2>
        <form className="conta-formulario" onSubmit={guardarPerfil}>
          <label className="formulario-campo">
            <span>Nome completo</span>
            <input name="name" autoComplete="name" defaultValue={utilizador.nome} maxLength={100} required />
          </label>
          <label className="formulario-campo">
            <span>E-mail</span>
            <input type="email" value={utilizador.email} readOnly />
          </label>
          <button type="submit" className="botao" disabled={enviando}>Guardar perfil</button>
          {aviso(estadoPerfil)}
        </form>
      </section>

      <section className="dash-bloco">
        <h2>Senha</h2>
        <form className="conta-formulario" onSubmit={guardarSenha}>
          <label className="formulario-campo">
            <span>Nova senha</span>
            <input type="password" name="password" autoComplete="new-password" minLength={8} required />
          </label>
          <label className="formulario-campo">
            <span>Confirmar nova senha</span>
            <input type="password" name="confirmacao" autoComplete="new-password" minLength={8} required />
          </label>
          <button type="submit" className="botao" disabled={enviando}>Alterar senha</button>
          {aviso(estadoSenha)}
        </form>
      </section>

      {outroPerfil && aoMudarPerfil && (
        <section className="dash-bloco">
          <h2>Tipo de conta</h2>
          <p>Está a usar a conta como {utilizador.perfil === 'produtor' ? 'produtor' : 'comprador'}.</p>
          <button type="button" className="botao botao-contorno" onClick={() => void mudarTipoConta()} disabled={enviando}>
            Mudar para {outroPerfil === 'comprador' ? 'comprador' : 'produtor'}
          </button>
        </section>
      )}
    </div>
  )
}
