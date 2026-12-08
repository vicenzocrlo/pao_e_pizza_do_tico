import { useState } from 'react'
import config from '../data/config.js'
import { useCart } from '../context/CartContext.jsx'
import { criarLinhaMeia } from '../context/sacola.js'
import { formatCurrency, formatPreco } from '../utils/formatCurrency.js'
import Icone from './Icone.jsx'
import './MeioAMeio.css'

/** Montador de pizza meio a meio: dois sabores da categoria; o valor é o da metade mais cara. */
export default function MeioAMeio({ categoria }) {
  const { adicionarMeia, quantidadeDe } = useCart()
  const [metade1, setMetade1] = useState('')
  const [metade2, setMetade2] = useState('')

  const sabores = categoria.secoes.flatMap((s) => s.itens)
  const sabor1 = sabores.find((s) => s.id === metade1)
  const sabor2 = sabores.find((s) => s.id === metade2)
  const linha = sabor1 && sabor2 ? criarLinhaMeia([metade1, metade2]) : null
  const naSacola = linha ? quantidadeDe(linha.chave) : 0
  const maisCara = linha ? (sabor1.preco >= sabor2.preco ? sabor1 : sabor2) : null

  // cada seletor esconde o sabor já escolhido no outro: não dá para montar "Atum / Atum"
  const opcoes = (outro) =>
    sabores
      .filter((s) => s.id !== outro)
      .map((s) => (
        <option key={s.id} value={s.id}>
          {s.nome} — {formatPreco(s.preco)}
        </option>
      ))

  return (
    <section id="meio-a-meio" className="meia" aria-labelledby="meia-titulo">
      <h2 id="meia-titulo" className="titulo-cardapio meia__titulo">
        <Icone nome="metade" tamanho={26} />
        {config.meioAMeio.titulo}
      </h2>
      <p className="meia__regra">{config.meioAMeio.regra}</p>

      <div className="meia__campos">
        <label className="meia__campo">
          <span>1ª metade</span>
          <select value={metade1} onChange={(e) => setMetade1(e.target.value)}>
            <option value="">Escolha o sabor</option>
            {opcoes(metade2)}
          </select>
        </label>
        <label className="meia__campo">
          <span>2ª metade</span>
          <select value={metade2} onChange={(e) => setMetade2(e.target.value)}>
            <option value="">Escolha o sabor</option>
            {opcoes(metade1)}
          </select>
        </label>
      </div>

      <div className="meia__rodape">
        <p className="meia__valor">
          {linha ? (
            <>
              Valor: <strong>{formatCurrency(linha.preco)}</strong>
              <span className="meia__explica">
                {sabor1.preco === sabor2.preco ? ' (as duas metades têm o mesmo valor)' : ` (preço da metade ${maisCara.nome})`}
              </span>
            </>
          ) : (
            'Escolha os dois sabores para ver o valor.'
          )}
        </p>
        <button
          type="button"
          className="meia__adicionar"
          disabled={!linha}
          onClick={() => adicionarMeia([metade1, metade2])}
        >
          <Icone nome="mais" tamanho={16} />
          Adicionar meio a meio
        </button>
      </div>

      <p className="meia__status" aria-live="polite">
        {naSacola > 0 ? `Na sacola: ${naSacola}x ${linha.rotulo}` : ''}
      </p>
    </section>
  )
}
