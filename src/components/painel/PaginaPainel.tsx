import { useEffect, useState } from 'react'
import type { Perfil, Utilizador } from '../../dadosPainel'
import { mensagemErroAuth, obterSupabase, SupabaseConfiguracaoError } from '../../lib/supabase'
import { caminhos } from './Moldura'
import PainelAdmin from './PainelAdmin'
import PainelAluno from './PainelAluno'
import PainelProdutor from './PainelProdutor'

const paineis = { comprador: PainelAluno, produtor: PainelProdutor, admin: PainelAdmin }

const caminhoAtual = () => window.location.pathname.replace(/\/+$/, '')

export default function PaginaPainel() {
  const [utilizador, setUtilizador] = useState<Utilizador | null>(null)
  const [demonstracao, setDemonstracao] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    let cancelarSubscricao = () => {}
    try {
      const supabase = obterSupabase()
      const { data } = supabase.auth.onAuthStateChange((evento) => {
        if (evento === 'SIGNED_OUT') window.location.replace('/entrar')
      })
      cancelarSubscricao = () => data.subscription.unsubscribe()
      supabase.auth.getSession().then(async ({ data: { session }, error: sessionError }) => {
        if (!ativo) return
        if (sessionError) throw sessionError
        if (!session) return window.location.replace('/entrar')

        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (!ativo) return
        if (userError) throw userError
        if (!user) return window.location.replace('/entrar')

        const { data: perfilGuardado, error: perfilError } = await supabase
          .from('profiles')
          .select('account_type, full_name')
          .eq('id', user.id)
          .maybeSingle()

        if (!ativo) return
        if (perfilError) throw new Error('Não foi possível validar o perfil da sua conta.')
        if (!perfilGuardado) {
          setErro('O perfil da sua conta ainda não foi criado. Contacte o suporte.')
          return
        }

        // O papel administrativo vem apenas dos metadados protegidos pelo servidor.
        const perfil: Perfil = user.app_metadata.role === 'admin'
          ? 'admin'
          : perfilGuardado.account_type === 'produtor' ? 'produtor' : 'comprador'
        // Cada conta só abre o seu próprio painel.
        if (caminhoAtual() !== caminhos[perfil]) {
          return window.location.replace(caminhos[perfil] + window.location.hash)
        }
        const email = user.email ?? ''
        setUtilizador({
          id: user.id,
          email,
          perfil,
          nome: perfilGuardado.full_name || user.user_metadata.name || user.user_metadata.full_name || email,
        })
      }).catch((e) => ativo && setErro(mensagemErroAuth(e, 'abrir o painel')))
    } catch (e) {
      // Sem Supabase configurado, só em desenvolvimento, o endereço escolhe o painel a mostrar.
      if (e instanceof SupabaseConfiguracaoError && import.meta.env.DEV) {
        const perfil = (Object.keys(caminhos) as Perfil[]).find((p) => caminhos[p] === caminhoAtual()) ?? 'comprador'
        setDemonstracao(true)
        setUtilizador({ id: 'demo', nome: 'Utilizador Demo', email: 'demo@exemplo.com', perfil })
      } else {
        setErro(mensagemErroAuth(e, 'abrir o painel'))
      }
    }
    return () => {
      ativo = false
      cancelarSubscricao()
    }
  }, [])

  if (!utilizador) {
    return (
      <main className="pagina-conta">
        <p role={erro ? 'alert' : 'status'}>{erro || 'A carregar o painel…'}</p>
      </main>
    )
  }

  const Painel = paineis[utilizador.perfil]
  return <Painel utilizador={utilizador} demonstracao={demonstracao} aoMudar={setUtilizador} />
}
