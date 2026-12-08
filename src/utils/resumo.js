/*
 * Modelo do "Resumo do pedido": o que mostrar, sem dizer como.
 * Usado pelo cartão da sacola (ResumoPedido.jsx) e pelo PDF (pdfResumo.js),
 * para os dois mostrarem sempre a mesma coisa.
 */
import config from '../data/config.js'
import { calcularTotais, subtotal } from './buildWhatsAppMessage.js'
import { formatCurrency, formatPrecoKg, formatQuantidade } from './formatCurrency.js'

export function montarResumo(linhas) {
  const pizzas = linhas.filter((l) => l.unidade !== 'kg')
  const porKg = linhas.filter((l) => l.unidade === 'kg')
  const { totalPizzas, temPizzas, temItensPorKg } = calcularTotais(linhas)
  const nomeItem = (l) => `${formatQuantidade(l.quantidade)} ${l.rotulo}`

  const grupos = []
  if (temPizzas) {
    grupos.push({
      titulo: 'Pizzas',
      itens: pizzas.map((l) => ({ chave: l.chave, esquerda: nomeItem(l), direita: formatCurrency(subtotal(l)) })),
    })
  }
  if (temItensPorKg) {
    grupos.push({
      titulo: 'Encomenda — pães, tortanos e focaccias',
      itens: porKg.map((l) => ({ chave: l.chave, esquerda: nomeItem(l), direita: formatPrecoKg(l.preco) })),
    })
  }

  const totais = []
  if (config.entrega.temEntrega) totais.push({ esquerda: 'Entrega', direita: config.entrega.textoSacola })
  if (temPizzas && temItensPorKg) {
    totais.push({ esquerda: 'Total das pizzas', direita: formatCurrency(totalPizzas), destaque: true })
    totais.push({ esquerda: 'Encomenda', direita: config.valorNaPesagem })
  } else {
    totais.push({
      esquerda: 'Total',
      direita: temPizzas ? formatCurrency(totalPizzas) : config.valorNaPesagem,
      destaque: true,
    })
  }

  return {
    grupos,
    totais,
    notaPesagem: temItensPorKg
      ? 'Os itens por kg são pesados na hora: a gente te passa o valor final pelo WhatsApp.'
      : null,
  }
}
