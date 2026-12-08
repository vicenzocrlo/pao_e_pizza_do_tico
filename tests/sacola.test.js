import { test } from 'node:test'
import assert from 'node:assert/strict'
import { carregarDe, criarLinha, reducer, QTD_MAX, LIMITES_CLIENTE } from '../src/context/sacola.js'
import { buildWhatsAppLink, buildWhatsAppMessage } from '../src/utils/buildWhatsAppMessage.js'

const salvo = (obj) => JSON.stringify(obj)

test('storage vazio, nulo ou JSON inválido vira sacola vazia', () => {
  for (const texto of [null, '', '{', 'null', '42', '"texto"', '[]']) {
    assert.deepEqual(carregarDe(texto).linhas, [])
  }
})

test('cliente com tipos errados não derruba a mensagem (risco A)', () => {
  const estado = carregarDe(
    salvo({ linhas: [{ id: 'pizza-margherita', quantidade: 1 }], cliente: { nome: 123, endereco: {}, observacoes: null } }),
  )
  assert.deepEqual(estado.cliente, { nome: '', endereco: '', observacoes: '' })
  assert.doesNotThrow(() => buildWhatsAppLink(estado.linhas, estado.cliente))
})

test('metade de emoji solta é removida e o link não lança URIError', () => {
  const estado = carregarDe(salvo({ linhas: [], cliente: { observacoes: 'sem cebola \ud83c' } }))
  assert.equal(estado.cliente.observacoes, 'sem cebola ')
  assert.doesNotThrow(() => buildWhatsAppLink([], { observacoes: 'x \udc00' }))
})

test('emoji inteiro é preservado', () => {
  const estado = carregarDe(salvo({ linhas: [], cliente: { nome: 'Ana 🍕' } }))
  assert.equal(estado.cliente.nome, 'Ana 🍕')
})

test('texto longo é cortado no limite', () => {
  const estado = carregarDe(salvo({ linhas: [], cliente: { observacoes: 'a'.repeat(5000) } }))
  assert.equal(estado.cliente.observacoes.length, LIMITES_CLIENTE.observacoes)
})

test('quantidades inválidas são descartadas e as válidas normalizadas', () => {
  const estado = carregarDe(
    salvo({
      linhas: [
        { id: 'pizza-margherita', quantidade: '1e309' }, // Infinity → descarta
        { id: 'pizza-calabresa', quantidade: -2 }, // negativa → descarta
        { id: 'pizza-atum', quantidade: 'abc' }, // NaN → descarta
        { id: 'pizza-palmito', quantidade: 1000 }, // teto
        { id: 'pao-branco', formato: 'Filão', quantidade: 0.5 }, // formato antigo → 1
      ],
    }),
  )
  assert.deepEqual(
    estado.linhas.map((l) => [l.id, l.quantidade]),
    [
      ['pizza-palmito', QTD_MAX],
      ['pao-branco', 1],
    ],
  )
})

test('formato e variação fora do cardápio são descartados', () => {
  const estado = carregarDe(
    salvo({
      linhas: [
        { id: 'pao-branco', formato: 'Baguete', quantidade: 1 },
        { id: 'pao-branco', quantidade: 1 }, // seção exige formato
        { id: 'pizza-margherita', formato: 'Filão', quantidade: 1 }, // pizza não tem formato
        { id: 'filao-azeitona', variacao: 'roxa', quantidade: 1 },
        { id: 'filao-azeitona', variacao: 'preta', quantidade: 1 }, // válida
      ],
    }),
  )
  assert.deepEqual(estado.linhas.map((l) => l.rotulo), ['Filão Recheado Azeitona preta'])
})

test('linhas duplicadas no storage são somadas', () => {
  const estado = carregarDe(
    salvo({
      linhas: [
        { id: 'pizza-margherita', quantidade: 2 },
        { id: 'pizza-margherita', quantidade: 3 },
      ],
    }),
  )
  assert.equal(estado.linhas.length, 1)
  assert.equal(estado.linhas[0].quantidade, 5)
})

test('reducer: aumentar respeita o teto e campo de cliente desconhecido é ignorado', () => {
  const linha = criarLinha('pizza-margherita', null, null, QTD_MAX)
  let estado = { linhas: [linha], cliente: { nome: '', endereco: '', observacoes: '' } }
  estado = reducer(estado, { tipo: 'aumentar', chave: linha.chave })
  assert.equal(estado.linhas[0].quantidade, QTD_MAX)
  const antes = estado
  assert.equal(reducer(estado, { tipo: 'cliente', campo: 'telefone', valor: 'x' }), antes)
})

test('mensagem: pizzas têm total; itens por kg saem "na pesagem"', () => {
  const pizza = criarLinha('pizza-margherita', null, null, 2)
  const pao = criarLinha('pao-branco', 'Filão', null, 1)

  const soPizza = buildWhatsAppMessage([pizza])
  assert.match(soPizza, /2x Margherita — R\$\s134,00/)
  assert.match(soPizza, /Total: R\$\s134,00/)

  const soPao = buildWhatsAppMessage([pao])
  assert.match(soPao, /1x Filão Branco — R\$\s31\/kg/)
  assert.match(soPao, /Total: valor na pesagem/)

  const misto = buildWhatsAppMessage([pizza, pao])
  assert.match(misto, /Total das pizzas: R\$\s134,00/)
  assert.match(misto, /Encomenda: valor na pesagem/)
})
