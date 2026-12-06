import { obterSupabase } from './supabase'

export type TipoProduto = 'curso' | 'formacao'
export type EstadoProduto = 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived'

export type CategoriaProduto = {
  id: string
  name: string
  slug: string
}

export type Produto = {
  id: string
  producerId: string
  producerName?: string
  categoryId: string | null
  categoryName: string | null
  kind: TipoProduto
  title: string
  description: string
  priceMzn: number
  status: EstadoProduto
  submittedAt: string | null
  rejectionReason: string | null
  createdAt: string
  updatedAt: string
}

export type EntradaProduto = {
  kind: TipoProduto
  title: string
  description: string
  categoryId: string | null
  priceMzn: number
}

export type MembroProdutor = {
  studentId: string
  studentName: string
  productId: string
  productTitle: string
  enrolledAt: string
}

type ProdutoRow = {
  id: string
  producer_id: string
  category_id: string | null
  kind: TipoProduto
  title: string
  description: string
  price_mzn: number
  status: EstadoProduto
  submitted_at: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
}

type CategoriaRow = CategoriaProduto
type PerfilRow = { id: string; full_name: string }
type MembroProdutorRow = {
  student_id: string
  student_name: string
  product_id: string
  product_title: string
  enrolled_at: string
}

function isMembroProdutorRow(value: unknown): value is MembroProdutorRow {
  return typeof value === 'object'
    && value !== null
    && 'student_id' in value
    && typeof value.student_id === 'string'
    && 'student_name' in value
    && typeof value.student_name === 'string'
    && 'product_id' in value
    && typeof value.product_id === 'string'
    && 'product_title' in value
    && typeof value.product_title === 'string'
    && 'enrolled_at' in value
    && typeof value.enrolled_at === 'string'
}

const COLUNAS_PRODUTO =
  'id, producer_id, category_id, kind, title, description, price_mzn, status, submitted_at, rejection_reason, created_at, updated_at'

export class AutenticacaoNecessariaError extends Error {
  constructor() {
    super('Entre na sua conta para continuar.')
    this.name = 'AutenticacaoNecessariaError'
  }
}

function erroBanco(erro: { code?: string }, acao: string) {
  if (erro.code === 'PGRST202' || erro.code === 'PGRST205' || erro.code === '42P01') {
    return new Error('Não foi possível carregar a lista de membros.')
  }
  if (erro.code === '42501') {
    return new Error(`A sua conta não tem permissão para ${acao}.`)
  }
  if (erro.code === '23505') {
    return new Error('Este registo já existe.')
  }
  return new Error(`Não foi possível ${acao}. Verifique a ligação e tente novamente.`)
}

async function obterUtilizadorAtual() {
  const { data, error } = await obterSupabase().auth.getUser()
  if (error) throw new Error('Não foi possível validar a sessão. Inicie sessão novamente.')
  if (!data.user) throw new AutenticacaoNecessariaError()
  return data.user
}

function mapearProduto(
  row: ProdutoRow,
  categoriaPorId: Map<string, string>,
  produtorPorId?: Map<string, string>,
): Produto {
  return {
    id: row.id,
    producerId: row.producer_id,
    producerName: produtorPorId?.get(row.producer_id),
    categoryId: row.category_id,
    categoryName: row.category_id ? categoriaPorId.get(row.category_id) ?? null : null,
    kind: row.kind,
    title: row.title,
    description: row.description,
    priceMzn: Number(row.price_mzn),
    status: row.status,
    submittedAt: row.submitted_at,
    rejectionReason: row.rejection_reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listarCategorias(): Promise<CategoriaProduto[]> {
  const { data, error } = await obterSupabase()
    .from('product_categories')
    .select('id, name, slug')
    .order('name')
    .returns<CategoriaRow[]>()

  if (error) throw erroBanco(error, 'carregar as categorias')
  return data
}

async function carregarMapaCategorias() {
  const categorias = await listarCategorias()
  return new Map(categorias.map((categoria) => [categoria.id, categoria.name] as const))
}

export async function listarProdutosPublicados(): Promise<Produto[]> {
  const { data, error } = await obterSupabase()
    .from('products')
    .select(COLUNAS_PRODUTO)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .returns<ProdutoRow[]>()

  if (error) throw erroBanco(error, 'carregar os produtos')
  const categoriaPorId = await carregarMapaCategorias()
  return data.map((row) => mapearProduto(row, categoriaPorId))
}

export async function listarProdutosDoProdutor(): Promise<Produto[]> {
  const utilizador = await obterUtilizadorAtual()
  const { data, error } = await obterSupabase()
    .from('products')
    .select(COLUNAS_PRODUTO)
    .eq('producer_id', utilizador.id)
    .order('updated_at', { ascending: false })
    .returns<ProdutoRow[]>()

  if (error) throw erroBanco(error, 'carregar os seus produtos')
  const categoriaPorId = await carregarMapaCategorias()
  return data.map((row) => mapearProduto(row, categoriaPorId))
}

export async function listarProdutosInscritos(): Promise<Produto[]> {
  const utilizador = await obterUtilizadorAtual()
  const { data, error } = await obterSupabase()
    .from('enrollments')
    .select(`product:products(${COLUNAS_PRODUTO})`)
    .eq('user_id', utilizador.id)
    .eq('status', 'active')
    .returns<{ product: ProdutoRow | null }[]>()

  if (error) throw erroBanco(error, 'carregar as suas inscrições')
  const categoriaPorId = await carregarMapaCategorias()
  return data.flatMap(({ product }) => product ? [mapearProduto(product, categoriaPorId)] : [])
}

export async function listarMembrosDoProdutor(): Promise<MembroProdutor[]> {
  const { data, error } = await obterSupabase()
    .rpc('list_producer_members')

  if (error) throw erroBanco(error, 'carregar os membros dos seus produtos')
  if (!Array.isArray(data)) {
    throw new Error('A API devolveu uma lista de membros num formato inesperado.')
  }
  const rows = data.filter(isMembroProdutorRow)
  if (rows.length !== data.length) {
    throw new Error('A API devolveu uma lista de membros num formato inesperado.')
  }
  return rows.map((row) => ({
    studentId: row.student_id,
    studentName: row.student_name,
    productId: row.product_id,
    productTitle: row.product_title,
    enrolledAt: row.enrolled_at,
  }))
}

export async function contarInscritosPorProduto(produtoIds: string[]) {
  if (produtoIds.length === 0) return new Map<string, number>()

  const { data, error } = await obterSupabase()
    .from('enrollments')
    .select('product_id')
    .eq('status', 'active')
    .in('product_id', produtoIds)
    .returns<{ product_id: string }[]>()

  if (error) throw erroBanco(error, 'carregar as inscrições')
  const contagens = new Map<string, number>()
  for (const inscricao of data) {
    contagens.set(inscricao.product_id, (contagens.get(inscricao.product_id) ?? 0) + 1)
  }
  return contagens
}

export async function listarProdutosAdmin(): Promise<Produto[]> {
  const supabase = obterSupabase()
  const { data, error } = await supabase
    .from('products')
    .select(COLUNAS_PRODUTO)
    .order('updated_at', { ascending: false })
    .returns<ProdutoRow[]>()

  if (error) throw erroBanco(error, 'carregar os produtos para revisão')

  const produtorIds = [...new Set(data.map((produto) => produto.producer_id))]
  const [categorias, perfis] = await Promise.all([
    listarCategorias(),
    listarPerfis(produtorIds),
  ])
  const categoriaPorId = new Map(categorias.map((categoria) => [categoria.id, categoria.name] as const))
  const produtorPorId = new Map(perfis.map((perfil) => [perfil.id, perfil.full_name] as const))
  return data.map((row) => mapearProduto(row, categoriaPorId, produtorPorId))
}

async function listarPerfis(ids: string[]): Promise<PerfilRow[]> {
  if (ids.length === 0) return []
  const { data, error } = await obterSupabase()
    .from('profiles')
    .select('id, full_name')
    .in('id', ids)
    .returns<PerfilRow[]>()

  if (error) throw erroBanco(error, 'carregar os produtores')
  return data
}

export async function guardarProduto(
  entrada: EntradaProduto,
  estado: Extract<EstadoProduto, 'draft' | 'pending_review'>,
  id?: string,
) {
  const utilizador = await obterUtilizadorAtual()
  const supabase = obterSupabase()
  const valores = {
    category_id: entrada.categoryId,
    kind: entrada.kind,
    title: entrada.title.trim(),
    description: entrada.description.trim(),
    price_mzn: entrada.priceMzn,
    status: estado,
  }

  const resultado = id
    ? await supabase.from('products').update(valores).eq('id', id).select('id').maybeSingle()
    : await supabase
        .from('products')
        .insert({ ...valores, producer_id: utilizador.id })
        .select('id')
        .single()

  if (resultado.error) throw erroBanco(resultado.error, 'guardar o produto')
  if (!resultado.data) throw new Error('O produto não foi encontrado ou já não pode ser editado.')
}

export async function apagarProduto(id: string) {
  const { error, count } = await obterSupabase()
    .from('products')
    .delete({ count: 'exact' })
    .eq('id', id)

  if (error) throw erroBanco(error, 'apagar o produto')
  if (count === 0) throw new Error('O produto não foi encontrado ou já não pode ser apagado.')
}

export async function avaliarProduto(id: string, aprovado: boolean, motivo = '') {
  const estado: Extract<EstadoProduto, 'published' | 'rejected'> = aprovado ? 'published' : 'rejected'
  const { data, error } = await obterSupabase()
    .from('products')
    .update({
      status: estado,
      rejection_reason: aprovado ? null : motivo.trim(),
    })
    .eq('id', id)
    .eq('status', 'pending_review')
    .select('id')
    .maybeSingle()

  if (error) throw erroBanco(error, 'registar a decisão de revisão')
  if (!data) throw new Error('O produto já não está pendente de revisão. Atualize a lista.')
}

export async function inscreverEmProdutoGratuito(produtoId: string) {
  const utilizador = await obterUtilizadorAtual()
  const supabase = obterSupabase()
  const { data: existente, error: erroExistente } = await supabase
    .from('enrollments')
    .select('id')
    .eq('user_id', utilizador.id)
    .eq('product_id', produtoId)
    .eq('status', 'active')
    .maybeSingle()

  if (erroExistente) throw erroBanco(erroExistente, 'verificar a inscrição')
  if (existente) return

  const { error } = await supabase.from('enrollments').insert({
    user_id: utilizador.id,
    product_id: produtoId,
    status: 'active',
  })

  if (error?.code === '23505') return
  if (error) throw erroBanco(error, 'inscrever-se no produto')
}
