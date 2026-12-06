import type { AnchorHTMLAttributes } from 'react'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variante?: 'principal' | 'contorno'
}

export default function Botao({ variante = 'principal', className = '', ...props }: Props) {
  return (
    <a
      className={`botao botao-${variante} ${className}`}
      {...props}
    />
  )
}
