import { forwardRef } from 'react'
import { formatQuantidade } from '../utils/formatCurrency.js'
import Icone from './Icone.jsx'
import './QuantityStepper.css'

/**
 * − 1,5 kg +   (ou  − 2 +  para pizzas)
 * `rotulo` entra nos aria-labels: "Diminuir Filão Branco".
 * O ref aponta para o botão "+", para devolver o foco depois de adicionar.
 */
const QuantityStepper = forwardRef(function QuantityStepper(
  { quantidade, unidade, rotulo, onMenos, onMais, compacto = false },
  refMais,
) {
  const texto = unidade === 'kg' ? formatQuantidade(quantidade, 'kg') : String(quantidade)
  const vaiRemover = unidade === 'kg' ? quantidade <= 0.5 : quantidade <= 1
  return (
    <div className={`seletor ${compacto ? 'seletor--compacto' : ''}`} role="group" aria-label={`Quantidade de ${rotulo}`}>
      <button
        type="button"
        className="seletor__botao"
        onClick={onMenos}
        aria-label={vaiRemover ? `Tirar ${rotulo} da sacola` : `Diminuir ${rotulo}`}
      >
        <Icone nome={vaiRemover ? 'lixeira' : 'menos'} tamanho={18} />
      </button>
      <output className="seletor__valor" aria-live="polite">
        {texto}
      </output>
      <button type="button" className="seletor__botao" onClick={onMais} aria-label={`Aumentar ${rotulo}`} ref={refMais}>
        <Icone nome="mais" tamanho={18} />
      </button>
    </div>
  )
})

export default QuantityStepper
