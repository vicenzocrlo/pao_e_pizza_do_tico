import { Component } from 'react'
import config from '../data/config.js'
import { CHAVE_STORAGE } from '../context/sacola.js'
import Frame from './Frame.jsx'

export default class ErrorBoundary extends Component {
  state = { erro: null }

  static getDerivedStateFromError(erro) {
    return { erro }
  }

  componentDidCatch(erro, info) {
    console.error('Erro no site:', erro, info.componentStack)
  }

  recomecar = () => {
    try {
      window.localStorage.removeItem(CHAVE_STORAGE)
    } catch {
      // sem storage: só recarrega
    }
    window.location.assign('/')
  }

  render() {
    if (!this.state.erro) return this.props.children
    return (
      <main className="container erro-geral">
        <Frame className="erro-geral__moldura">
          <h1 className="titulo-cardapio">Ops, algo deu errado</h1>
          <p>Tente recarregar a página. Se não resolver, faça seu pedido direto pelo WhatsApp.</p>
          <div className="erro-geral__acoes">
            <button type="button" className="erro-geral__botao" onClick={this.recomecar}>
              Recarregar o site
            </button>
            <a className="erro-geral__botao" href={config.whatsapp.link} target="_blank" rel="noopener noreferrer">
              Pedir pelo WhatsApp {config.whatsapp.exibicao}
            </a>
          </div>
        </Frame>
      </main>
    )
  }
}
