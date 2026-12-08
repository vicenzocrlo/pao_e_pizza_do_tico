import config from '../data/config.js'
import Icone from './Icone.jsx'
import './WhatsAppButton.css'

/**
 * variante="pilula"     → pílula verde com o número, como no cardápio impresso
 * variante="flutuante"  → botão redondo fixo no canto da tela (todas as páginas)
 */
export default function WhatsAppButton({ variante = 'pilula', texto }) {
  if (variante === 'flutuante') {
    return (
      <a
        className="whatsapp-flutuante"
        href={config.whatsapp.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Conversar no WhatsApp: ${config.whatsapp.exibicao} (abre em nova aba)`}
      >
        <Icone nome="whatsapp" tamanho={32} />
      </a>
    )
  }

  return (
    <a className="whatsapp-pilula" href={config.whatsapp.link} target="_blank" rel="noopener noreferrer">
      <span className="whatsapp-pilula__icone">
        <Icone nome="whatsapp" tamanho={22} />
      </span>
      <span>{texto ?? config.whatsapp.exibicao}</span>
      <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
    </a>
  )
}
