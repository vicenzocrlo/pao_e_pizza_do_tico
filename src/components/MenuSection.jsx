import MenuItem from './MenuItem.jsx'
import './MenuSection.css'

export default function MenuSection({ secao, unidade }) {
  const idTitulo = `secao-${secao.id}`
  return (
    <section className="secao-cardapio" aria-labelledby={secao.titulo ? idTitulo : undefined}>
      {secao.titulo && (
        <h2 id={idTitulo} className="titulo-cardapio secao-cardapio__titulo">
          {secao.titulo}
          {unidade === 'kg' && <span className="secao-cardapio__unidade"> — preço do kg</span>}
        </h2>
      )}
      <ul className="secao-cardapio__lista">
        {secao.itens.map((item) => (
          <MenuItem key={item.id} item={item} secao={secao} unidade={unidade} />
        ))}
      </ul>
    </section>
  )
}
