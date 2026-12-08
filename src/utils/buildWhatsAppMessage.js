import config from '../data/config.js'
import { formatCurrency, formatQuantidade } from './formatCurrency.js'

export const subtotal = (item) => item.preco * item.quantidade

export function calcularTotais(itens) {
  const total = itens.reduce((soma, item) => soma + subtotal(item), 0)
  const temItensPorKg = itens.some((item) => item.unidade === 'kg')
  return { total, temItensPorKg }
}

/**
 * Monta o texto do pedido no formato combinado com o Tico.
 * Linhas de nome/endereço/observações só entram se preenchidas.
 */
export function buildWhatsAppMessage(itens, cliente = {}) {
  const pizzas = itens.filter((i) => i.unidade !== 'kg')
  const porKg = itens.filter((i) => i.unidade === 'kg')
  const { total, temItensPorKg } = calcularTotais(itens)

  const linhas = ['Olá! Gostaria de fazer um pedido:']

  if (pizzas.length) {
    linhas.push('', '🍕 Pizzas')
    pizzas.forEach((i) => {
      linhas.push(`- ${formatQuantidade(i.quantidade, i.unidade)} ${i.rotulo} — ${formatCurrency(subtotal(i))}`)
    })
  }

  if (porKg.length) {
    linhas.push('', '🥖 Encomenda — Pães, tortanos e focaccias (peso aproximado)')
    porKg.forEach((i) => {
      linhas.push(`- ${formatQuantidade(i.quantidade, i.unidade)} ${i.rotulo} — ~${formatCurrency(subtotal(i))}`)
    })
  }

  linhas.push('')
  linhas.push(temItensPorKg ? `Total estimado: ~${formatCurrency(total)}` : `Total: ${formatCurrency(total)}`)
  if (config.entrega.temEntrega) linhas.push(`Entrega: ${config.entrega.textoSacola}`)
  if (temItensPorKg) linhas.push('(valor final dos itens por kg conforme a pesagem)')

  const nome = cliente.nome?.trim()
  const endereco = cliente.endereco?.trim()
  const observacoes = cliente.observacoes?.trim()
  if (nome || endereco || observacoes) linhas.push('')
  if (nome) linhas.push(`Nome: ${nome}`)
  if (endereco) linhas.push(`Endereço de entrega: ${endereco}`)
  if (observacoes) linhas.push(`Observações: ${observacoes}`)

  return linhas.join('\n')
}

export function buildWhatsAppLink(itens, cliente) {
  return `${config.whatsapp.link}?text=${encodeURIComponent(buildWhatsAppMessage(itens, cliente))}`
}
