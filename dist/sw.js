// Casco do app (service worker).
// Guarda index.html, CSS e JS para o F5 sem internet não cair no dinossauro
// do Chrome (ERR_INTERNET_DISCONNECTED). Os LIVROS continuam em cache.js
// (localStorage oql-cache:livro:*). Este arquivo NÃO fala com a Open Library.
//
// Online: tenta a rede primeiro, para o app não ficar preso em JS velho.
// Offline: responde com o que estiver no Cache Storage.
// Pedidos da API (porta 8000 ou /api/) passam direto: o api.js precisa
// falhar com semConexao para o Detalhe mostrar o aviso e o cache.

const CACHE = 'oql-casco-v1'

function ePedidoDaApi(url) {
  return url.port === '8000' || url.pathname.startsWith('/api/')
}

function eNavegacao(pedido) {
  return pedido.mode === 'navigate' || pedido.destination === 'document'
}

async function guardarNoCasco(cache, pedido, resposta) {
  if (!resposta || !resposta.ok || resposta.type === 'opaque') return
  try {
    await cache.put(pedido, resposta.clone())
  } catch {
    // resposta parcial ou header incompatível: o casco segue com o resto
  }
}

async function paginaDoCasco(cache) {
  const candidatos = ['./index.html', './', self.registration.scope]
  for (const url of candidatos) {
    const guardado = await cache.match(url, { ignoreSearch: true })
    if (guardado) return guardado
  }
  return null
}

async function redePrimeiro(pedido) {
  const cache = await caches.open(CACHE)
  try {
    const resposta = await fetch(pedido)
    await guardarNoCasco(cache, pedido, resposta)
    return resposta
  } catch (erro) {
    const guardado = await cache.match(pedido, { ignoreSearch: true })
    if (guardado) return guardado
    if (eNavegacao(pedido)) {
      const pagina = await paginaDoCasco(cache)
      if (pagina) return pagina
    }
    throw erro
  }
}

async function preencherCasco() {
  const cache = await caches.open(CACHE)
  const candidatos = ['./', './index.html', './manifest.json']
  for (const url of candidatos) {
    try {
      const resposta = await fetch(url, { cache: 'reload' })
      if (resposta.ok) await cache.put(url, resposta)
    } catch {
      // um arquivo falhou: os outros ainda entram
    }
  }
}

async function aquecer(urls) {
  if (!Array.isArray(urls)) return
  const cache = await caches.open(CACHE)
  const origem = self.location.origin
  for (const bruto of urls) {
    try {
      const url = new URL(bruto, origem)
      if (url.origin !== origem) continue
      if (url.protocol !== 'http:' && url.protocol !== 'https:') continue
      if (ePedidoDaApi(url)) continue
      const resposta = await fetch(url.href, { credentials: 'same-origin' })
      await guardarNoCasco(cache, url.href, resposta)
    } catch {
      // um módulo falhou: o F5 ainda pode subir com os que entraram
    }
  }
}

self.addEventListener('install', evento => {
  evento.waitUntil(preencherCasco().then(() => self.skipWaiting()))
})

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const nomes = await caches.keys()
    await Promise.all(nomes
      .filter(nome => nome.startsWith('oql-casco-') && nome !== CACHE)
      .map(nome => caches.delete(nome)))
    await self.clients.claim()
  })())
})

self.addEventListener('message', evento => {
  if (evento.data?.tipo !== 'aquecer') return
  evento.waitUntil(aquecer(evento.data.urls))
})

self.addEventListener('fetch', evento => {
  if (evento.request.method !== 'GET') return
  const url = new URL(evento.request.url)
  if (url.origin !== self.location.origin) return
  if (ePedidoDaApi(url)) return
  evento.respondWith(redePrimeiro(evento.request))
})
