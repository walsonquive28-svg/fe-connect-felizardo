import biblia from './assets/icones/biblia.png'
import idiomas from './assets/icones/idiomas.png'
import culinaria from './assets/icones/culinaria.png'

// Conteúdo de exemplo: substitua pelos dados reais.
export type Cartao = { etiqueta: string; titulo: string; descricao: string; icone?: string }

export const ligacoes = [
  { nome: 'Início', href: '#inicio' },
  { nome: 'Categorias', href: '#categorias' },
  { nome: 'Como funciona', href: '#como-funciona' },
  { nome: 'Loja', href: '/marketplace' },
  { nome: 'Sobre nós', href: '#contactos' },
]

export type CursoExemplo = {
  titulo: string
  categoria: string
  descricao: string
  duracao: string
  precoMzn: number
}

export const cursosExemplo: CursoExemplo[] = [
  {
    titulo: 'Estudos bíblicos para iniciantes',
    categoria: 'Estudos bíblicos',
    descricao: 'Conheça os principais livros e temas da Bíblia com uma introdução clara e guiada.',
    duracao: '4 semanas',
    precoMzn: 500,
  },
  {
    titulo: 'Inglês para o dia a dia',
    categoria: 'Idiomas',
    descricao: 'Aprenda expressões práticas para conversar, viajar e ampliar suas oportunidades.',
    duracao: '6 semanas',
    precoMzn: 700,
  },
  {
    titulo: 'Culinária caseira',
    categoria: 'Culinária',
    descricao: 'Prepare refeições saborosas com técnicas simples e ingredientes acessíveis.',
    duracao: '3 semanas',
    precoMzn: 550,
  },
  {
    titulo: 'Marketing digital básico',
    categoria: 'Marketing',
    descricao: 'Descubra como apresentar seu trabalho e criar conteúdo para pequenos negócios.',
    duracao: '4 semanas',
    precoMzn: 600,
  },
  {
    titulo: 'Organização financeira pessoal',
    categoria: 'Finanças',
    descricao: 'Monte um orçamento simples e aprenda hábitos para cuidar melhor do seu dinheiro.',
    duracao: '2 semanas',
    precoMzn: 350,
  },
]

// Opções do botão de categorias no cabeçalho (o campo icone corresponde a Oferecemos.tsx).
export const ofertasMenu = [
  { nome: 'Cursos', icone: 'cursos', href: '/marketplace' },
  { nome: 'Formações', icone: 'formacao', href: '/#oferecemos' },
  { nome: 'Eventos', icone: 'eventos', href: '/#oferecemos' },
]

// Lista do menu "Cursos" no cabeçalho (o campo icone corresponde a IconesCategorias.tsx).
export const categoriasMenu = [
  { nome: 'Saúde e esportes', icone: 'saude' },
  { nome: 'Finanças e investimentos', icone: 'financas' },
  { nome: 'Culinária e gastronomia', icone: 'culinaria' },
  { nome: 'Idiomas', icone: 'idiomas' },
  { nome: 'Informática', icone: 'informatica' },
  { nome: 'Moda e beleza', icone: 'moda' },
  { nome: 'Marketing digital', icone: 'marketing' },
]

export const categorias: Cartao[] = [
  { etiqueta: '', titulo: 'Estudos bíblicos', descricao: 'Antigo e Novo Testamento, passo a passo.', icone: biblia },
  { etiqueta: '', titulo: 'Idiomas', descricao: 'Aprenda novas línguas para comunicar e servir melhor.', icone: idiomas },
  { etiqueta: '', titulo: 'Culinária', descricao: 'Receitas e técnicas para cozinhar com gosto e partilhar à mesa.', icone: culinaria },
]

export const passos = [
  { titulo: 'Crie a sua conta', descricao: 'Registe-se em menos de um minuto, só com o seu email.' },
  { titulo: 'Escolha um curso', descricao: 'Navegue pelas categorias e encontre o tema que procura.' },
  { titulo: 'Estude ao seu ritmo', descricao: 'Aulas disponíveis a qualquer hora, no telemóvel ou no computador.' },
  { titulo: 'Acompanhe o progresso', descricao: 'Veja o que já concluiu e continue de onde parou.' },
]

export const contacto = {
  email: 'email@exemplo.com',
  telefone: '+258 00 000 0000',
  localizacao: 'Moçambique',
  // número do WhatsApp com indicativo, sem + nem espaços
  whatsapp: '258000000000',
}

export const assuntos = ['Cursos', 'Talentos', 'Inscrição e conta', 'Pagamentos', 'Outro assunto']

// Respostas de exemplo: ajuste ao funcionamento real da plataforma.
export const perguntas = [
  { pergunta: 'O que é a Fé Connect?', resposta: 'É uma plataforma online de cursos religiosos e de talentos, onde pode estudar a Palavra e aprender novas competências ao seu ritmo.' },
  { pergunta: 'Como me registo?', resposta: 'Clique em “Criar conta”, informe o seu nome, email e senha e escolha se quer aprender ou publicar cursos.' },
  { pergunta: 'Preciso de pertencer a alguma igreja para estudar?', resposta: 'Não. Os cursos estão abertos a todas as pessoas que queiram crescer na fé e aprender, independentemente da comunidade a que pertençam.' },
  { pergunta: 'Os cursos são gratuitos ou pagos?', resposta: 'Pode haver cursos gratuitos e cursos pagos. O preço aparece na página de cada curso antes da inscrição.' },
  { pergunta: 'Posso partilhar o meu talento na plataforma?', resposta: 'Sim. Se ensina música, línguas, culinária ou outra área, fale connosco pelo WhatsApp e explicamos como publicar o seu curso.' },
  { pergunta: 'Posso estudar pelo telemóvel?', resposta: 'Sim. A plataforma funciona no telemóvel, no tablet e no computador, e pode retomar o curso de onde parou.' },
  { pergunta: 'Recebo certificado no final?', resposta: 'Os cursos que terminar com sucesso dão acesso a um certificado de conclusão, quando o formador o disponibiliza.' },
  { pergunta: 'Como falo com a equipa?', resposta: 'Preencha o formulário acima e continue a conversa pelo WhatsApp, ou envie-nos um email.' },
]

// Substitua os endereços pelas páginas reais.
export const redes = [
  { nome: 'Facebook', href: 'https://facebook.com' },
  { nome: 'Instagram', href: 'https://instagram.com' },
  { nome: 'YouTube', href: 'https://youtube.com' },
  { nome: 'LinkedIn', href: 'https://linkedin.com' },
  { nome: 'WhatsApp', href: `https://wa.me/${contacto.whatsapp}` },
]

// O que oferecemos: ícones em src/components/Oferecemos.tsx (chave "icone")
export const oferecemos = [
  { icone: 'cursos', titulo: 'Cursos', descricao: 'Aulas no seu ritmo, de estudos bíblicos a idiomas, culinária e muito mais.' },
  { icone: 'formacao', titulo: 'Formação', descricao: 'Percursos completos para desenvolver novos talentos e servir melhor.' },
  { icone: 'eventos', titulo: 'Eventos', descricao: 'Encontros, workshops e conferências para aprender e partilhar em comunidade.' },
]

// Benefícios (conteúdo de exemplo: substitua pelos dados reais). Ícones em src/components/Beneficios.tsx
export const beneficios = [
  { icone: 'ritmo', titulo: 'No seu ritmo', descricao: 'Estude quando e onde quiser, sem horários fixos nem pressa.' },
  { icone: 'fe', titulo: 'Conteúdo com propósito', descricao: 'Cursos pensados para fortalecer o conhecimento, movidos pela fé.' },
  { icone: 'dispositivos', titulo: 'Em qualquer dispositivo', descricao: 'Aceda pelo telemóvel, tablet ou computador, com a mesma experiência.' },
  { icone: 'publicar', titulo: 'Publique e partilhe', descricao: 'Quem ensina pode publicar cursos e produtos e chegar a mais pessoas.' },
]
