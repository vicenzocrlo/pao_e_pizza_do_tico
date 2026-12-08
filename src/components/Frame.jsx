import './Frame.css'

/**
 * Moldura dupla do cardápio impresso: borda externa de 2px + linha interna de 1px
 * desenhada com ::before, recuada alguns pixels. Um único elemento, sem imagem.
 */
export default function Frame({ as: Tag = 'div', className = '', children, ...resto }) {
  return (
    <Tag className={`moldura ${className}`} {...resto}>
      {children}
    </Tag>
  )
}
