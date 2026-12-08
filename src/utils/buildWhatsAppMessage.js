import config from '../data/config.js'
import { formatCurrency, formatPrecoKg, formatQuantidade } from './formatCurrency.js'
import { limparTexto } from './texto.js'

/** Subtotal só existe para itens com preço fechado (pizzas). Itens por kg: null, o valor sai na pesagem. */
export const subtotal = (item) => (item.unidade === 'kg' ? null : item.preco * item.quantidade)

export function calcularTotais(itens) {
  const pizzas = itens.filter((i) => i.unidade !== 'kg')
  return {
    totalPizzas: pizzas.reduce((soma, i) => soma + subtotal(i), 0),
    temPizzas: pizzas.length > 0,
    temItensPorKg: itens.some((i) => i.unidade === 'kg'),
  }
}

/**
 * Mensagem que chega para o Tico no WhatsApp. Ordem pensada para quem recebe:
 * dados do cliente → itens → totais → pagamento.
 * Linhas de nome/endereço/observações só entram se preenchidas.
 */
export function buildWhatsAppMessage(itens, cliente = {}) {
  const pizzas = itens.filter((i) => i.unidade !== 'kg')
  const porKg = itens.filter((i) => i.unidade === 'kg')
  const { totalPizzas, temPizzas, temItensPorKg } = calcularTotais(itens)

  const linhas = ['Olá! Gostaria de fazer um pedido:']

  const dados = [
    ['Nome', limparTexto(cliente.nome, 80).trim()],
    ['Endereço de entrega', limparTexto(cliente.endereco, 200).trim()],
    ['Observações', limparTexto(cliente.observacoes, 500).trim()],
  ].filter(([, valor]) => valor)
  if (dados.length) {
    linhas.push('')
    dados.forEach(([rotulo, valor]) => linhas.push(`${rotulo}: ${valor}`))
  }

  if (pizzas.length) {
    linhas.push('', 'Pizzas')
    pizzas.forEach((i) => {
      const nome = i.metades ? `Meio a meio: ${i.rotulo}` : i.rotulo // deixa claro para quem recebe
      linhas.push(`* ${formatQuantidade(i.quantidade)} ${nome} — ${formatCurrency(subtotal(i))}`)
    })
  }

  if (porKg.length) {
    linhas.push('', 'Encomenda — Pães, tortanos e focaccias')
    porKg.forEach((i) => {
      linhas.push(`* ${formatQuantidade(i.quantidade)} ${i.rotulo} — ${formatPrecoKg(i.preco)}`)
    })
  }

  linhas.push('')
  if (temPizzas && temItensPorKg) {
    linhas.push(`Total das pizzas: ${formatCurrency(totalPizzas)}`)
    linhas.push(`Encomenda: valor ${config.valorNaPesagem}`)
  } else if (temPizzas) {
    linhas.push(`Total: ${formatCurrency(totalPizzas)}`)
  } else {
    linhas.push(`Total: valor ${config.valorNaPesagem}`)
  }
  linhas.push(`Pagamento: ${config.pagamento.mensagem}`)

  return linhas.join('\n')
}

export function buildWhatsAppLink(itens, cliente) {
  return `${config.whatsapp.link}?text=${encodeURIComponent(buildWhatsAppMessage(itens, cliente))}`
}
