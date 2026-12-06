export default function Logotipo() {
  return (
    <span className="logotipo" role="img" aria-label="Fé Connect">
      <svg className="logotipo-simbolo" viewBox="4 0 112 139" aria-hidden="true">
        {/* Cruz */}
        <path d="M52 6H68V30H90V46H68V92H52V46H30V30H52Z" fill="currentColor" />
        {/* Livro aberto */}
        <path
          className="logotipo-azul"
          d="M57 102C42 90 24 90 6 96V128C24 122 42 123 57 134ZM63 102C78 90 96 90 114 96V128C96 122 78 123 63 134Z"
          fill="currentColor"
        />
      </svg>
      <span className="logotipo-nome" aria-hidden="true">
        Fé Connect
      </span>
    </span>
  )
}
