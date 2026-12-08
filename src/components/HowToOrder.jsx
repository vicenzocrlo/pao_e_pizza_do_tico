import Icone from './Icone.jsx'
import './HowToOrder.css'

const passos = [
  {
    icone: 'escolher',
    titulo: 'Escolha',
    texto: 'Monte seu pedido no site.',
  },
  {
    icone: 'enviar',
    titulo: 'Envie',
    texto: 'Toque em “Enviar pedido pelo WhatsApp”. A conversa abre com a mensagem pronta e é só apertar enviar.',
  },
  {
    icone: 'combinar',
    titulo: 'Combine e receba',
    texto:
      'Confirmamos o pedido com você pelo WhatsApp. A entrega é grátis. Pizzas às sextas e sábados, das 18h às 22h; pães, tortanos e focaccias por encomenda.',
  },
]

export default function HowToOrder() {
  return (
    <section className="como-pedir" aria-labelledby="como-pedir-titulo">
      <h2 id="como-pedir-titulo" className="titulo-cardapio como-pedir__titulo">
        Como pedir
      </h2>
      <ol className="como-pedir__passos">
        {passos.map((p, i) => (
          <li key={p.titulo} className="como-pedir__passo">
            <span className="como-pedir__icone">
              <Icone nome={p.icone} tamanho={28} />
              <span className="como-pedir__numero" aria-hidden="true">
                {i + 1}
              </span>
            </span>
            <h3 className="como-pedir__nome">{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
