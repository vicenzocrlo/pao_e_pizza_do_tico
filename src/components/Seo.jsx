import { useEffect } from 'react'
import config from '../data/config.js'

function definirMeta(atributo, chave, conteudo) {
  let tag = document.head.querySelector(`meta[${atributo}="${chave}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(atributo, chave)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', conteudo)
}

/**
 * Título e descrição por página. As tags Open Graph "de verdade" (as que o WhatsApp lê)
 * estão fixas no index.html; aqui só mantemos tudo coerente para quem navega e para o Google.
 */
export default function Seo({ titulo, descricao }) {
  useEffect(() => {
    const tituloCompleto = titulo ? `${titulo} | ${config.nome}` : `${config.nome} — pães de fermentação natural e pizzas napolitanas`
    document.title = tituloCompleto
    definirMeta('property', 'og:title', tituloCompleto)
    const descricaoFinal = descricao ?? config.descricaoPadrao
    definirMeta('name', 'description', descricaoFinal)
    definirMeta('property', 'og:description', descricaoFinal)
  }, [titulo, descricao])
  return null
}
