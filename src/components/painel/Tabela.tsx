import type { ReactNode } from 'react'

type Props = { legenda: string; colunas: string[]; linhas: { chave: string; celulas: ReactNode[] }[] }

// No telemóvel cada linha passa a cartão; data-rotulo mostra o nome da coluna.
export default function Tabela({ legenda, colunas, linhas }: Props) {
  return (
    <table className="dash-tabela">
      <caption>{legenda}</caption>
      <thead>
        <tr>{colunas.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
      </thead>
      <tbody>
        {linhas.map((l) => (
          <tr key={l.chave}>
            {l.celulas.map((celula, i) => <td key={colunas[i]} data-rotulo={colunas[i]}>{celula}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
