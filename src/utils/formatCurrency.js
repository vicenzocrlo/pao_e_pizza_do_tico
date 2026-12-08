const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const brlSemCentavos = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const kg = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

// O Intl separa "R$" do número com espaço inseparável; trocamos por espaço comum
// para a mensagem do WhatsApp e cópias de texto ficarem limpas.
const limpar = (texto) => texto.replace(/ /g, ' ')

/** R$ 67,00 — usado em subtotais, total e mensagem do WhatsApp. */
export function formatCurrency(valor) {
  return limpar(brl.format(valor))
}

/** R$ 67 — preço de cardápio, como no impresso (mostra centavos só se houver). */
export function formatPreco(valor) {
  return limpar(brlSemCentavos.format(valor))
}

/** 0,5 kg · 1 kg · 1,5 kg */
export function formatKg(quantidade) {
  return `${kg.format(quantidade)} kg`
}

/** "2x" para unidades, "1,5 kg" para peso. */
export function formatQuantidade(quantidade, unidade) {
  return unidade === 'kg' ? formatKg(quantidade) : `${quantidade}x`
}
