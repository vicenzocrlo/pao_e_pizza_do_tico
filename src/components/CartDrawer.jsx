import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import config from '../data/config.js'
import { categoriaPorSlug, ordemNavegacao } from '../data/cardapio.js'
import { useCart } from '../context/CartContext.jsx'
import { buildWhatsAppLink, subtotal } from '../utils/buildWhatsAppMessage.js'
import { LIMITES_CLIENTE } from '../context/sacola.js'
import { formatCurrency, formatPreco, formatPrecoKg } from '../utils/formatCurrency.js'
import Icone from './Icone.jsx'
import QuantityStepper from './QuantityStepper.jsx'
import ResumoPedido from './ResumoPedido.jsx'
import './CartDrawer.css'

const SELETOR_FOCAVEIS = 'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])'

function Linha({ linha }) {
  const { aumentar, diminuir, remover } = useCart()
  const porKg = linha.unidade === 'kg'
  return (
    <li className="sacola__linha">
      <div className="sacola__linha-topo">
        <p className="sacola__linha-nome">{linha.rotulo}</p>
        <button
          type="button"
          className="sacola__remover"
          onClick={() => remover(linha.chave)}
          aria-label={`Remover ${linha.rotulo} da sacola`}
        >
          <Icone nome="lixeira" tamanho={18} />
        </button>
      </div>
      <div className="sacola__linha-base">
        <QuantityStepper
          compacto
          quantidade={linha.quantidade}
          rotulo={linha.rotulo}
          onMais={() => aumentar(linha.chave)}
          onMenos={() => diminuir(linha.chave)}
        />
        <span className="sacola__linha-preco">
          <span className="sacola__linha-unitario">
            {porKg ? formatPrecoKg(linha.preco) : `${formatPreco(linha.preco)} cada`}
          </span>
          <strong>{porKg ? config.valorNaPesagem : formatCurrency(subtotal(linha))}</strong>
        </span>
      </div>
    </li>
  )
}

export default function CartDrawer() {
  const { linhas, cliente, atualizarCliente, aberta, fechar, limpar } = useCart()
  const [enviou, setEnviou] = useState(false)
  const refPainel = useRef(null)
  const refFechar = useRef(null)
  const refOrigem = useRef(null)

  const pizzas = linhas.filter((l) => l.unidade !== 'kg')
  const encomendas = linhas.filter((l) => l.unidade === 'kg')
  const vazia = linhas.length === 0

  // Abrir: guarda quem abriu, trava a rolagem do fundo e foca o botão de fechar.
  // Fechar: devolve o foco para quem abriu.
  useEffect(() => {
    if (!aberta) return
    refOrigem.current = document.activeElement
    document.body.classList.add('sem-rolagem')
    refFechar.current?.focus()
    return () => {
      document.body.classList.remove('sem-rolagem')
      // a barra "Ver sacola" some enquanto a sacola está aberta: aí o foco volta ao ícone do cabeçalho
      const origem = refOrigem.current
      if (origem && origem !== document.body && origem.isConnected) origem.focus()
      else document.querySelector('[data-abre-sacola]')?.focus()
    }
  }, [aberta])

  // Esc fecha; Tab fica preso dentro da sacola.
  useEffect(() => {
    if (!aberta) return
    const aoTeclar = (e) => {
      if (e.key === 'Escape') {
        fechar()
        return
      }
      if (e.key !== 'Tab' || !refPainel.current) return
      const focaveis = [...refPainel.current.querySelectorAll(SELETOR_FOCAVEIS)]
      if (!focaveis.length) return
      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primeiro.focus()
      }
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [aberta, fechar])

  return (
    <div className={`sacola ${aberta ? 'sacola--aberta' : ''}`} inert={!aberta}>
      <div className="sacola__fundo" onClick={fechar} aria-hidden="true" />
      <aside
        ref={refPainel}
        className="sacola__painel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sacola-titulo"
      >
        <header className="sacola__cabecalho">
          <h2 id="sacola-titulo" className="titulo-cardapio sacola__titulo">
            Sua sacola
          </h2>
          <button ref={refFechar} type="button" className="sacola__fechar" onClick={fechar} aria-label="Fechar sacola">
            <Icone nome="fechar" tamanho={24} />
          </button>
        </header>

        {vazia ? (
          <div className="sacola__vazia">
            <Icone nome="sacola" tamanho={48} />
            <p>Sua sacola está vazia.</p>
            <p className="sacola__vazia-dica">Escolha no cardápio:</p>
            <ul>
              {ordemNavegacao.map((slug) => {
                const c = categoriaPorSlug(slug)
                return (
                  <li key={slug}>
                    <Link to={c.rota} onClick={fechar}>
                      {c.menu}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : (
          <>
            <div className="sacola__rolagem">
              {pizzas.length > 0 && (
                <section aria-labelledby="sacola-pizzas">
                  <h3 id="sacola-pizzas" className="sacola__grupo">
                    Pizzas
                  </h3>
                  <ul>
                    {pizzas.map((l) => (
                      <Linha key={l.chave} linha={l} />
                    ))}
                  </ul>
                </section>
              )}

              {encomendas.length > 0 && (
                <section aria-labelledby="sacola-encomendas">
                  <h3 id="sacola-encomendas" className="sacola__grupo">
                    Encomenda — pães, tortanos e focaccias
                  </h3>
                  <p className="sacola__nota">Preço por kg: o valor final sai na pesagem.</p>
                  <ul>
                    {encomendas.map((l) => (
                      <Linha key={l.chave} linha={l} />
                    ))}
                  </ul>
                </section>
              )}

              <fieldset className="sacola__form">
                <legend className="sacola__grupo">Seus dados</legend>
                <label className="sacola__campo">
                  <span>
                    Nome <small>(recomendado)</small>
                  </span>
                  <input
                    type="text"
                    name="nome"
                    maxLength={LIMITES_CLIENTE.nome}
                    autoComplete="name"
                    value={cliente.nome}
                    onChange={(e) => atualizarCliente('nome', e.target.value)}
                  />
                </label>
                <label className="sacola__campo">
                  <span>
                    Endereço de entrega <small>(recomendado)</small>
                  </span>
                  <input
                    type="text"
                    name="endereco"
                    maxLength={LIMITES_CLIENTE.endereco}
                    autoComplete="street-address"
                    value={cliente.endereco}
                    onChange={(e) => atualizarCliente('endereco', e.target.value)}
                  />
                </label>
                <label className="sacola__campo">
                  <span>Observações</span>
                  <textarea
                    name="observacoes"
                    maxLength={LIMITES_CLIENTE.observacoes}
                    rows={3}
                    placeholder="Ex.: sem cebola, ponto de referência…"
                    value={cliente.observacoes}
                    onChange={(e) => atualizarCliente('observacoes', e.target.value)}
                  />
                </label>
              </fieldset>

              <ResumoPedido linhas={linhas} cliente={cliente} />
            </div>

            <footer className="sacola__rodape">
              <a
                className="sacola__enviar"
                href={buildWhatsAppLink(linhas, cliente)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setEnviou(true)}
              >
                <Icone nome="whatsapp" tamanho={24} />
                Enviar pedido pelo WhatsApp
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              {enviou && (
                <button
                  type="button"
                  className="sacola__limpar"
                  onClick={() => {
                    limpar()
                    setEnviou(false)
                  }}
                >
                  Já enviei — esvaziar a sacola
                </button>
              )}
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
