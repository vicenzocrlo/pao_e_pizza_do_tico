/*
 * Lógica pura da sacola: sem React e sem localStorage, para poder ser testada com `node --test`.
 */
import { categorias } from '../data/cardapio.js'
import { limparTexto } from '../utils/texto.js'

export const CHAVE_STORAGE = 'paoepizzadotico:sacola:v1'
export const QTD_MAX = 99
export const LIMITES_CLIENTE = { nome: 80, endereco: 200, observacoes: 500 }

export const clienteVazio = () => ({ nome: '', endereco: '', observacoes: '' })
export const estadoVazio = () => ({ linhas: [], cliente: clienteVazio() })

// ---------- Índice do cardápio (id do item → dados atuais) ----------
const indice = new Map()
categorias.forEach((categoria) =>
  categoria.secoes.forEach((secao) =>
    secao.itens.forEach((item) => indice.set(item.id, { item, secao, categoria })),
  ),
)

// ---------- Meio a meio ----------
// Linha especial: id fixo + `metades` com os ids dos dois sabores. Valor = metade mais cara.
export const ID_MEIO_A_MEIO = 'meio-a-meio'

// Sabores que podem virar metade, na ordem do cardápio (a ordem define como o par é guardado).
const metadesPossiveis = new Map()
categorias
  .filter((c) => c.meioAMeio)
  .forEach((categoria) =>
    categoria.secoes.forEach((secao) =>
      secao.itens.forEach((item) => metadesPossiveis.set(item.id, { item, categoria, ordem: metadesPossiveis.size })),
    ),
  )

/** Sabores disponíveis para meio a meio (para montar os seletores). */
export const saboresMeioAMeio = () => [...metadesPossiveis.values()].map(({ item }) => item)

/** Nome do item na sacola e na mensagem, ex.: "Filão Branco", "Focaccia Azeitonas verdes". */
export function montarRotulo(secao, item, formato, variacao) {
  const nome = item.nomeCurto ?? item.nome
  return [formato, secao.prefixo, nome, variacao].filter(Boolean).join(' ')
}

export const chaveDaLinha = (id, formato, variacao) => [id, formato ?? '', variacao ?? ''].join('|')

/** Quantidade inteira entre 1 e QTD_MAX; null se for inválida (NaN, Infinity, zero, negativa). */
export function normalizarQuantidade(valor) {
  const q = Math.ceil(Number(valor)) // ceil: versões antigas guardavam 0,5 kg
  return Number.isFinite(q) && q >= 1 ? Math.min(q, QTD_MAX) : null
}

/** Monta a linha a partir do cardapio.js atual. Devolve null se id, formato ou variação não existirem. */
export function criarLinha(id, formato = null, variacao = null, quantidade = 1) {
  const ref = indice.get(id)
  if (!ref) return null
  const { item, secao, categoria } = ref
  const formatoOk = secao.formatos ? secao.formatos.includes(formato) : formato === null
  const variacaoOk = item.variacoes ? item.variacoes.includes(variacao) : variacao === null
  if (!formatoOk || !variacaoOk) return null
  return {
    chave: chaveDaLinha(id, formato, variacao),
    id,
    formato,
    variacao,
    rotulo: montarRotulo(secao, item, formato, variacao),
    preco: item.preco,
    unidade: categoria.unidade,
    quantidade,
  }
}

/**
 * Linha de pizza meio a meio. Devolve null se não forem exatamente dois sabores diferentes,
 * ambos de uma categoria com `meioAMeio`. A ordem dos sabores não importa: "Atum + Margherita"
 * e "Margherita + Atum" viram a mesma linha.
 */
export function criarLinhaMeia(metades, quantidade = 1) {
  if (!Array.isArray(metades) || metades.length !== 2) return null
  const [a, b] = metades.map((id) => metadesPossiveis.get(id))
  if (!a || !b || a === b || a.categoria !== b.categoria) return null
  const [m1, m2] = a.ordem < b.ordem ? [a, b] : [b, a]
  return {
    chave: [ID_MEIO_A_MEIO, m1.item.id, m2.item.id].join('|'),
    id: ID_MEIO_A_MEIO,
    metades: [m1.item.id, m2.item.id],
    formato: null,
    variacao: null,
    rotulo: `${m1.item.nome} / ${m2.item.nome}`, // na mensagem do WhatsApp ganha o prefixo "Meio a meio:"
    preco: Math.max(m1.item.preco, m2.item.preco),
    unidade: m1.categoria.unidade,
    quantidade,
  }
}

/** Reconstrói o estado a partir do texto salvo. Nunca lança erro: o que não for válido é descartado. */
export function carregarDe(texto) {
  let salvo
  try {
    salvo = JSON.parse(texto)
  } catch {
    return estadoVazio()
  }
  if (!salvo || typeof salvo !== 'object') return estadoVazio()

  const porChave = new Map()
  for (const l of Array.isArray(salvo.linhas) ? salvo.linhas : []) {
    if (!l || typeof l !== 'object') continue
    const quantidade = normalizarQuantidade(l.quantidade)
    if (quantidade === null) continue
    const linha =
      l.id === ID_MEIO_A_MEIO
        ? criarLinhaMeia(l.metades, quantidade)
        : criarLinha(l.id, l.formato ?? null, l.variacao ?? null, quantidade)
    if (!linha) continue
    const existente = porChave.get(linha.chave)
    if (existente) existente.quantidade = Math.min(existente.quantidade + quantidade, QTD_MAX)
    else porChave.set(linha.chave, linha)
  }

  const c = salvo.cliente && typeof salvo.cliente === 'object' ? salvo.cliente : {}
  const cliente = clienteVazio()
  for (const [campo, max] of Object.entries(LIMITES_CLIENTE)) cliente[campo] = limparTexto(c[campo], max)

  return { linhas: [...porChave.values()], cliente }
}

/** O que vai para o localStorage: só o necessário, preço e nome vêm sempre do cardapio.js. */
export function serializar(estado) {
  const linhas = estado.linhas.map(({ id, metades, formato, variacao, quantidade }) =>
    metades ? { id, metades, quantidade } : { id, formato, variacao, quantidade },
  )
  return JSON.stringify({ linhas, cliente: estado.cliente })
}

export function reducer(estado, acao) {
  switch (acao.tipo) {
    case 'adicionar': {
      const chave = chaveDaLinha(acao.id, acao.formato, acao.variacao)
      if (estado.linhas.some((l) => l.chave === chave)) return reducer(estado, { tipo: 'aumentar', chave })
      const nova = criarLinha(acao.id, acao.formato ?? null, acao.variacao ?? null, 1)
      return nova ? { ...estado, linhas: [...estado.linhas, nova] } : estado
    }
    case 'adicionarMeia': {
      const nova = criarLinhaMeia(acao.metades, 1)
      if (!nova) return estado
      if (estado.linhas.some((l) => l.chave === nova.chave)) return reducer(estado, { tipo: 'aumentar', chave: nova.chave })
      return { ...estado, linhas: [...estado.linhas, nova] }
    }
    case 'aumentar':
      return {
        ...estado,
        linhas: estado.linhas.map((l) =>
          l.chave === acao.chave ? { ...l, quantidade: Math.min(l.quantidade + 1, QTD_MAX) } : l,
        ),
      }
    case 'diminuir':
      return {
        ...estado,
        linhas: estado.linhas
          .map((l) => (l.chave === acao.chave ? { ...l, quantidade: l.quantidade - 1 } : l))
          .filter((l) => l.quantidade >= 1),
      }
    case 'remover':
      return { ...estado, linhas: estado.linhas.filter((l) => l.chave !== acao.chave) }
    case 'limpar':
      return { ...estado, linhas: [] }
    case 'cliente': {
      if (!Object.hasOwn(LIMITES_CLIENTE, acao.campo)) return estado
      const valor = limparTexto(acao.valor, LIMITES_CLIENTE[acao.campo])
      return { ...estado, cliente: { ...estado.cliente, [acao.campo]: valor } }
    }
    default:
      return estado
  }
}
