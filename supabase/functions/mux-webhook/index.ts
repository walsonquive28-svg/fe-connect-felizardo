import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { HttpError, requiredEnv } from '../_shared/http.ts'

type MuxEvent = {
  id?: string
  type?: string
  data?: {
    id?: string
    asset_id?: string
    passthrough?: string
    playback_ids?: { id?: string; policy?: string }[]
    errors?: { type?: string; messages?: string[] }
  }
}

type VideoAssetRow = {
  id: string
  lesson_id: string
  status: string
}

const encoder = new TextEncoder()
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function decodeHex(value: string) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value)) throw new HttpError(401, 'Assinatura do webhook inválida.')
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16))
}

async function validarAssinatura(request: Request, rawBody: string, secret: string) {
  const header = request.headers.get('Mux-Signature')
  if (!header) return false

  const values = header.split(',').map((part) => part.trim().split('=', 2))
  const timestamp = values.find(([key]) => key === 't')?.[1]
  const signatures = values.filter(([key]) => key === 'v1').map(([, value]) => value)
  if (!timestamp || !/^\d+$/.test(timestamp) || signatures.length === 0) return false
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  )
  const signedPayload = encoder.encode(`${timestamp}.${rawBody}`)

  for (const signature of signatures) {
    try {
      if (await crypto.subtle.verify('HMAC', key, decodeHex(signature), signedPayload)) return true
    } catch {
      continue
    }
  }
  return false
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  try {
    const secret = requiredEnv('MUX_WEBHOOK_SECRET')
    const rawBody = await request.text()
    if (!await validarAssinatura(request, rawBody, secret)) {
      return new Response('Invalid webhook signature', { status: 401 })
    }

    let event: MuxEvent
    try {
      event = JSON.parse(rawBody) as MuxEvent
    } catch {
      return new Response('Invalid webhook payload', { status: 400 })
    }
    if (typeof event.id !== 'string' || typeof event.type !== 'string' || !event.data) {
      return new Response('Invalid webhook payload', { status: 400 })
    }
    if (event.type === 'video.asset.ready' && typeof event.data.id !== 'string') {
      return new Response('Ready event has no asset id', { status: 400 })
    }

    const supportedEvents = new Set([
      'video.upload.asset_created',
      'video.asset.ready',
      'video.asset.errored',
      'video.upload.cancelled',
    ])
    if (!supportedEvents.has(event.type)) return new Response('Event ignored', { status: 200 })

    const adminClient = createClient(
      requiredEnv('SUPABASE_URL'),
      requiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
      { auth: { persistSession: false, autoRefreshToken: false } },
    )

    let lookup = adminClient
      .from('video_assets')
      .select('id, lesson_id, status')
    const passthrough = event.data.passthrough
    if (passthrough && UUID_PATTERN.test(passthrough)) {
      lookup = lookup.eq('id', passthrough)
    } else if (event.type === 'video.upload.asset_created' && event.data.id) {
      lookup = lookup.eq('mux_upload_id', event.data.id)
    } else {
      const assetId = event.type === 'video.upload.asset_created'
        ? event.data.asset_id
        : event.data.id
      if (!assetId) return new Response('Event has no asset reference', { status: 200 })
      lookup = lookup.eq('mux_asset_id', assetId)
    }

    const { data: asset, error: lookupError } = await lookup.maybeSingle<VideoAssetRow>()
    if (lookupError) {
      console.error('mux-webhook: video asset lookup failed', lookupError.code)
      return new Response('Could not locate video record', { status: 500 })
    }
    if (!asset) return new Response('Video record not found', { status: 200 })

    const update: Record<string, unknown> = {}
    if (event.type === 'video.upload.asset_created') {
      if (asset.status !== 'ready') {
        update.status = 'processing'
        if (event.data.asset_id) update.mux_asset_id = event.data.asset_id
      }
    } else if (event.type === 'video.asset.ready') {
      const assetId = event.data.id
      const playbackId = event.data.playback_ids?.find((item) => item.policy === 'signed')?.id
      update.status = 'ready'
      update.error_code = null
      if (assetId) update.mux_asset_id = assetId
      if (playbackId) update.mux_playback_id = playbackId
    } else if (event.type === 'video.asset.errored') {
      if (asset.status !== 'ready') {
        update.status = 'errored'
        update.error_code = event.data.errors?.type?.slice(0, 100) ?? 'mux_asset_errored'
      }
    } else if (event.type === 'video.upload.cancelled' && asset.status !== 'ready') {
      update.status = 'cancelled'
      update.error_code = null
    }

    if (Object.keys(update).length) {
      const { error: updateError } = await adminClient
        .from('video_assets')
        .update(update)
        .eq('id', asset.id)
      if (updateError) {
        console.error('mux-webhook: video asset update failed', updateError.code)
        return new Response('Could not update video record', { status: 500 })
      }
    }

    if (event.type === 'video.asset.ready') {
      const { error: lessonError } = await adminClient
        .from('product_lessons')
        .update({ video_provider: 'mux', video_asset_id: event.data.id ?? null })
        .eq('id', asset.lesson_id)
      if (lessonError) {
        console.error('mux-webhook: lesson update failed', lessonError.code)
        return new Response('Could not update lesson video reference', { status: 500 })
      }
    }

    return new Response('Webhook processed', { status: 200 })
  } catch (error) {
    if (error instanceof HttpError) {
      console.error('mux-webhook: configuration error', error.message)
      return new Response('Webhook is not configured', { status: error.status })
    }
    console.error('mux-webhook: unexpected server error', error)
    return new Response('Webhook processing failed', { status: 500 })
  }
})
