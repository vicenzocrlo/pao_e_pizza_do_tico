/*
 * Informações gerais do negócio e textos fixos do site.
 * Preços e itens ficam em cardapio.js.
 */

const config = {
  nome: 'Pão e Pizza do Tico',

  // TODO: logo provisório (recortado do cardápio, 205×205 px). Quando chegar o arquivo original,
  // coloque-o em public/images/marca/ e troque só este caminho (e o public/favicon.png).
  logo: {
    src: '/images/marca/logo-provisorio.png',
    largura: 205,
    altura: 205,
    alt: 'Pão e Pizza do Tico — caricatura do Tico sorrindo',
  },

  whatsapp: {
    exibicao: '(11) 9 3446-1225',
    numero: '5511934461225',
    link: 'https://wa.me/5511934461225',
  },

  instagram: {
    usuario: '@paoepizzadotico',
    link: 'https://instagram.com/paoepizzadotico',
  },

  endereco: 'Alameda Faisão, 565 — Horizonte Azul II',

  entrega: {
    temEntrega: true,
    texto: 'Entrega grátis',
    textoSacola: 'grátis',
  },

  pedidos: 'Pedidos pelo WhatsApp',

  // Avisos mostrados no topo de cada página de categoria (apenas informativos).
  avisos: {
    pizzas: 'Pizzas às sextas e sábados, das 18h às 22h. Entrega grátis.',
    paes: 'Feitos por encomenda. Nossos pães têm fermentação natural de no mínimo 8 horas. Combine o prazo pelo WhatsApp.',
    tortanos: 'Feitos por encomenda, com massa de fermentação natural. Combine o prazo pelo WhatsApp.',
    focaccias: 'Feitas por encomenda. Nossas focaccias fermentam por 36 horas. Combine o prazo pelo WhatsApp.',
  },

  // Nota mostrada nas categorias vendidas por kg.
  notaPeso:
    'Preços por quilo. O valor final depende do peso de cada peça, conferido na pesagem — no site o total é uma estimativa.',
}

export default config
