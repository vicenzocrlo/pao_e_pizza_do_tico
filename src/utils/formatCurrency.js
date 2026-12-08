const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const brlSemCentavos = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

// O Intl separa "R$" do número com espaço inseparável; trocamos por espaço comum
// para a mensagem do WhatsApp e cópias de texto ficarem limpas.
const limpar = (texto) => texto.replace(/[\u00a0\u202f]/g, ' ')

/** R$ 67,00 — usado em subtotais, total e mensagem do WhatsApp. */
export function formatCurrency(valor) {
  return limpar(brl.format(valor))
}

/** R$ 67 — preço de cardápio, como no impresso (mostra centavos só se houver). */
export function formatPreco(valor) {
  return limpar(brlSemCentavos.format(valor))
}

/** "2x" — quantidade em unidades (pizzas, pães, focaccias e tortanos). */
export function formatQuantidade(quantidade) {
  return `${quantidade}x`
}

/** "R$ 31/kg" — preço de cardápio de item vendido por peso. */
export function formatPrecoKg(valor) {
  return `${formatPreco(valor)}/kg`
}
