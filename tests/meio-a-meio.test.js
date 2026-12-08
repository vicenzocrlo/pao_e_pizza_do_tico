import { test } from 'node:test'
import assert from 'node:assert/strict'
import { carregarDe, criarLinhaMeia, reducer, serializar, estadoVazio, ID_MEIO_A_MEIO } from '../src/context/sacola.js'
import { buildWhatsAppMessage } from '../src/utils/buildWhatsAppMessage.js'

test('meio a meio: valor é o da metade mais cara (atum + margherita = atum)', () => {
  const linha = criarLinhaMeia(['pizza-atum', 'pizza-margherita'])
  assert.equal(linha.preco, 95)
  assert.equal(linha.rotulo, 'Meio a meio: Margherita / Atum')
  assert.equal(linha.unidade, 'un')
})

test('meio a meio: a ordem dos sabores não importa', () => {
  const a = criarLinhaMeia(['pizza-atum', 'pizza-margherita'])
  const b = criarLinhaMeia(['pizza-margherita', 'pizza-atum'])
  assert.equal(a.chave, b.chave)
  let estado = reducer(estadoVazio(), { tipo: 'adicionarMeia', metades: ['pizza-atum', 'pizza-margherita'] })
  estado = reducer(estado, { tipo: 'adicionarMeia', metades: ['pizza-margherita', 'pizza-atum'] })
  assert.equal(estado.linhas.length, 1)
  assert.equal(estado.linhas[0].quantidade, 2)
})

test('meio a meio: rejeita sabor repetido, sabor inexistente, item que não é pizza e quantidade errada de metades', () => {
  assert.equal(criarLinhaMeia(['pizza-atum', 'pizza-atum']), null)
  assert.equal(criarLinhaMeia(['pizza-atum', 'pizza-inventada']), null)
  assert.equal(criarLinhaMeia(['pizza-atum', 'pao-branco']), null)
  assert.equal(criarLinhaMeia(['pizza-atum']), null)
  assert.equal(criarLinhaMeia(['pizza-atum', 'pizza-calabresa', 'pizza-palmito']), null)
  assert.equal(criarLinhaMeia('pizza-atum'), null)
  assert.equal(criarLinhaMeia([{}, []]), null)
})

test('meio a meio: sobrevive ao salvar e carregar; preço vem sempre do cardápio', () => {
  let estado = reducer(estadoVazio(), { tipo: 'adicionarMeia', metades: ['pizza-5-queijos', 'pizza-mucarela'] })
  const texto = serializar(estado)
  assert.ok(!texto.includes('preco'))
  const recarregado = carregarDe(texto)
  assert.equal(recarregado.linhas.length, 1)
  assert.equal(recarregado.linhas[0].preco, 89)

  const adulterado = carregarDe(JSON.stringify({ linhas: [{ id: ID_MEIO_A_MEIO, metades: ['pizza-atum', 'pao-branco'], quantidade: 1 }] }))
  assert.deepEqual(adulterado.linhas, [])
})

test('meio a meio: aparece na mensagem do WhatsApp entre as pizzas', () => {
  const msg = buildWhatsAppMessage([criarLinhaMeia(['pizza-atum', 'pizza-margherita'], 2)])
  assert.ok(msg.includes('* 2x Meio a meio: Margherita / Atum — R$ 190,00'))
  assert.ok(msg.includes('Total: R$ 190,00'))
})
