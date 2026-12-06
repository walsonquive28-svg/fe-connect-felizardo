export default function Indicadores({ itens }: { itens: { rotulo: string; valor: string }[] }) {
  return (
    <dl className="dash-indicadores">
      {itens.map((i) => (
        <div key={i.rotulo} className="dash-bloco">
          <dt>{i.rotulo}</dt>
          <dd>{i.valor}</dd>
        </div>
      ))}
    </dl>
  )
}
