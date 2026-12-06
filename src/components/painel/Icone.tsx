import type { ReactNode } from 'react'

const desenhos = {
  inicio: <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  cursos: <path d="M2 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-2H2zM22 4h-7a3 3 0 0 0-3 3v13a3 3 0 0 1 3-2h7z" />,
  alunos: <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14.5a7 7 0 0 1 4 6.5" />,
  pagamentos: <path d="M3 5h18v14H3zM3 10h18M7 15h4" />,
  marketplace: <path d="M3 9h18l-1 12H4L3 9zM8 9V6a4 4 0 0 1 8 0v3M9 13h.01M15 13h.01" />,
  video: <path d="M4 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM18 10l4-3v10l-4-3" />,
  definicoes: <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M16 4v4M10 10v4M18 16v4" />,
  formacao: <path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />,
  pagina: <path d="M3 4h18v16H3zM3 9h18M9 9v11" />,
  sair: <path d="M9 4H4v16h5M16 8l4 4-4 4M20 12H9" />,
} satisfies Record<string, ReactNode>

export type NomeIcone = keyof typeof desenhos

export default function Icone({ nome }: { nome: NomeIcone }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {desenhos[nome]}
    </svg>
  )
}
