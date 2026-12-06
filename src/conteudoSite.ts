// Conteúdo da página inicial editável no painel do administrador.
// DEMONSTRAÇÃO: fica no localStorage, ou seja, só muda no navegador de quem editou.
// Para valer para todos os visitantes, guarde isto numa tabela do Supabase (escrita só para admin, via RLS).
import { oferecemos, perguntas } from './data'

export type ConteudoSite = {
  titulo: string
  descricao: string
  oferecemos: { icone: string; titulo: string; descricao: string }[]
  perguntas: { pergunta: string; resposta: string }[]
}

export const conteudoOriginal: ConteudoSite = {
  titulo: 'Conhecimento excelente movido pela fé',
  descricao: 'Cursos para fortalecer seu conhecimento e desenvolver novos talentos, no seu ritmo.',
  oferecemos,
  perguntas,
}

const CHAVE = 'fe-connect-conteudo-site'

export function lerConteudo(): ConteudoSite {
  try {
    const guardado = JSON.parse(window.localStorage.getItem(CHAVE) ?? 'null')
    return guardado && Array.isArray(guardado.oferecemos) && Array.isArray(guardado.perguntas)
      ? { ...conteudoOriginal, ...guardado }
      : conteudoOriginal
  } catch {
    return conteudoOriginal
  }
}

/** Devolve false se o navegador não permitir guardar. null repõe o conteúdo original. */
export function guardarConteudo(conteudo: ConteudoSite | null) {
  try {
    if (conteudo) window.localStorage.setItem(CHAVE, JSON.stringify(conteudo))
    else window.localStorage.removeItem(CHAVE)
    return true
  } catch {
    return false
  }
}
