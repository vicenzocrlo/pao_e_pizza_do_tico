import { useEffect, useRef } from 'react'
import { chaveDaLinha, montarRotulo, useCart } from '../context/CartContext.jsx'
import { formatCurrency, formatPreco } from '../utils/formatCurrency.js'
import Foto from './Foto.jsx'
import Icone from './Icone.jsx'
import QuantityStepper from './QuantityStepper.jsx'
import './MenuItem.css'

/** Todas as combinações que o cliente pode pedir: formato (Filão/Redondo) × variação (preta/verde). */
function listarVariantes(secao, item) {
  const formatos = secao.formatos ?? [null]
  const variacoes = item.variacoes ?? [null]
  return formatos.flatMap((formato) =>
    variacoes.map((variacao) => ({
      formato,
      variacao,
      // texto curto do botão quando há escolha: "Filão", "preta"
      escolha: [formato, variacao].filter(Boolean).join(' '),
    })),
  )
}

function ControleVariante({ item, secao, unidade, variante }) {
  const { quantidadeDe, adicionar, aumentar, diminuir } = useCart()
  const chave = chaveDaLinha(item.id, variante.formato, variante.variacao)
  const quantidade = quantidadeDe(chave)
  const rotulo = montarRotulo(secao, item, variante.formato, variante.variacao) || item.nome

  // O botão "Adicionar" vira o seletor (e vice-versa): leva o foco junto para não se perder.
  const refAdicionar = useRef(null)
  const refMais = useRef(null)
  const focoPendente = useRef(null)
  useEffect(() => {
    if (focoPendente.current === 'mais' && quantidade > 0) refMais.current?.focus()
    if (focoPendente.current === 'adicionar' && quantidade === 0) refAdicionar.current?.focus()
    focoPendente.current = null
  }, [quantidade])

  if (quantidade === 0) {
    return (
      <button
        type="button"
        ref={refAdicionar}
        className="item__adicionar"
        onClick={() => {
          focoPendente.current = 'mais'
          adicionar(item.id, variante.formato, variante.variacao)
        }}
        aria-label={`Adicionar ${rotulo} à sacola`}
      >
        <Icone nome="mais" tamanho={16} />
        {variante.escolha ? <span className="item__escolha">{variante.escolha}</span> : 'Adicionar'}
      </button>
    )
  }

  const valor = item.preco * quantidade
  return (
    <div className="item__no-pedido">
      {variante.escolha && <span className="item__escolha item__escolha--rotulo">{variante.escolha}</span>}
      <QuantityStepper
        ref={refMais}
        quantidade={quantidade}
        unidade={unidade}
        rotulo={rotulo}
        onMais={() => aumentar(chave)}
        onMenos={() => {
          focoPendente.current = 'adicionar'
          diminuir(chave)
        }}
      />
      <span className="item__subtotal">
        {unidade === 'kg' ? `~${formatCurrency(valor)}` : formatCurrency(valor)}
        {unidade === 'kg' && <span className="sr-only"> (estimativa)</span>}
      </span>
    </div>
  )
}

export default function MenuItem({ item, secao, unidade }) {
  const variantes = listarVariantes(secao, item)
  return (
    <li className="item">
      <div className="item__corpo">
        <div className="item__linha">
          <h3 className="item__nome">{item.nome}</h3>
          <span className="item__leader" aria-hidden="true" />
          <p className="item__preco">
            {formatPreco(item.preco)}
            {unidade === 'kg' && (
              <>
                <span className="item__unidade" aria-hidden="true">
                  {' '}
                  /kg
                </span>
                <span className="sr-only"> por quilo</span>
              </>
            )}
          </p>
        </div>
        {item.foto && (
          <span className="item__foto">
            <Foto foto={item.foto} sizes="80px" />
          </span>
        )}
        {item.descricao && <p className="item__descricao">{item.descricao}</p>}
        <div className="item__acoes">
          {variantes.map((v) => (
            <ControleVariante key={v.escolha || 'unica'} item={item} secao={secao} unidade={unidade} variante={v} />
          ))}
        </div>
      </div>
    </li>
  )
}
