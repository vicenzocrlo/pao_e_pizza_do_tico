import { useCart } from '../context/CartContext.jsx'
import { calcularTotais } from '../utils/buildWhatsAppMessage.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import Icone from './Icone.jsx'
import './CartBar.css'

/** Atalho flutuante para a sacola, visível quando ela tem itens (principalmente no celular). */
export default function CartBar() {
  const { linhas, totalItens, aberta, abrir } = useCart()
  if (!linhas.length || aberta) return null
  const { totalPizzas, temPizzas, temItensPorKg } = calcularTotais(linhas)
  return (
    <button type="button" className="barra-sacola" onClick={abrir}>
      <span className="barra-sacola__icone">
        <Icone nome="sacola" tamanho={22} />
        <span className="barra-sacola__contador">{totalItens}</span>
      </span>
      <span className="barra-sacola__texto">Ver sacola</span>
      {/* valor só quando ele é o total do pedido (itens por kg saem na pesagem) */}
      {temPizzas && !temItensPorKg && <span className="barra-sacola__total">{formatCurrency(totalPizzas)}</span>}
    </button>
  )
}
