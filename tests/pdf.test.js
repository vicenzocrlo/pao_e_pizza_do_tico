import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gerarPdfResumo, nomeArquivoResumo, paraWinAnsi, quebrar } from '../src/utils/pdfResumo.js'
import { criarLinha, criarLinhaMeia } from '../src/context/sacola.js'

const linhas = [
  criarLinha('pizza-margherita', null, null, 1),
  criarLinhaMeia(['pizza-atum', 'pizza-margherita'], 1),
  criarLinha('pao-branco', 'Filão', null, 2),
]
const comoTexto = (bytes) => Buffer.from(bytes).toString('latin1')

test('pdf: estrutura válida (cabeçalho, xref com offsets corretos e Length do conteúdo)', () => {
  const pdf = comoTexto(gerarPdfResumo({ linhas, cliente: { nome: 'Ana' }, geradoEm: '08/12/2026, 15:42' }))
  assert.ok(pdf.startsWith('%PDF-1.4'))
  assert.ok(pdf.trimEnd().endsWith('%%EOF'))
  const inicioXref = Number(pdf.match(/startxref\n(\d+)/)[1])
  assert.equal(pdf.slice(inicioXref, inicioXref + 4), 'xref')
  const offsets = pdf.slice(inicioXref).match(/\d{10} 00000 n/g).map((s) => Number(s.slice(0, 10)))
  offsets.forEach((o, i) => assert.ok(pdf.slice(o).startsWith(`${i + 1} 0 obj`), `objeto ${i + 1}`))
  const tamanho = Number(pdf.match(/\/Length (\d+)/)[1])
  const inicio = pdf.indexOf('stream\n') + 'stream\n'.length
  assert.equal(pdf.slice(inicio + tamanho, inicio + tamanho + 10), '\nendstream')
})

test('pdf: traz itens, meio a meio, pesagem, pagamento e dados do cliente', () => {
  const pdf = comoTexto(
    gerarPdfResumo({ linhas, cliente: { nome: 'Ana', endereco: 'Rua das Flores, 10', observacoes: '' }, geradoEm: 'x' }),
  )
  for (const trecho of ['1x Margherita', 'Meio a meio: Margherita / Atum', 'R$ 95,00', '2x Fil' + String.fromCharCode(0xe3) + 'o Branco', 'R$ 31/kg', 'na pesagem', 'TOTAL DAS PIZZAS', 'R$ 162,00', 'Nome: Ana', 'Rua das Flores, 10', 'PIX OU DINHEIRO']) {
    assert.ok(pdf.includes(trecho), trecho)
  }
  assert.ok(!pdf.includes('Observa'), 'observação vazia não aparece')
})

test('pdf: parênteses e barra do cliente são escapados; emoji some sem quebrar', () => {
  const pdf = comoTexto(gerarPdfResumo({ linhas, cliente: { observacoes: 'portão (verde) \\ fundos 🍕' }, geradoEm: 'x' }))
  assert.ok(pdf.includes('(verde\\) \\\\ fundos'))
  assert.ok(!pdf.includes('?'), 'emoji não vira "?"')
})

test('pdf: acentos viram WinAnsi de 1 byte e texto longo quebra na largura', () => {
  assert.equal(paraWinAnsi('ção — •'), 'ç' + 'ã' + 'o ' + String.fromCharCode(0x97) + ' ' + String.fromCharCode(0x95))
  assert.deepEqual(quebrar('um dois tres quatro', 8), ['um dois', 'tres', 'quatro'])
  assert.deepEqual(quebrar('abcdefghij', 4), ['abcd', 'efgh', 'ij'])
})

test('pdf: nome do arquivo com data e hora', () => {
  assert.equal(nomeArquivoResumo(new Date(2026, 11, 8, 9, 5)), 'resumo-pedido-tico-2026-12-08-0905.pdf')
})
