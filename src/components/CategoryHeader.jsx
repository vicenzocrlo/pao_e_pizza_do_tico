import config from '../data/config.js'
import WhatsAppButton from './WhatsAppButton.jsx'
import './CategoryHeader.css'

/** Topo da categoria no estilo do cardápio: título em caixa alta, apresentação, aviso e pílula. */
export default function CategoryHeader({ categoria }) {
  const aviso = config.avisos[categoria.slug]
  return (
    <header className="cabecalho-categoria">
      <h1 className="titulo-cardapio cabecalho-categoria__titulo">
        {categoria.titulo}
        {categoria.subtitulo && <span className="cabecalho-categoria__subtitulo">{categoria.subtitulo}</span>}
      </h1>
      {categoria.intro && <p className="cabecalho-categoria__intro">{categoria.intro}</p>}

      {aviso && (
        <p className="cabecalho-categoria__aviso">
          <span aria-hidden="true">✦</span> {aviso} <span aria-hidden="true">✦</span>
        </p>
      )}

      {categoria.unidade === 'kg' && <p className="cabecalho-categoria__nota">{config.notaPeso}</p>}

      {categoria.meioAMeio && (
        <a className="cabecalho-categoria__meia" href="#meio-a-meio">
          {config.meioAMeio.chamada}: <strong>monte a sua</strong> →
        </a>
      )}

      <WhatsAppButton />
    </header>
  )
}
