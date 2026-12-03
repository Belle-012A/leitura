// Casco do app (service worker) para o npm run dev e o dist.
// Guarda HTML, CSS, JS (grafo do Vite: /js/main.js, /@vite/client, /css/…)
// para o F5 sem internet não cair no dinossauro nem em página em branco.
// Os LIVROS continuam em cache.js (localStorage). Este arquivo NÃO é a API.
//
// Pedido da página (aquecer): o worker guarda a lista mesmo se um URL falhar.
// Offline: devolve o casco pelo pathname (ignora ?v= do Vite). O fetch que
// falha no Network (duplicata do sw.js) é ignorado quando o casco já tem o arquivo.
// Pedidos da API e de fetch/XHR passam direto: o api.js precisa falar
// com o backend. O casco só intercepta documento, script, estilo, etc.

const CACHE = 'oql-casco-v5'

const ESSENCIAIS = [
  './',
  './index.html',
  './js/main.js',
  './js/servicos/casco.js',
  './css/style.css',
  './css/tokens.css',
  './css/base.css',
  './@vite/client',
  './@vite/env',
  './manifest.json',
  './assets/icon/favicon.ico',
  './assets/imgs/logo.png',
]

function ePedidoDaApi(url) {
  const porta = url.port || (url.protocol === 'https:' ? '443' : '80')
  if (porta === '8000') return true
  return url.pathname === '/api' || url.pathname.startsWith('/api/')
}

function eFetchOuXhr(pedido) {
  const destino = pedido.destination
  if (pedido.mode === 'navigate' || destino === 'document') return false
  return !destino || destino === 'empty'
}

function eNavegacao(pedido) {
  return pedido.mode === 'navigate' || pedido.destination === 'document'
}

function chaveDoCasco(pedidoOuUrl) {
  const url = new URL(
    typeof pedidoOuUrl === 'string' ? pedidoOuUrl : pedidoOuUrl.url,
    self.location.origin,
  )
  return url.origin + url.pathname
}

function tipoDaResposta(resposta) {
  return resposta.headers.get('content-type') || ''
}

function eRespostaValida(pedidoOuUrl, resposta) {
  const caminho = new URL(
    typeof pedidoOuUrl === 'string' ? pedidoOuUrl : pedidoOuUrl.url,
    self.location.origin,
  ).pathname
  const tipo = tipoDaResposta(resposta)
  if (caminho.endsWith('.js') && tipo.includes('text/html')) return false
  if (caminho.startsWith('/css/') && caminho.endsWith('.css') && tipo.includes('javascript')) {
    return false
  }
  return true
}

async function guardarNoCasco(cache, pedidoOuUrl, resposta) {
  if (!resposta || resposta.type === 'opaque') return
  if (!resposta.ok && resposta.status !== 0) return
  if (!eRespostaValida(pedidoOuUrl, resposta)) return
  const chave = chaveDoCasco(pedidoOuUrl)
  try {
    const corpo = await resposta.clone().blob()
    const headers = new Headers(resposta.headers)
    headers.delete('vary')
    await cache.put(chave, new Response(corpo, {
      status: resposta.status,
      statusText: resposta.statusText,
      headers,
    }))
  } catch {
    // um arquivo falhou: os outros ainda entram
  }
}

async function acharNoCasco(cache, pedido) {
  const chave = chaveDoCasco(pedido)
  const direto = await cache.match(chave)
  if (direto) return direto
  const comBusca = await cache.match(pedido, { ignoreSearch: true })
  if (comBusca) return comBusca
  const url = new URL(typeof pedido === 'string' ? pedido : pedido.url, self.location.origin)
  const reqs = await cache.keys()
  const irmao = reqs.find(r => {
    try {
      const u = new URL(r.url)
      return u.origin === url.origin && u.pathname === url.pathname
    } catch {
      return false
    }
  })
  return irmao ? cache.match(irmao) : null
}

function urlDeRede(bruto) {
  const url = new URL(bruto, self.location.origin)
  if (url.searchParams.has('url') || url.searchParams.has('import')) {
    url.search = ''
  }
  return url.href
}

async function puxarEGuardar(cache, url) {
  try {
    const rede = urlDeRede(url)
    const caminho = new URL(rede, self.location.origin).pathname
    const folhaGlobal = caminho.startsWith('/css/') && caminho.endsWith('.css')
    const existente = await acharNoCasco(cache, new Request(rede))
    if (existente && eRespostaValida(rede, existente)) {
      if (!(folhaGlobal && tipoDaResposta(existente).includes('javascript'))) return
    }
    const resposta = await fetch(rede, {
      cache: 'reload',
      credentials: 'same-origin',
      headers: folhaGlobal ? { Accept: 'text/css' } : {},
    })
    await guardarNoCasco(cache, rede, resposta)
  } catch {
    // 404 ou offline: ignora (ex.: /src/js/main.js no Vite com root em src/)
  }
}

async function preencherCasco() {
  const cache = await caches.open(CACHE)
  await Promise.all(ESSENCIAIS.map(url => puxarEGuardar(cache, url)))
}

async function aquecer(urls) {
  if (!Array.isArray(urls)) return
  const cache = await caches.open(CACHE)
  const origem = self.location.origin
  await Promise.all(urls.map(async bruto => {
    try {
      const url = new URL(bruto, origem)
      if (url.origin !== origem) return
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return
      if (ePedidoDaApi(url)) return
      await puxarEGuardar(cache, url.href)
    } catch {
      // um módulo falhou: o F5 ainda pode subir com os que entraram
    }
  }))
}

function forcarRede(pedido) {
  return pedido.cache === 'reload' || pedido.cache === 'no-store'
}

function eFolhaGlobal(pedido) {
  const caminho = new URL(pedido.url, self.location.origin).pathname
  return caminho.startsWith('/css/') && caminho.endsWith('.css')
}

async function responder(pedido) {
  const cache = await caches.open(CACHE)
  const guardado = await acharNoCasco(cache, pedido)
  const guardadoServe = guardado && (
    !eFolhaGlobal(pedido)
    || !tipoDaResposta(guardado).includes('javascript')
  )
  const offline = self.navigator.onLine === false
  // Offline: cache primeiro para o F5 no DevTools não falhar o documento.
  // Online: vai à rede; se a rede falhar, usa o casco (não a API).
  if (guardadoServe && offline && !forcarRede(pedido)) return guardado

  try {
    const resposta = await fetch(pedido)
    await guardarNoCasco(cache, pedido, resposta)
    return resposta
  } catch {
    if (guardadoServe) return guardado
    if (eNavegacao(pedido)) {
      const pagina = await acharNoCasco(cache, './index.html')
        || await acharNoCasco(cache, './')
      if (pagina) return pagina
    }
    return Response.error()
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
  const feito = aquecer(evento.data.urls)
  evento.waitUntil(feito)
  const porta = evento.ports && evento.ports[0]
  if (porta) feito.finally(() => porta.postMessage({ tipo: 'aquecido' }))
})

self.addEventListener('fetch', evento => {
  if (evento.request.method !== 'GET') return
  const url = new URL(evento.request.url)
  if (url.origin !== self.location.origin) return
  if (ePedidoDaApi(url)) return
  if (eFetchOuXhr(evento.request)) return
  evento.respondWith(responder(evento.request))
})
