import { obterSupabase } from './supabase'

export type AulaVideoAdmin = {
  id: string
  title: string
  moduleTitle: string
  productTitle: string
  videoProvider: string | null
  videoAssetId: string | null
}

export type EstadoVideoAsset = 'creating' | 'waiting' | 'processing' | 'ready' | 'errored' | 'cancelled'

export type VideoAssetAdmin = {
  id: string
  lesson_id: string
  mux_asset_id: string | null
  mux_playback_id: string | null
  status: EstadoVideoAsset
  expires_at: string
  updated_at: string
}

type AulaRow = {
  id: string
  title: string
  video_provider: string | null
  video_asset_id: string | null
  module: {
    title: string
    product: { title: string } | null
  } | null
}

export async function listarAulasVideoAdmin(): Promise<AulaVideoAdmin[]> {
  const { data, error } = await obterSupabase()
    .from('product_lessons')
    .select('id, title, video_provider, video_asset_id, module:product_modules!inner(title, product:products!inner(title))')
    .order('position')
    .returns<AulaRow[]>()

  if (error) throw new Error('Não foi possível carregar as aulas para gestão de vídeos.')
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    moduleTitle: row.module?.title ?? 'Módulo',
    productTitle: row.module?.product?.title ?? 'Produto',
    videoProvider: row.video_provider,
    videoAssetId: row.video_asset_id,
  }))
}

export async function listarVideoAssetsAdmin(): Promise<VideoAssetAdmin[]> {
  const { data, error } = await obterSupabase()
    .from('video_assets')
    .select('id, lesson_id, mux_asset_id, mux_playback_id, status, expires_at, updated_at')
    .order('updated_at', { ascending: false })
    .returns<VideoAssetAdmin[]>()

  if (error) throw new Error('Não foi possível carregar o estado dos vídeos.')
  return data
}

export async function criarUploadMux(lessonId: string, requestId: string) {
  const { data, error } = await obterSupabase().functions.invoke<{
    video_asset_id: string
    upload_url: string
    expires_at: string
  }>('mux-upload', {
    body: { lesson_id: lessonId, request_id: requestId },
  })

  if (error) throw new Error('Não foi possível criar o upload. Verifique a sessão e a configuração do servidor.')
  if (!data?.video_asset_id || !data.upload_url || !data.expires_at) {
    throw new Error('O servidor devolveu dados de upload inválidos.')
  }
  return data
}
