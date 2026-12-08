# Pão e Pizza do Tico

Site-cardápio do Pão e Pizza do Tico: pães de fermentação natural, focaccias, tortanos e pizzas tipo napolitana.
O cliente monta o pedido no site e envia pronto pelo WhatsApp. Só front-end (Vite + React), sem back-end.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install      # só na primeira vez
npm run dev      # abre em http://localhost:5173
```

Para conferir a versão final antes de publicar:

```bash
npm test         # testes da sacola e da mensagem do WhatsApp (node --test, sem dependência)
npm run build    # gera a pasta dist/ (inclui uma página por categoria e o 404.html)
npm run preview  # serve a dist/ em http://localhost:4173
```

## Alterar preços e itens

**Tudo fica em um arquivo só: `src/data/cardapio.js`.** Não precisa mexer em nenhum componente.

- **Mudar um preço:** troque o número em `preco`. Sem "R$", e com ponto nos centavos (`31.5`).
  ```js
  { id: 'pizza-margherita', nome: 'Margherita', descricao: '...', preco: 67 },
  ```
- **Mudar nome ou ingredientes:** edite `nome` e `descricao`.
- **Tirar um item:** apague a linha `{ ... },` dele.
- **Incluir um item:** copie a linha de um item parecido e troque `id`, `nome`, `descricao` e `preco`.
  O `id` precisa ser único, sem espaços nem acentos (ex.: `pizza-rucula`).
- **Item com escolha** (ex.: azeitona preta ou verde): use `variacoes: ['preta', 'verde']`. O site cria um botão para cada opção.

O `id` de um item que já está no ar não deve mudar. Os clientes que já colocaram esse item na sacola o perderiam.

Contato, endereço, Instagram e os avisos do topo de cada página ("Pizzas às sextas e sábados…") ficam em
**`src/data/config.js`**. Também ficam lá o aviso de pagamento e os dados do Pix (`pagamento.pix`): tipo, chave (só números, é o que
o botão "Copiar" copia), a chave formatada para exibir e o nome de quem recebe.

### Itens por kg

Pães, focaccias e tortanos aparecem com o preço por kg, mas o cliente escolhe **quantas unidades** quer, como nas pizzas.
Esses itens não têm subtotal no site: na sacola, no "Resumo do pedido" e na mensagem aparecem como "na pesagem".
Só as pizzas somam um total fechado.

### Pizza meio a meio

No fim da página de Pizzas há o montador "Meio a meio": o cliente escolhe dois sabores diferentes e o valor é sempre
o da **metade mais cara** (ex.: Atum + Margherita = preço da Atum). Isso vale para qualquer categoria com
`meioAMeio: true` em `src/data/cardapio.js`. Os textos ("Escolha dois sabores…") ficam em `config.meioAMeio`.
Mudou o preço de um sabor? A meio a meio acompanha sozinha.

### Resumo em PDF

Abaixo do "Resumo do pedido", na sacola, o botão "Baixar resumo em PDF" gera o arquivo no próprio celular do cliente
(nada é enviado para servidor). O PDF mostra os mesmos itens, totais e dados de pagamento do resumo da tela e avisa
que não é comprovante de pagamento. O código está em `src/utils/pdfResumo.js` e não usa nenhuma biblioteca.

## Trocar fotos

1. Coloque a foto nova em `public/images/<categoria>/`, de preferência em `.webp` e com até ~1600 px no lado maior.
2. Em `src/data/cardapio.js`, no bloco `FOTOS` do começo do arquivo, aponte para o arquivo novo.
   Informe a **largura e a altura reais** em pixels (servem para a página não "pular" enquanto a foto carrega)
   e uma descrição do que aparece na foto:
   ```js
   pizzaMargherita: foto('pizzas/pizza-margherita.webp', 1200, 1600, 'Pizza margherita com manjericão…'),
   ```
3. As fotos do topo de cada página estão em `banner: [...]`, dentro de cada categoria, e as dos cards da Home em `capa`.

### Logo

O logo atual (`public/images/marca/logo-provisorio.png`) é provisório e está em baixa resolução. Quando chegar o original:

1. Salve-o em `public/images/marca/` (PNG quadrado, de preferência 512×512 ou maior).
2. Em `src/data/config.js`, troque `logo.src`, `logo.largura` e `logo.altura`.
3. Substitua `public/favicon.png` (o ícone da aba) por uma versão quadrada do logo.

## Publicar na Vercel

1. Suba este repositório para o GitHub.
2. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
   A Vercel detecta o Vite sozinha: build `npm run build`, pasta de saída `dist`.
3. Em **Settings → Environment Variables**, crie `VITE_SITE_URL` com o endereço final do site, sem barra no final
   (ex.: `https://paoepizzadotico.vercel.app`). É o que faz a foto aparecer quando o link é enviado no WhatsApp.
   O valor padrão está no arquivo `.env`.
4. Faça o deploy. A cada `git push`, a Vercel publica de novo sozinha.

O build gera um `index.html` para cada categoria (`dist/pizzas/index.html` etc.), com título, descrição e foto
próprios, que é o que o WhatsApp mostra na prévia do link. O script que faz isso é `scripts/meta-por-pagina.js` e lê
tudo do `cardapio.js`. Endereços que não existem recebem o `404.html`. O `vercel.json` traz os headers de segurança e
o `trailingSlash: false` (`/paes/` redireciona para `/paes`).

> O WhatsApp guarda a prévia de um link por um tempo. Se a foto não aparecer logo depois de publicar, teste com o link
> seguido de `?v=2`.

## Estrutura

```
public/images/      fotos (otimizadas em .webp)
src/data/           cardapio.js (itens e preços) e config.js (contato e textos)
src/components/     cabeçalho, rodapé, itens do cardápio, sacola…
src/pages/          Home, Pães, Focaccias, Tortanos, Pizzas
src/context/        estado da sacola (Context + useReducer, salvo no localStorage)
src/utils/          formatação de valores e montagem da mensagem do WhatsApp
src/styles/         tokens.css (cores, espaçamentos, raios) e global.css
```

`assets/referencia/` guarda os cardápios antigos, só como referência. Essa pasta não é publicada.
