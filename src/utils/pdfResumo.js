/*
 * PDF do "Resumo do pedido", gerado no navegador sem biblioteca.
 *
 * É um PDF 1.4 de uma página, em formato de cupom (estreito, fica legível no celular), usando
 * as fontes padrão Courier e Courier-Bold: todo leitor de PDF já tem, então nada é embutido.
 * Courier é monoespaçada (cada caractere ocupa 0,6 × o tamanho da fonte), o que permite alinhar
 * preços à direita e desenhar o pontilhado contando caracteres, sem tabela de larguras.
 *
 * O conteúdo vem de montarResumo(), o mesmo modelo do cartão da sacola.
 */
import config from '../data/config.js'
import { montarResumo } from './resumo.js'

const LARGURA = 312 // pt (~110 mm)
const MARGEM = 28
const CORPO = 9 // tamanho do texto
const COLUNAS = Math.floor((LARGURA - 2 * MARGEM) / (0.6 * CORPO)) // caracteres por linha
const ENTRELINHA = 1.45

// Cores dos tokens do site (src/styles/tokens.css), em RGB de 0 a 1.
const COR = {
  fundo: [0.984, 0.953, 0.902], // --cor-cartao
  moldura: [0.659, 0.455, 0.165], // --cor-moldura
  rotulo: [0.49, 0.333, 0.098], // --cor-moldura-texto
  titulo: [0.353, 0.122, 0.078], // --cor-titulo
  texto: [0.29, 0.227, 0.18], // --cor-texto
  suave: [0.42, 0.345, 0.282], // --cor-texto-suave
  preco: [0.18, 0.42, 0.227], // --cor-preco
}

// ---------- Texto → bytes WinAnsi (a codificação das fontes padrão do PDF) ----------
const EXTRAS_WINANSI = {
  '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88,
  '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93,
  '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b,
  'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f,
}

/** Converte para uma "string binária" WinAnsi (1 caractere = 1 byte). Acentos do português ficam. */
export function paraWinAnsi(texto) {
  let saida = ''
  for (const c of String(texto)) {
    const cod = c.codePointAt(0)
    if (cod >= 0x20 && cod < 0x7f) saida += c
    else if (cod >= 0xa0 && cod <= 0xff) saida += String.fromCharCode(cod)
    else if (EXTRAS_WINANSI[c]) saida += String.fromCharCode(EXTRAS_WINANSI[c])
    else if (c === '\n' || c === '\t' || c === '\u202f') saida += ' '
    else if (cod > 0xffff || (cod >= 0xfe00 && cod <= 0xfe0f) || cod === 0x200d) continue // emoji: some
    else saida += '?'
  }
  return saida
}

const escaparPdf = (s) => s.replace(/[\\()]/g, '\\$&')
const num = (n) => Number(n.toFixed(2)).toString()
const cor = ([r, g, b], operador) => `${num(r)} ${num(g)} ${num(b)} ${operador}`

/** Quebra por palavras em linhas de até `largura` caracteres (palavra maior que a linha é cortada). */
export function quebrar(texto, largura) {
  const linhas = []
  let atual = ''
  for (const palavra of texto.split(' ')) {
    let p = palavra
    while (p.length > largura) {
      if (atual) linhas.push(atual)
      atual = ''
      linhas.push(p.slice(0, largura))
      p = p.slice(largura)
    }
    if (!atual) atual = p
    else if (atual.length + 1 + p.length <= largura) atual += ' ' + p
    else {
      linhas.push(atual)
      atual = p
    }
  }
  if (atual || !linhas.length) linhas.push(atual)
  return linhas
}

// ---------- Montagem do layout (lista de linhas, de cima para baixo) ----------
function criarLayout() {
  const blocos = []
  const larguraCaractere = (tamanho) => 0.6 * tamanho

  const linha = (segmentos, tamanho = CORPO) => blocos.push({ tipo: 'linha', segmentos, tamanho })

  const api = {
    espaco: (altura) => blocos.push({ tipo: 'espaco', altura }),
    separador: () => blocos.push({ tipo: 'separador' }),

    /** Texto corrido, quebrado em linhas; `centro` centraliza cada linha. */
    texto(texto, { negrito = false, cor: c = COR.texto, tamanho = CORPO, centro = false } = {}) {
      const colunas = Math.floor((LARGURA - 2 * MARGEM) / larguraCaractere(tamanho))
      for (const parte of quebrar(paraWinAnsi(texto), colunas)) {
        const x = centro ? (LARGURA - parte.length * larguraCaractere(tamanho)) / 2 : MARGEM
        linha([{ x, texto: parte, negrito, cor: c }], tamanho)
      }
    },

    /** "nome ........ valor", com o nome quebrando se for longo e o valor sempre à direita. */
    pontilhado(esquerda, direita, { destaque = false } = {}) {
      const dir = paraWinAnsi(direita)
      const esq = paraWinAnsi(destaque ? esquerda.toUpperCase() : esquerda)
      const partes = quebrar(esq, COLUNAS - dir.length - 2)
      const w = larguraCaractere(CORPO)
      const corEsq = destaque ? COR.titulo : COR.texto
      partes.forEach((parte, i) => {
        const segmentos = [{ x: MARGEM, texto: parte, negrito: destaque, cor: corEsq }]
        if (i === partes.length - 1) {
          const pontos = COLUNAS - parte.length - dir.length - 2
          if (pontos > 0) segmentos.push({ x: MARGEM + (parte.length + 1) * w, texto: '.'.repeat(pontos), cor: COR.moldura })
          segmentos.push({ x: MARGEM + (COLUNAS - dir.length) * w, texto: dir, negrito: true, cor: COR.preco })
        }
        linha(segmentos)
      })
    },
  }
  return { blocos, ...api }
}

// ---------- Desenho ----------
function alturaDoBloco(b) {
  if (b.tipo === 'linha') return b.tamanho * ENTRELINHA
  if (b.tipo === 'separador') return 14
  return b.altura
}

function desenhar(blocos) {
  const altura = Math.ceil(blocos.reduce((soma, b) => soma + alturaDoBloco(b), 0) + 2 * MARGEM)
  const ops = []

  // fundo creme + moldura dupla dourada, como no cardápio
  ops.push(cor(COR.fundo, 'rg'), `0 0 ${LARGURA} ${altura} re f`)
  ops.push(cor(COR.moldura, 'RG'), '1.4 w', `9 9 ${LARGURA - 18} ${altura - 18} re S`)
  ops.push('0.6 w', `13 13 ${LARGURA - 26} ${altura - 26} re S`)

  let y = altura - MARGEM
  for (const b of blocos) {
    const h = alturaDoBloco(b)
    if (b.tipo === 'linha') {
      const base = num(y - b.tamanho) // linha de base do texto
      for (const s of b.segmentos) {
        if (!s.texto) continue
        ops.push(
          'BT',
          `/${s.negrito ? 'F2' : 'F1'} ${b.tamanho} Tf`,
          cor(s.cor, 'rg'),
          `${num(s.x)} ${base} Td`,
          `(${escaparPdf(s.texto)}) Tj`,
          'ET',
        )
      }
    } else if (b.tipo === 'separador') {
      const meio = num(y - h / 2)
      ops.push(cor(COR.moldura, 'RG'), '0.6 w', `${MARGEM} ${meio} m ${LARGURA - MARGEM} ${meio} l S`)
    }
    y -= h
  }
  return { altura, conteudo: ops.join('\n') }
}

/** Junta os objetos num arquivo PDF com tabela xref correta (offsets em bytes). */
function montarArquivo(objetos) {
  let pdf = '%PDF-1.4\n%' + String.fromCharCode(0xe2, 0xe3, 0xcf, 0xd3) + '\n'
  const offsets = objetos.map((corpo, i) => {
    const inicio = pdf.length
    pdf += `${i + 1} 0 obj\n${corpo}\nendobj\n`
    return inicio
  })
  const inicioXref = pdf.length
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R /Info ${objetos.length} 0 R >>\n`
  pdf += `startxref\n${inicioXref}\n%%EOF\n`
  return Uint8Array.from(pdf, (c) => c.charCodeAt(0))
}

/**
 * Gera o PDF do resumo. `geradoEm` é o texto da data/hora (ex.: "08/12/2026, 15:42"),
 * recebido pronto para a função não depender do relógio (e poder ser testada).
 */
export function gerarPdfResumo({ linhas, cliente = {}, geradoEm = '' }) {
  const resumo = montarResumo(linhas)
  const l = criarLayout()

  l.texto(config.nome.toUpperCase(), { negrito: true, cor: COR.titulo, tamanho: 13, centro: true })
  l.espaco(2)
  l.texto('RESUMO DO PEDIDO', { negrito: true, cor: COR.rotulo, centro: true })
  if (geradoEm) l.texto(`gerado em ${geradoEm}`, { cor: COR.suave, tamanho: 7.5, centro: true })
  l.separador()

  const dados = [
    ['Nome', cliente.nome],
    ['Endereço de entrega', cliente.endereco],
    ['Observações', cliente.observacoes],
  ].filter(([, valor]) => typeof valor === 'string' && valor.trim())
  if (dados.length) {
    dados.forEach(([rotulo, valor]) => l.texto(`${rotulo}: ${valor.trim()}`))
    l.separador()
  }

  resumo.grupos.forEach((grupo, i) => {
    if (i > 0) l.espaco(6)
    l.texto(grupo.titulo.toUpperCase(), { negrito: true, cor: COR.rotulo })
    grupo.itens.forEach((item) => l.pontilhado(item.esquerda, item.direita))
  })
  l.separador()

  resumo.totais.forEach((t) => l.pontilhado(t.esquerda, t.direita, { destaque: t.destaque }))
  if (resumo.notaPesagem) {
    l.espaco(3)
    l.texto(resumo.notaPesagem, { cor: COR.suave, tamanho: 7.5 })
  }
  l.separador()

  const { pix } = config.pagamento
  l.texto(config.pagamento.aviso.toUpperCase(), { negrito: true, cor: COR.titulo, centro: true })
  l.espaco(4)
  l.texto(`Chave Pix${pix.tipo ? ` (${pix.tipo})` : ''}: ${pix.chaveExibicao || pix.chave}`, { negrito: true, centro: true })
  if (pix.recebedor) l.texto(`Em nome de ${pix.recebedor}`, { centro: true })
  l.espaco(3)
  l.texto(config.pagamento.quando, { cor: COR.suave, tamanho: 7.5, centro: true })
  l.separador()

  l.texto(`WhatsApp ${config.whatsapp.exibicao} • ${config.instagram.usuario}`, { cor: COR.suave, tamanho: 7.5, centro: true })
  l.texto('Este resumo não é comprovante de pagamento.', { cor: COR.suave, tamanho: 7.5, centro: true })

  const { altura, conteudo } = desenhar(l.blocos)
  const titulo = escaparPdf(paraWinAnsi(`Resumo do pedido — ${config.nome}`))

  return montarArquivo([
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LARGURA} ${altura}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`,
    `<< /Title (${titulo}) /Producer (${escaparPdf(paraWinAnsi(config.nome))}) >>`,
  ])
}

/** Nome do arquivo baixado, ex.: resumo-pedido-tico-2026-12-08-1542.pdf */
export function nomeArquivoResumo(data) {
  const p = (n) => String(n).padStart(2, '0')
  return `resumo-pedido-tico-${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}-${p(data.getHours())}${p(data.getMinutes())}.pdf`
}
