/*
 * CARDÁPIO — único lugar onde ficam itens, descrições, preços e fotos.
 *
 * Para mudar um preço: troque o número em `preco` (sem "R$", ponto para centavos: 31.5).
 * Para tirar um item: apague o bloco { ... } dele.
 * Para incluir um item: copie um bloco parecido e mude `id` (único, sem espaço), `nome` e `preco`.
 *
 * Campos de cada item:
 *   id         identificador único (não aparece no site; não mude depois de publicado,
 *              senão sacolas já montadas pelos clientes perdem o item)
 *   nome       como aparece no cardápio
 *   descricao  (opcional) ingredientes, em letra menor
 *   preco      número. Pizzas: preço por pizza. Demais: preço por kg
 *   foto       (opcional) thumbnail do item — use foto('caminho', largura, altura, 'descrição')
 *   nomeCurto  (opcional) como o item aparece na mensagem do WhatsApp, quando o nome é longo
 *   variacoes  (opcional) escolhas do cliente, ex.: ['preta', 'verde']. Vira um botão para cada.
 *
 * Campos de cada seção:
 *   formatos   (opcional) ex.: ['Filão', 'Redondo'] — o cliente escolhe o formato de cada item
 *   prefixo    (opcional) texto antes do nome na mensagem do WhatsApp, ex.: 'Focaccia'
 */

// Caminho, dimensões reais (evitam o layout "pular") e texto alternativo de cada foto.
const foto = (src, largura, altura, alt) => ({ src: `/images/${src}`, largura, altura, alt })

const FOTOS = {
  // home
  mesaDePaes: foto('home/mesa-de-paes.webp', 1216, 913, 'Mesa com vários filões recheados, pães redondos e uma focaccia de tomatinhos sobre tábuas de madeira'),
  fornadaFiloes: foto('home/fornada-filoes.webp', 1216, 913, 'Fornada de sete filões recém-assados esfriando numa grade, ao ar livre'),
  // pães
  redondoBranco: foto('paes/redondo-branco.webp', 685, 913, 'Pão redondo branco de fermentação natural, com casca dourada e enfarinhada'),
  filaoBrancoCortado: foto('paes/filao-branco-cortado.webp', 1600, 987, 'Filão branco cortado ao meio sobre tábua, mostrando o miolo aerado, com faca de pão ao lado'),
  filaoRecheadoCalabresa: foto('paes/filao-recheado-calabresa.webp', 685, 913, 'Filão recheado de calabresa assado'),
  filaoRecheado4Queijos: foto('paes/filao-recheado-4-queijos.webp', 685, 913, 'Filão recheado de quatro queijos, com queijo gratinado por cima'),
  filaoRecheadoFatiado: foto('paes/filao-recheado-fatiado.webp', 900, 1600, 'Filão recheado fatiado sobre tábua, mostrando as camadas de frios e queijo em espiral'),
  // focaccias
  focacciaTomatinhos: foto('focaccias/focaccia-tomatinhos.webp', 1216, 913, 'Duas focaccias de tomatinhos com alecrim, em formas de alumínio'),
  focacciaTomatinhosAzeitonas: foto('focaccias/focaccia-tomatinhos-e-azeitonas.webp', 1500, 1125, 'Focaccia de tomatinhos e azeitonas'),
  focacciaTomatinhosCoalho: foto('focaccias/focaccia-tomatinhos-e-queijo-coalho.webp', 685, 913, 'Focaccia de tomatinhos e cubos de queijo coalho dourados'),
  // tortanos
  tortanoCortado: foto('tortanos/tortano-cortado.webp', 1200, 1600, 'Duas metades de tortano empilhadas, mostrando o recheio de frios enrolado na massa'),
  tortanosInteiros: foto('tortanos/tortanos-inteiros.webp', 685, 913, 'Tortanos inteiros, roscas recheadas assadas'),
  tortanoAssado: foto('tortanos/tortano-assado.webp', 685, 913, 'Tortano recém-saído do forno, com a casca tostada'),
  // pizzas
  pizzaMargherita: foto('pizzas/pizza-margherita.webp', 1200, 1600, 'Pizza margherita com muçarela derretida, folhas de manjericão e azeitonas, de borda alta e tostada'),
  pizzaCalabresaMucarela: foto('pizzas/pizza-calabresa-com-mucarela.webp', 688, 641, 'Pizza de calabresa com muçarela'),
  pizzaCalabresaCatupiry: foto('pizzas/pizza-calabresa-com-catupiry.webp', 687, 876, 'Pizza de calabresa com catupiry'),
  pizzaAbobrinha: foto('pizzas/pizza-abobrinha.webp', 1221, 684, 'Pizza de abobrinha em lâminas finas com queijo e azeitonas pretas, servida numa forma de cobre'),
  pizzaAtum: foto('pizzas/pizza-atum.webp', 682, 867, 'Pizza de atum com muçarela e rodelas de tomate'),
}

export const fotosHome = {
  hero: FOTOS.mesaDePaes,
  fornada: FOTOS.fornadaFiloes,
}

export const categorias = [
  {
    slug: 'pizzas',
    rota: '/pizzas',
    menu: 'Pizzas',
    titulo: 'Pizzas clássicas',
    subtitulo: 'tipo napolitana',
    unidade: 'un', // vendida por unidade
    intro:
      'Pizzas artesanais feitas com farinhas italianas, azeite e longa fermentação — massa leve, saborosa e de fácil digestão. Finalizadas com molho de tomate italiano e ingredientes selecionados. Cada pizza tem 30 cm e rende 8 fatias.',
    chamada: 'Clássicas tipo napolitana, 30 cm, 8 fatias.',
    seo: {
      titulo: 'Pizzas tipo napolitana',
      descricao:
        'Cardápio de pizzas clássicas tipo napolitana do Pão e Pizza do Tico: longa fermentação, 30 cm, 8 fatias. Sextas e sábados, das 18h às 22h. Entrega grátis.',
    },
    capa: FOTOS.pizzaMargherita,
    banner: [FOTOS.pizzaMargherita, FOTOS.pizzaAbobrinha, FOTOS.pizzaCalabresaMucarela],
    secoes: [
      {
        id: 'pizzas-classicas',
        titulo: null, // seção única — o título da página já diz tudo
        itens: [
          { id: 'pizza-margherita', nome: 'Margherita', descricao: 'Muçarela, rodelas de tomate, manjericão fresco e azeitona', preco: 67, foto: FOTOS.pizzaMargherita },
          { id: 'pizza-margherita-napolitana', nome: 'Margherita Tradicional Napolitana', descricao: 'Muçarela de búfala, manjericão fresco e azeitona', preco: 78 },
          { id: 'pizza-calabresa', nome: 'Calabresa', descricao: 'Calabresa, cebola roxa e azeitona', preco: 67 },
          { id: 'pizza-calabresa-mucarela', nome: 'Calabresa com Muçarela', descricao: 'Calabresa, muçarela, cebola roxa e azeitona', preco: 73, foto: FOTOS.pizzaCalabresaMucarela },
          { id: 'pizza-calabresa-catupiry', nome: 'Calabresa com Catupiry', descricao: 'Calabresa, catupiry, cebola roxa e azeitona', preco: 76, foto: FOTOS.pizzaCalabresaCatupiry },
          { id: 'pizza-frango-catupiry', nome: 'Frango com Catupiry', descricao: 'Frango desfiado temperado, catupiry e azeitona', preco: 90 },
          { id: 'pizza-mucarela', nome: 'Muçarela', descricao: 'Muçarela, orégano fresco e azeitona', preco: 62 },
          { id: 'pizza-portuguesa', nome: 'Portuguesa', descricao: 'Azeitonas pretas fatiadas, cebola roxa, ovo cozido, presunto e muçarela', preco: 78 },
          { id: 'pizza-atum', nome: 'Atum', descricao: 'Atum, muçarela, rodelas de tomate e azeitona', preco: 95, foto: FOTOS.pizzaAtum },
          { id: 'pizza-pepperoni', nome: 'Pepperoni com Muçarela', descricao: 'Pepperoni Ceratti, muçarela e azeitona', preco: 83 },
          { id: 'pizza-abobrinha', nome: 'Abobrinha', descricao: 'Abobrinha marinada no azeite e alho, parmesão, bacon, alho poró e azeitona', preco: 67, foto: FOTOS.pizzaAbobrinha },
          { id: 'pizza-palmito', nome: 'Palmito', descricao: 'Palmito, muçarela e azeitona', preco: 83 },
          { id: 'pizza-4-queijos', nome: '4 Queijos', descricao: 'Muçarela, provolone, parmesão, catupiry e azeitona', preco: 83 },
          { id: 'pizza-5-queijos', nome: '5 Queijos', descricao: 'Muçarela, provolone, parmesão, catupiry, gorgonzola e azeitona', preco: 89 },
        ],
      },
    ],
  },

  {
    slug: 'paes',
    rota: '/paes',
    menu: 'Pães',
    titulo: 'Pães artesanais',
    subtitulo: 'de fermentação natural',
    unidade: 'kg',
    intro: 'Pães fermentados naturalmente por, no mínimo, 8 horas — o que garante um sabor único.',
    chamada: 'Filões e redondos, naturais ou recheados.',
    seo: {
      titulo: 'Pães de fermentação natural',
      descricao:
        'Filões e pães redondos de fermentação natural (mínimo 8 horas), naturais ou recheados, por encomenda. Preço por kg. Entrega grátis.',
    },
    capa: FOTOS.filaoBrancoCortado,
    banner: [FOTOS.filaoBrancoCortado, FOTOS.redondoBranco, FOTOS.filaoRecheadoFatiado],
    secoes: [
      {
        id: 'paes-naturais',
        titulo: 'Filão ou Redondo Natural',
        formatos: ['Filão', 'Redondo'],
        itens: [
          { id: 'pao-branco', nome: 'Branco', preco: 31, foto: FOTOS.filaoBrancoCortado },
          { id: 'pao-integral', nome: '100% Integral', preco: 32 },
          { id: 'pao-centeio', nome: 'Centeio', preco: 33 },
          { id: 'pao-curcuma-alho', nome: 'Cúrcuma com alho', preco: 32 },
        ],
      },
      {
        id: 'paes-recheados',
        titulo: 'Filão Recheado',
        prefixo: 'Filão Recheado',
        itens: [
          { id: 'filao-calabresa', nome: 'Calabresa', preco: 48, foto: FOTOS.filaoRecheadoCalabresa },
          { id: 'filao-azeitona', nome: 'Azeitona preta ou verde', nomeCurto: 'Azeitona', variacoes: ['preta', 'verde'], preco: 52 },
          { id: 'filao-bauru', nome: 'Bauru', preco: 52 },
          { id: 'filao-4-queijos', nome: '4 Queijos', preco: 55, foto: FOTOS.filaoRecheado4Queijos },
        ],
      },
    ],
  },

  {
    slug: 'focaccias',
    rota: '/focaccias',
    menu: 'Focaccias',
    titulo: 'Focaccias',
    subtitulo: 'de fermentação natural',
    unidade: 'kg',
    intro: 'Focaccias de fermentação natural por 36 horas.',
    chamada: 'Fermentação de 36 horas, oito sabores.',
    seo: {
      titulo: 'Focaccias de fermentação natural',
      descricao:
        'Focaccias de fermentação natural por 36 horas: tomatinhos, azeitonas, calabresa, queijo coalho e mais. Por encomenda, preço por kg. Entrega grátis.',
    },
    capa: FOTOS.focacciaTomatinhos,
    banner: [FOTOS.focacciaTomatinhos, FOTOS.focacciaTomatinhosCoalho, FOTOS.focacciaTomatinhosAzeitonas],
    secoes: [
      {
        id: 'focaccias-sabores',
        titulo: null,
        prefixo: 'Focaccia',
        itens: [
          { id: 'focaccia-tradicional', nome: 'Tradicional', preco: 40 },
          { id: 'focaccia-tomatinhos', nome: 'Tomatinhos', preco: 50, foto: FOTOS.focacciaTomatinhos },
          { id: 'focaccia-azeitonas', nome: 'Azeitonas verdes ou pretas', nomeCurto: 'Azeitonas', variacoes: ['verdes', 'pretas'], preco: 50 },
          { id: 'focaccia-calabresa', nome: 'Calabresa', preco: 50 },
          { id: 'focaccia-tomatinhos-azeitonas', nome: 'Tomatinhos e azeitonas', preco: 50, foto: FOTOS.focacciaTomatinhosAzeitonas },
          { id: 'focaccia-abobrinha', nome: 'Abobrinha, parmesão e bacon', preco: 60 },
          { id: 'focaccia-tomatinhos-coalho', nome: 'Tomatinhos e queijo coalho', preco: 60, foto: FOTOS.focacciaTomatinhosCoalho },
          { id: 'focaccia-tomatinhos-catupiry', nome: 'Tomatinhos e catupiry', preco: 60 },
        ],
      },
    ],
  },

  {
    slug: 'tortanos',
    rota: '/tortanos',
    menu: 'Tortanos',
    titulo: 'Tortanos',
    subtitulo: 'roscas recheadas',
    unidade: 'kg',
    intro: 'Roscas recheadas feitas com massa de fermentação natural.',
    chamada: 'Roscas recheadas de massa natural.',
    seo: {
      titulo: 'Tortanos — roscas recheadas',
      descricao:
        'Tortanos, roscas recheadas de massa de fermentação natural: tradicional, bauru e 4 queijos. Por encomenda, preço por kg. Entrega grátis.',
    },
    capa: FOTOS.tortanoCortado,
    banner: [FOTOS.tortanoCortado, FOTOS.tortanoAssado, FOTOS.tortanosInteiros],
    secoes: [
      {
        id: 'tortanos-sabores',
        titulo: null,
        prefixo: 'Tortano',
        itens: [
          { id: 'tortano', nome: 'Tortano', nomeCurto: '', preco: 60, foto: FOTOS.tortanoCortado },
          { id: 'tortano-bauru', nome: 'Bauru', preco: 62 },
          { id: 'tortano-4-queijos', nome: '4 Queijos', preco: 64 },
        ],
      },
    ],
  },
]

// Ordem do menu de navegação e dos cards da Home
export const ordemNavegacao = ['paes', 'focaccias', 'tortanos', 'pizzas']

export const categoriaPorSlug = (slug) => categorias.find((c) => c.slug === slug)
