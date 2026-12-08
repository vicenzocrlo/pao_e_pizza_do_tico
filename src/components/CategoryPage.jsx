import { categoriaPorSlug } from '../data/cardapio.js'
import Seo from './Seo.jsx'
import Frame from './Frame.jsx'
import PhotoStrip from './PhotoStrip.jsx'
import CategoryHeader from './CategoryHeader.jsx'
import MenuSection from './MenuSection.jsx'
import MeioAMeio from './MeioAMeio.jsx'
import './CategoryPage.css'

/** Página de categoria inteira, montada a partir do cardapio.js. */
export default function CategoryPage({ slug }) {
  const categoria = categoriaPorSlug(slug)
  return (
    <div className="pagina-categoria container">
      <Seo titulo={categoria.seo.titulo} descricao={categoria.seo.descricao} />
      <PhotoStrip fotos={categoria.banner} />
      <Frame className="pagina-categoria__cardapio">
        <CategoryHeader categoria={categoria} />
        <hr className="separador" />
        {categoria.secoes.map((secao) => (
          <MenuSection key={secao.id} secao={secao} unidade={categoria.unidade} />
        ))}
        {categoria.meioAMeio && <MeioAMeio categoria={categoria} />}
      </Frame>
    </div>
  )
}
