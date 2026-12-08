import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { CHAVE_STORAGE, carregarDe, estadoVazio, reducer, serializar } from './sacola.js'

// Os componentes continuam importando estes dois daqui.
export { chaveDaLinha, montarRotulo } from './sacola.js'

// ---------- localStorage (sempre protegido: modo privado, cota cheia etc.) ----------
function carregar() {
  try {
    return carregarDe(window.localStorage.getItem(CHAVE_STORAGE))
  } catch {
    return estadoVazio()
  }
}

function salvar(estado) {
  try {
    window.localStorage.setItem(CHAVE_STORAGE, serializar(estado))
  } catch {
    // sem localStorage: a sacola segue funcionando só na memória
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
      totalItens: estado.linhas.reduce((n, l) => n + l.quantidade, 0),
      quantidadeDe,
      adicionar: (id, formato, variacao) => dispatch({ tipo: 'adicionar', id, formato, variacao }),
      adicionarMeia: (metades) => dispatch({ tipo: 'adicionarMeia', metades }),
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
