import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { categorias } from '../data/cardapio.js'

const CHAVE_STORAGE = 'paoepizzadotico:sacola:v1'

export const PASSO = { un: 1, kg: 0.5 }

// ---------- Índice do cardápio (id do item → dados atuais) ----------
// Usado para reconstruir a sacola salva com os preços atuais do cardapio.js.
const indice = new Map()
categorias.forEach((categoria) =>
  categoria.secoes.forEach((secao) =>
    secao.itens.forEach((item) => indice.set(item.id, { item, secao, categoria })),
  ),
)

/** Nome do item na sacola e na mensagem, ex.: "Filão Branco", "Focaccia Azeitonas verdes". */
export function montarRotulo(secao, item, formato, variacao) {
  const nome = item.nomeCurto ?? item.nome
  return [formato, secao.prefixo, nome, variacao].filter(Boolean).join(' ')
}

export const chaveDaLinha = (id, formato, variacao) => [id, formato ?? '', variacao ?? ''].join('|')

function criarLinha(id, formato, variacao, quantidade) {
  const ref = indice.get(id)
  if (!ref) return null
  const { item, secao, categoria } = ref
  return {
    chave: chaveDaLinha(id, formato, variacao),
    id,
    formato: formato ?? null,
    variacao: variacao ?? null,
    rotulo: montarRotulo(secao, item, formato, variacao),
    preco: item.preco,
    unidade: categoria.unidade,
    quantidade,
  }
}

// ---------- localStorage (sempre protegido: modo privado, cota cheia etc.) ----------
function carregar() {
  const vazio = { linhas: [], cliente: { nome: '', endereco: '', observacoes: '' } }
  try {
    const salvo = JSON.parse(window.localStorage.getItem(CHAVE_STORAGE))
    if (!salvo || !Array.isArray(salvo.linhas)) return vazio
    const linhas = salvo.linhas
      .map((l) => criarLinha(l.id, l.formato, l.variacao, Number(l.quantidade)))
      .filter((l) => l && l.quantidade > 0)
    return { linhas, cliente: { ...vazio.cliente, ...salvo.cliente } }
  } catch {
    return vazio
  }
}

function salvar(estado) {
  try {
    const linhas = estado.linhas.map(({ id, formato, variacao, quantidade }) => ({ id, formato, variacao, quantidade }))
    window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify({ linhas, cliente: estado.cliente }))
  } catch {
    // sem localStorage: a sacola segue funcionando só na memória
  }
}

// ---------- Reducer ----------
function reducer(estado, acao) {
  switch (acao.tipo) {
    case 'adicionar': {
      const { id, formato, variacao } = acao
      const chave = chaveDaLinha(id, formato, variacao)
      const existente = estado.linhas.find((l) => l.chave === chave)
      if (existente) return reducer(estado, { tipo: 'aumentar', chave })
      const nova = criarLinha(id, formato, variacao, 0)
      if (!nova) return estado
      nova.quantidade = PASSO[nova.unidade]
      return { ...estado, linhas: [...estado.linhas, nova] }
    }
    case 'aumentar':
      return {
        ...estado,
        linhas: estado.linhas.map((l) =>
          l.chave === acao.chave ? { ...l, quantidade: l.quantidade + PASSO[l.unidade] } : l,
        ),
      }
    case 'diminuir':
      return {
        ...estado,
        linhas: estado.linhas
          .map((l) => (l.chave === acao.chave ? { ...l, quantidade: l.quantidade - PASSO[l.unidade] } : l))
          .filter((l) => l.quantidade >= PASSO[l.unidade]),
      }
    case 'remover':
      return { ...estado, linhas: estado.linhas.filter((l) => l.chave !== acao.chave) }
    case 'limpar':
      return { ...estado, linhas: [] }
    case 'cliente':
      return { ...estado, cliente: { ...estado.cliente, [acao.campo]: acao.valor } }
    default:
      return estado
  }
}

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [estado, dispatch] = useReducer(reducer, undefined, carregar)
  const [aberta, setAberta] = useState(false)

  useEffect(() => salvar(estado), [estado])

  const abrir = useCallback(() => setAberta(true), [])
  const fechar = useCallback(() => setAberta(false), [])

  const valor = useMemo(() => {
    const quantidadeDe = (chave) => estado.linhas.find((l) => l.chave === chave)?.quantidade ?? 0
    return {
      linhas: estado.linhas,
      cliente: estado.cliente,
      // contador do ícone: pizzas contam por unidade, itens por kg contam 1 por linha
      totalItens: estado.linhas.reduce((n, l) => n + (l.unidade === 'kg' ? 1 : l.quantidade), 0),
      quantidadeDe,
      adicionar: (id, formato, variacao) => dispatch({ tipo: 'adicionar', id, formato, variacao }),
      aumentar: (chave) => dispatch({ tipo: 'aumentar', chave }),
      diminuir: (chave) => dispatch({ tipo: 'diminuir', chave }),
      remover: (chave) => dispatch({ tipo: 'remover', chave }),
      limpar: () => dispatch({ tipo: 'limpar' }),
      atualizarCliente: (campo, valor) => dispatch({ tipo: 'cliente', campo, valor }),
      aberta,
      abrir,
      fechar,
    }
  }, [estado, aberta, abrir, fechar])

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>
}

export function useCart() {
  const contexto = useContext(CartContext)
  if (!contexto) throw new Error('useCart precisa estar dentro de <CartProvider>')
  return contexto
}
