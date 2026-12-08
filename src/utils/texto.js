/*
 * Limpeza de texto livre digitado pelo cliente (ou lido do localStorage).
 * - descarta tudo que não for string
 * - remove "metades de emoji" soltas, que fazem o encodeURIComponent lançar URIError
 * - remove caracteres de controle (mantém quebra de linha e tab)
 * - corta no limite contando por caractere real, sem partir emoji ao meio
 */
const ehMetadeSolta = (c) => c.length === 1 && /[\uD800-\uDFFF]/.test(c)

export function limparTexto(valor, max) {
  if (typeof valor !== 'string') return ''
  return Array.from(valor) // separa por caractere real: um emoji inteiro é um item só
    .filter((c) => !ehMetadeSolta(c))
    .slice(0, max)
    .join('')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
}
