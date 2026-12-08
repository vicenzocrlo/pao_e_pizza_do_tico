import { Link } from 'react-router-dom'
import Foto from './Foto.jsx'
import Icone from './Icone.jsx'
import './CategoryCard.css'

export default function CategoryCard({ categoria, indice = 0 }) {
  return (
    <Link to={categoria.rota} className={`cartao-categoria cartao-categoria--${indice % 2 ? 'dir' : 'esq'}`}>
      <span className="cartao-categoria__foto">
        <Foto foto={categoria.capa} />
      </span>
      <span className="cartao-categoria__texto">
        <span className="cartao-categoria__titulo">{categoria.menu}</span>
        <span className="cartao-categoria__chamada">{categoria.chamada}</span>
        <span className="cartao-categoria__ver">
          Ver cardápio <Icone nome="seta" tamanho={18} />
        </span>
      </span>
    </Link>
  )
}
