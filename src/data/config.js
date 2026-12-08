/*
 * Informações gerais do negócio e textos fixos do site.
 * Preços e itens ficam em cardapio.js.
 */

const config = {
  nome: 'Pão e Pizza do Tico',

  // Descrição usada quando a página não define a sua (ex.: página não encontrada).
  descricaoPadrao:
    'Delivery artesanal e caseiro: pães de fermentação natural, focaccias, tortanos e pizzas tipo napolitana. Monte seu pedido e envie pelo WhatsApp. Entrega grátis.',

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

  // Pizza meio a meio (só nas categorias com `meioAMeio: true` no cardapio.js).
  meioAMeio: {
    titulo: 'Meio a meio',
    regra: 'Escolha dois sabores e monte sua pizza da sua maneira.',
    chamada: 'Também fazemos meio a meio',
  },

  // Itens vendidos por kg: o cliente escolhe quantas unidades quer; o valor sai na pesagem.
  notaPeso:
    'Preço por quilo. Escolha quantas unidades quiser: o valor final sai na pesagem e a gente te informa pelo WhatsApp.',
  // Como os itens por kg aparecem na sacola e no resumo, no lugar do subtotal.
  valorNaPesagem: 'na pesagem',

  pagamento: {
    // Destaque no "Resumo do pedido", dentro da sacola.
    aviso: 'Pagamento somente por PIX ou DINHEIRO. Não aceitamos cartão.',
    // Linha que vai na mensagem do WhatsApp.
    mensagem: 'Pix ou dinheiro',
    // Selo da Home, ao lado de "Entrega grátis".
    selo: 'Pix ou dinheiro',
    pix: {
      tipo: 'CPF', // aparece como "Chave Pix (CPF)"
      chave: '08480617802', // só números: é o que vai para a área de transferência ao copiar
      chaveExibicao: '084.806.178-02', // como aparece na tela
      recebedor: 'Odair Cirilo', // nome de quem recebe; vazio = não mostra
    },
    // Itens por kg só têm valor depois da pesagem: o cliente paga quando o pedido for confirmado.
    quando: 'Pague depois que confirmarmos o pedido e o valor final pelo WhatsApp.',
  },
}

export default config
