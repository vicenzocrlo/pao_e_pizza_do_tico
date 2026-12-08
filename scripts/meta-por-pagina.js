/*
 * Roda depois do `vite build`: cria um index.html por categoria com as metas certas
 * (o que o WhatsApp lê para montar a prévia) e o 404.html.
 * Lê tudo do cardapio.js e do config.js, então não há nada para manter aqui.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { categorias } from '../src/data/cardapio.js'
import config from '../src/data/config.js'

const dist = new URL('../dist/', import.meta.url)
const base = await readFile(new URL('index.html', dist), 'utf8')

// A URL do site já foi colocada pelo Vite no og:url da Home.
const site = base.match(/<meta\s+property="og:url"\s+content="([^"]+)\/"/)?.[1]
if (!site) throw new Error('og:url não encontrado em dist/index.html')

const escapar = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function trocarMeta(html, atributo, chave, valor) {
  const re = new RegExp(`(<meta\\s+${atributo}="${chave}"\\s+content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`meta ${chave} não encontrada em dist/index.html`)
  return html.replace(re, `$1${escapar(valor)}$2`)
}

for (const c of categorias) {
  const titulo = `${c.seo.titulo} | ${config.nome}`
  let html = base.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapar(titulo)}</title>`)
  html = trocarMeta(html, 'name', 'description', c.seo.descricao)
  html = trocarMeta(html, 'property', 'og:title', titulo)
  html = trocarMeta(html, 'property', 'og:description', c.seo.descricao)
  html = trocarMeta(html, 'property', 'og:url', `${site}${c.rota}`)
  html = trocarMeta(html, 'property', 'og:image', `${site}${c.capa.src}`)
  html = trocarMeta(html, 'property', 'og:image:width', c.capa.largura)
  html = trocarMeta(html, 'property', 'og:image:height', c.capa.altura)
  html = trocarMeta(html, 'property', 'og:image:alt', c.capa.alt)

  const pasta = new URL(`.${c.rota}/`, dist)
  await mkdir(pasta, { recursive: true })
  await writeFile(new URL('index.html', pasta), html)
  console.log(`meta por página: ${c.rota}`)
}

// Endereço que não existe: a Vercel serve este arquivo com status 404 e o React mostra "Página não encontrada".
await writeFile(new URL('404.html', dist), base)
console.log('meta por página: 404.html')
