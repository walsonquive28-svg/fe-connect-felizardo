export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

export const formatarPreco = (valor: number) =>
  `${new Intl.NumberFormat('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(valor)} MT`

export const formatarData = (iso: string) => iso.split('-').reverse().join('/')
