/**
 * Foto do cardápio com dimensões reais (evita o layout pular) e lazy loading por padrão.
 * `prioridade` = foto do topo da página: carrega na hora.
 */
export default function Foto({ foto, className, prioridade = false, sizes, alt }) {
  return (
    <img
      className={className}
      src={foto.src}
      width={foto.largura}
      height={foto.altura}
      alt={alt ?? foto.alt}
      loading={prioridade ? 'eager' : 'lazy'}
      fetchPriority={prioridade ? 'high' : undefined}
      decoding="async"
      sizes={sizes}
    />
  )
}
