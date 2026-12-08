import { useEffect, useRef, useState } from 'react'
import config from '../data/config.js'
import { calcularTotais, subtotal } from '../utils/buildWhatsAppMessage.js'
import { formatCurrency, formatPrecoKg, formatQuantidade } from '../utils/formatCurrency.js'
import './ResumoPedido.css'

function Linha({ esquerda, direita, destaque = false }) {
  return (
    <div className={`resumo__linha ${destaque ? 'resumo__linha--destaque' : ''}`}>
      <dt>{esquerda}</dt>
      <dd>{direita}</dd>
    </div>
  )
}

function ChavePix() {
  const { tipo, chave, chaveExibicao, recebedor } = config.pagamento.pix
  const [copiado, setCopiado] = useState(false)
  const refChave = useRef(null)
  const refTimer = useRef(null)
  useEffect(() => () => clearTimeout(refTimer.current), [])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(chave)
      setCopiado(true)
      clearTimeout(refTimer.current)
      refTimer.current = setTimeout(() => setCopiado(false), 2500)
    } catch {
      // sem acesso à área de transferência: seleciona a chave para o cliente copiar na mão
      const selecao = window.getSelection()
      const intervalo = document.createRange()
      intervalo.selectNodeContents(refChave.current)
      selecao.removeAllRanges()
      selecao.addRange(intervalo)
    }
  }

  return (
    <div className="resumo__pix">
      <p className="resumo__pix-rotulo">Chave Pix{tipo ? ` (${tipo})` : ''}</p>
      <div className="resumo__pix-linha">
        <code ref={refChave} className="resumo__pix-chave">
          {chaveExibicao || chave}
        </code>
        <button type="button" className="resumo__copiar" onClick={copiar}>
          {copiado ? 'Copiada!' : 'Copiar'}
          <span className="sr-only"> chave Pix</span>
        </button>
      </div>
      {recebedor && <p className="resumo__pix-recebedor">Em nome de {recebedor}</p>}
      <p className="sr-only" aria-live="polite">
        {copiado ? 'Chave Pix copiada' : ''}
      </p>
    </div>
  )
}

/** Resumo do pedido em cartão estilo cardápio, logo acima do botão de enviar. */
export default function ResumoPedido({ linhas }) {
  const pizzas = linhas.filter((l) => l.unidade !== 'kg')
  const porKg = linhas.filter((l) => l.unidade === 'kg')
  const { totalPizzas, temPizzas, temItensPorKg } = calcularTotais(linhas)

  return (
    <section className="resumo" aria-labelledby="resumo-titulo">
      <h3 id="resumo-titulo" className="titulo-cardapio resumo__titulo">
        Resumo do pedido
      </h3>

      {temPizzas && (
        <>
          <p className="resumo__grupo">Pizzas</p>
          <dl className="resumo__lista">
            {pizzas.map((l) => (
              <Linha key={l.chave} esquerda={`${formatQuantidade(l.quantidade)} ${l.rotulo}`} direita={formatCurrency(subtotal(l))} />
            ))}
          </dl>
        </>
      )}

      {temItensPorKg && (
        <>
          <p className="resumo__grupo">Encomenda — pães, tortanos e focaccias</p>
          <dl className="resumo__lista">
            {porKg.map((l) => (
              <Linha key={l.chave} esquerda={`${formatQuantidade(l.quantidade)} ${l.rotulo}`} direita={formatPrecoKg(l.preco)} />
            ))}
          </dl>
        </>
      )}

      <dl className="resumo__lista resumo__totais">
        {config.entrega.temEntrega && <Linha esquerda="Entrega" direita={config.entrega.textoSacola} />}
        {temPizzas && temItensPorKg ? (
          <>
            <Linha destaque esquerda="Total das pizzas" direita={formatCurrency(totalPizzas)} />
            <Linha esquerda="Encomenda" direita={config.valorNaPesagem} />
          </>
        ) : (
          <Linha destaque esquerda="Total" direita={temPizzas ? formatCurrency(totalPizzas) : config.valorNaPesagem} />
        )}
      </dl>
      {temItensPorKg && (
        <p className="resumo__nota">
          Os itens por kg são pesados na hora: a gente te passa o valor final pelo WhatsApp.
        </p>
      )}

      <div className="resumo__pagamento">
        <p className="resumo__aviso">{config.pagamento.aviso}</p>
        <ChavePix />
        <p className="resumo__quando">{config.pagamento.quando}</p>
      </div>
    </section>
  )
}
