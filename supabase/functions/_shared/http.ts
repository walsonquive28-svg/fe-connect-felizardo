import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

export function corsHeaders(origin: string | null) {
  return {
    'Access-Control-Allow-Origin': origin ?? '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}

export function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  origin: string | null,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json',
    },
  })
}

export function requiredEnv(name: string) {
  const value = Deno.env.get(name)?.trim()
  if (!value) throw new HttpError(500, `Configuração de servidor em falta: ${name}.`)
  return value
}

export async function requireAdmin(request: Request) {
  const authorization = request.headers.get('Authorization')
  if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
    throw new HttpError(401, 'Autenticação obrigatória.')
  }

  const client = createClient(
    requiredEnv('SUPABASE_URL'),
    requiredEnv('SUPABASE_ANON_KEY'),
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authorization } },
    },
  )

  const { data, error } = await client.auth.getUser()
  if (error || !data.user) throw new HttpError(401, 'Sessão inválida ou expirada.')
  if (data.user.app_metadata?.role !== 'admin') {
    throw new HttpError(403, 'Apenas administradores podem gerir uploads.')
  }

  return data.user
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}
