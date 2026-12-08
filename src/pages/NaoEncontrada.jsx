import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'
import Frame from '../components/Frame.jsx'

export default function NaoEncontrada() {
  return (
    <div className="container" style={{ paddingTop: 'var(--esp-6)' }}>
      <Seo titulo="Página não encontrada" />
      <Frame style={{ textAlign: 'center' }}>
        <h1 className="titulo-cardapio" style={{ fontSize: 'var(--texto-xl)' }}>Página não encontrada</h1>
        <p style={{ margin: 'var(--esp-4) 0' }}>Esse endereço não existe — mas o forno continua aceso.</p>
        <Link to="/" style={{ fontWeight: 700, color: 'var(--cor-titulo)' }}>
          Voltar para o início
        </Link>
      </Frame>
    </div>
  )
}
