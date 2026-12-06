import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders, HttpError, isUuid, jsonResponse, requireAdmin, requiredEnv } from '../_shared/http.ts'

type VideoAssetRow = {
  id: string
  lesson_id: string
  request_id: string
  status: string
  expires_at: string
}

const UPLOAD_TIMEOUT_SECONDS = 3600

async function registarErro(
  client: ReturnType<typeof createClient>,
  assetId: string,
  errorCode: string,
  definitivo: boolean,
) {
  const { error } = await client
    .from('video_assets')
    .update({
      ...(definitivo ? { status: 'errored' } : {}),
      error_code: errorCode,
    })
    .eq('id', assetId)
  if (error) console.error('mux-upload: could not mark failed upload', error.code)
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin')
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders(origin) })
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Método não permitido.' }, 405, origin)
  }

  try {
    const user = await requireAdmin(request)
    let body: Record<string, unknown>
    try {
      body = await request.json()
    } catch {
      throw new HttpError(400, 'Pedido inválido.')
    }

    if (!isUuid(body.lesson_id) || !isUuid(body.request_id)) {
      throw new HttpError(400, 'A aula e o identificador do pedido são obrigatórios.')
    }

    const tokenId = requiredEnv('MUX_TOKEN_ID')
    const tokenSecret = requiredEnv('MUX_TOKEN_SECRET')
    let requestOrigin: string | undefined
    if (origin) {
      try {
        requestOrigin = new URL(origin).origin
      } catch {
        throw new HttpError(400, 'A origem do pedido é inválida.')
      }
    }

    const supabaseUrl = requiredEnv('SUPABASE_URL')
    const serviceKey = requiredEnv('SUPABASE_SERVICE_ROLE_KEY')
    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data: lesson, error: lessonError } = await adminClient
      .from('product_lessons')
      .select('id, video_provider, video_asset_id')
      .eq('id', body.lesson_id)
      .maybeSingle()

    if (lessonError) {
      console.error('mux-upload: lesson lookup failed', lessonError.code)
      throw new HttpError(500, 'Não foi possível validar a aula.')
    }
    if (!lesson) throw new HttpError(404, 'A aula selecionada não existe.')
    if (lesson.video_provider || lesson.video_asset_id) {
      throw new HttpError(409, 'Esta aula já tem um vídeo associado.')
    }

    const now = new Date().toISOString()
    const { error: expireError } = await adminClient
      .from('video_assets')
      .update({ status: 'cancelled', error_code: 'upload_expired' })
      .eq('lesson_id', body.lesson_id)
      .in('status', ['creating', 'waiting'])
      .lte('expires_at', now)

    if (expireError) {
      console.error('mux-upload: expired upload cleanup failed', expireError.code)
      throw new HttpError(500, 'Não foi possível verificar os uploads existentes.')
    }

    const { data: existing, error: existingError } = await adminClient
      .from('video_assets')
      .select('id, lesson_id, request_id, status, expires_at')
      .eq('lesson_id', body.lesson_id)
      .in('status', ['creating', 'waiting', 'processing', 'ready'])
      .maybeSingle<VideoAssetRow>()

    if (existingError) {
      console.error('mux-upload: video asset lookup failed', existingError.code)
      throw new HttpError(500, 'Não foi possível verificar os uploads existentes.')
    }

    if (existing) {
      throw new HttpError(409, 'Já existe um upload ou vídeo associado a esta aula.')
    }

    const expiresAt = new Date(Date.now() + UPLOAD_TIMEOUT_SECONDS * 1000).toISOString()
    const { data: asset, error: insertError } = await adminClient
      .from('video_assets')
      .insert({
        lesson_id: body.lesson_id,
        created_by: user.id,
        request_id: body.request_id,
        status: 'creating',
        expires_at: expiresAt,
      })
      .select('id, lesson_id, request_id, status, expires_at')
      .single<VideoAssetRow>()

    if (insertError) {
      if (insertError.code === '23505') {
        throw new HttpError(409, 'Já existe um upload ou vídeo associado a esta aula.')
      }
      console.error('mux-upload: video asset insert failed', insertError.code)
      throw new HttpError(500, 'Não foi possível reservar o upload.')
    }

    const authorization = `Basic ${btoa(`${tokenId}:${tokenSecret}`)}`

    let muxResponse: Response
    try {
      muxResponse = await fetch('https://api.mux.com/video/v1/uploads', {
        method: 'POST',
        headers: {
          Authorization: authorization,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          ...(requestOrigin ? { cors_origin: requestOrigin } : {}),
          timeout: UPLOAD_TIMEOUT_SECONDS,
          new_asset_settings: {
            playback_policy: ['signed'],
            video_quality: 'basic',
            passthrough: asset.id,
          },
        }),
      })
    } catch (error) {
      await registarErro(adminClient, asset.id, 'mux_connection_failed', false)
      console.error('mux-upload: Mux API connection failed', error)
      throw new HttpError(502, 'Não foi possível confirmar a criação do upload. Para evitar duplicados, esta aula ficará reservada até o link expirar.')
    }

    if (!muxResponse.ok) {
      await registarErro(
        adminClient,
        asset.id,
        `mux_http_${muxResponse.status}`,
        muxResponse.status >= 400 && muxResponse.status < 500,
      )
      console.error('mux-upload: Mux API rejected upload creation', muxResponse.status)
      throw new HttpError(502, 'O serviço de vídeo não aceitou criar o upload.')
    }

    let muxResult: { data?: { id?: string; url?: string } }
    try {
      muxResult = await muxResponse.json()
    } catch {
      await registarErro(adminClient, asset.id, 'mux_invalid_response', false)
      throw new HttpError(502, 'O serviço de vídeo devolveu uma resposta inválida.')
    }

    const uploadId = muxResult.data?.id
    const uploadUrl = muxResult.data?.url
    let uploadUrlIsHttps = false
    try {
      uploadUrlIsHttps = Boolean(uploadUrl && new URL(uploadUrl).protocol === 'https:')
    } catch {
      uploadUrlIsHttps = false
    }
    if (!uploadId || !uploadUrl || !uploadUrlIsHttps) {
      await registarErro(adminClient, asset.id, 'mux_invalid_response', false)
      throw new HttpError(502, 'O serviço de vídeo devolveu dados de upload inválidos.')
    }

    const { error: saveError } = await adminClient
      .from('video_assets')
      .update({ mux_upload_id: uploadId, status: 'waiting' })
      .eq('id', asset.id)

    if (saveError) {
      console.error('mux-upload: could not save Mux upload reference', saveError.code)
      throw new HttpError(500, 'O upload foi criado, mas não foi possível guardar o seu estado.')
    }

    return jsonResponse({
      video_asset_id: asset.id,
      upload_url: uploadUrl,
      expires_at: expiresAt,
    }, 201, origin)
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ error: error.message }, error.status, origin)
    }
    console.error('mux-upload: unexpected server error', error)
    return jsonResponse({ error: 'Ocorreu um erro interno ao iniciar o upload.' }, 500, origin)
  }
})
