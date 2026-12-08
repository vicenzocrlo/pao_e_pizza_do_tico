import { useEffect, useRef, useState } from 'react'
import config from '../data/config.js'
import { montarResumo } from '../utils/resumo.js'
import { gerarPdfResumo, nomeArquivoResumo } from '../utils/pdfResumo.js'
import Icone from './Icone.jsx'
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

/** Baixa o PDF do resumo (gerado no navegador, sem enviar nada para lugar nenhum). */
function baixarPdf(linhas, cliente) {
  const agora = new Date()
  const geradoEm = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(agora)
  const bytes = gerarPdfResumo({ linhas, cliente, geradoEm })
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivoResumo(agora)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

/** Resumo do pedido em cartão estilo cardápio, logo acima do botão de enviar. */
export default function ResumoPedido({ linhas, cliente }) {
  const { grupos, totais, notaPesagem } = montarResumo(linhas)

  return (
    <>
      <section className="resumo" aria-labelledby="resumo-titulo">
        <h3 id="resumo-titulo" className="titulo-cardapio resumo__titulo">
          Resumo do pedido
        </h3>

        {grupos.map((grupo) => (
          <div key={grupo.titulo}>
            <p className="resumo__grupo">{grupo.titulo}</p>
            <dl className="resumo__lista">
              {grupo.itens.map((item) => (
                <Linha key={item.chave} esquerda={item.esquerda} direita={item.direita} />
              ))}
            </dl>
          </div>
        ))}

        <dl className="resumo__lista resumo__totais">
          {totais.map((t) => (
            <Linha key={t.esquerda} esquerda={t.esquerda} direita={t.direita} destaque={t.destaque} />
          ))}
        </dl>
        {notaPesagem && <p className="resumo__nota">{notaPesagem}</p>}

        <div className="resumo__pagamento">
          <p className="resumo__aviso">{config.pagamento.aviso}</p>
          <ChavePix />
          <p className="resumo__quando">{config.pagamento.quando}</p>
        </div>
      </section>

      <button type="button" className="resumo__baixar" onClick={() => baixarPdf(linhas, cliente)}>
        <Icone nome="baixar" tamanho={20} />
        Baixar resumo em PDF
      </button>
    </>
  )
}
