import Foto from './Foto.jsx'
import './PhotoStrip.css'

/** Faixa de fotos "impressas" no topo da categoria. No celular rola para o lado. */
export default function PhotoStrip({ fotos }) {
  if (!fotos?.length) return null
  return (
    <div className="faixa-fotos">
      <ul className="faixa-fotos__lista">
        {fotos.map((foto, i) => (
          <li key={foto.src} className="faixa-fotos__item">
            <Foto foto={foto} prioridade={i === 0} sizes="(min-width: 900px) 340px, 75vw" />
          </li>
        ))}
      </ul>
    </div>
  )
}
