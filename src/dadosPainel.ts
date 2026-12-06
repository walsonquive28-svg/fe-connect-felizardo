// Dados de DEMONSTRAÇÃO do painel. Substitua por consultas ao Supabase quando existirem as tabelas.
export type Perfil = 'comprador' | 'produtor' | 'admin'

export type Utilizador = { id: string; nome: string; email: string; perfil: Perfil }

export type CursoProdutor = {
  id: string
  titulo: string
  categoria: string
  precoMzn: number
  alunos: number
  estado: 'publicado' | 'rascunho'
  tipo?: 'curso' | 'formacao'
  descricao?: string
  categoriaId?: string | null
  estadoRevisao?: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived'
}

export const cursosProdutorExemplo: CursoProdutor[] = [
  { id: '1', titulo: 'Estudos bíblicos para iniciantes', categoria: 'Estudos bíblicos', precoMzn: 500, alunos: 42, estado: 'publicado' },
  { id: '2', titulo: 'Inglês para o dia a dia', categoria: 'Idiomas', precoMzn: 700, alunos: 27, estado: 'publicado' },
  { id: '3', titulo: 'Culinária caseira', categoria: 'Culinária', precoMzn: 550, alunos: 0, estado: 'rascunho' },
]

export const inscricoesExemplo = [
  { aluno: 'Aluno exemplo A', curso: 'Estudos bíblicos para iniciantes', data: '2026-12-03', valorMzn: 500 },
  { aluno: 'Aluno exemplo B', curso: 'Inglês para o dia a dia', data: '2026-12-01', valorMzn: 700 },
  { aluno: 'Aluno exemplo C', curso: 'Estudos bíblicos para iniciantes', data: '2026-11-28', valorMzn: 500 },
  { aluno: 'Aluno exemplo D', curso: 'Inglês para o dia a dia', data: '2026-11-22', valorMzn: 700 },
]

export const cursosAlunoExemplo = [
  { titulo: 'Estudos bíblicos para iniciantes', categoria: 'Estudos bíblicos', progresso: 75 },
  { titulo: 'Inglês para o dia a dia', categoria: 'Idiomas', progresso: 30 },
  { titulo: 'Organização financeira pessoal', categoria: 'Finanças', progresso: 100 },
]

export const pagamentosExemplo = [
  { curso: 'Estudos bíblicos para iniciantes', data: '2026-11-10', valorMzn: 500 },
  { curso: 'Inglês para o dia a dia', data: '2026-10-21', valorMzn: 700 },
  { curso: 'Organização financeira pessoal', data: '2026-09-05', valorMzn: 350 },
]

export const formacoesAlunoExemplo = [
  { titulo: 'Formação em liderança cristã', modulos: 6, concluidos: 2 },
  { titulo: 'Formação em ensino bíblico', modulos: 4, concluidos: 4 },
]

export type Conta = { id: string; nome: string; email: string; estado: 'ativo' | 'pendente' | 'suspenso' }

export const produtoresExemplo: Conta[] = [
  { id: 'p1', nome: 'Produtor exemplo A', email: 'produtor.a@exemplo.com', estado: 'ativo' },
  { id: 'p2', nome: 'Produtor exemplo B', email: 'produtor.b@exemplo.com', estado: 'pendente' },
  { id: 'p3', nome: 'Produtor exemplo C', email: 'produtor.c@exemplo.com', estado: 'suspenso' },
]

export const utilizadoresExemplo: Conta[] = [
  { id: 'u1', nome: 'Aluno exemplo A', email: 'aluno.a@exemplo.com', estado: 'ativo' },
  { id: 'u2', nome: 'Aluno exemplo B', email: 'aluno.b@exemplo.com', estado: 'ativo' },
  { id: 'u3', nome: 'Aluno exemplo C', email: 'aluno.c@exemplo.com', estado: 'suspenso' },
]
