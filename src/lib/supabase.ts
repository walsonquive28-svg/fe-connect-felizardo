import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cliente: SupabaseClient | undefined

export class SupabaseConfiguracaoError extends Error {
  constructor() {
    super('O login por e-mail e Google usa o Supabase. Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local e reinicie o servidor.')
    this.name = 'SupabaseConfiguracaoError'
  }
}

const PERFIL_OAUTH_KEY = 'fe-connect-oauth-profile'

export function supabaseConfigurado() {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL?.trim()
      && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim(),
  )
}

export function obterSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const chavePublica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url || !chavePublica) {
    throw new SupabaseConfiguracaoError()
  }

  if (!cliente) {
    cliente = createClient(url, chavePublica, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  }

  return cliente
}

export async function entrarComGoogle(perfil?: 'comprador' | 'produtor') {
  const supabase = obterSupabase()
  if (perfil) {
    window.sessionStorage.setItem(PERFIL_OAUTH_KEY, perfil)
  } else {
    window.sessionStorage.removeItem(PERFIL_OAUTH_KEY)
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  })

  if (error) {
    window.sessionStorage.removeItem(PERFIL_OAUTH_KEY)
    throw error
  }
}

export function consumirPerfilOAuth(): 'comprador' | 'produtor' | null {
  const perfil = window.sessionStorage.getItem(PERFIL_OAUTH_KEY)
  window.sessionStorage.removeItem(PERFIL_OAUTH_KEY)
  return perfil === 'comprador' || perfil === 'produtor' ? perfil : null
}

export function mensagemErroAuth(erro: unknown, acao: string) {
  if (erro instanceof SupabaseConfiguracaoError) {
    return erro.message
  }

  if (erro instanceof Error) {
    if (/unsupported provider|provider is not enabled/i.test(erro.message)) {
      return 'O login com Google está desativado no Supabase. Ative Google em Authentication → Sign In / Providers e configure o OAuth Client ID e Client Secret do Google Cloud.'
    }

    return `Não foi possível ${acao}: ${erro.message}`
  }

  return `Não foi possível ${acao}. Tente novamente.`
}
