// servicos/casco.js: registra o service worker e aquece o Cache Storage.
// No npm run dev o grafo do Vite (/js/main.js, /@vite/client, /css/style.css,
// lucide em /@fs/…) precisa estar no casco ANTES do F5 offline — senão o
// index.html sobe do SW e a página fica branca (os módulos falham).
// Não chama a API. Não substitui cache.js.
//
const CACHE = 'oql-casco-v4'
const CAMINHO_DO_SW = '/sw.js'

function podeRegistrar() {
  if (!('serviceWorker' in navigator)) return false
  if (!window.location.protocol.startsWith('http')) return false
  if (window.Capacitor?.isNativePlatform?.()) return false
  return true
}

function urlsFixas() {
  const origem = window.location.origin
  return [
    `${origem}/`,
    `${origem}/index.html`,
    `${origem}/js/main.js`,
    `${origem}/js/servicos/casco.js`,
    `${origem}/css/style.css`,
    `${origem}/css/tokens.css`,
    `${origem}/css/base.css`,
    `${origem}/@vite/client`,
    `${origem}/@vite/env`,
    `${origem}/manifest.json`,
    `${origem}/assets/icon/favicon.ico`,
    `${origem}/assets/imgs/logo.png`,
  ]
}

function urlDeRede(bruto) {
  try {
    const url = new URL(bruto, window.location.origin)
    if (url.searchParams.has('url') || url.searchParams.has('import')) {
      url.search = ''
    }
    return url.href
  } catch {
    return null
  }
}

function urlsCarregadas() {
  const pagina = window.location.href.split('#')[0]
  const recursos = performance.getEntriesByType('resource').map(entrada => entrada.name)
  const tags = [...document.querySelectorAll('script[src], link[href]')]
    .map(el => el.src || el.href)
  return [pagina, ...urlsFixas(), ...tags, ...recursos]
    .map(urlDeRede)
    .filter(Boolean)
}

function chaveDoCasco(url) {
  try {
    const abs = new URL(url, window.location.origin)
    if (abs.origin !== window.location.origin) return null
    if (abs.protocol !== 'http:' && abs.protocol !== 'https:') return null
    if (abs.port === '8000' || abs.pathname.startsWith('/api/')) return null
    return abs.origin + abs.pathname
  } catch {
    return null
  }
}

async function guardarLista(urls) {
  const cache = await caches.open(CACHE)
  const vistos = new Set()
  await Promise.all(urls.map(async bruto => {
    const rede = urlDeRede(bruto)
    const chave = chaveDoCasco(rede)
    if (!chave || vistos.has(chave)) return
    vistos.add(chave)
    try {
      const caminho = new URL(rede).pathname
      const folhaGlobal = caminho.startsWith('/css/') && caminho.endsWith('.css')
      const pedido = new Request(rede, {
        cache: 'reload',
        credentials: 'same-origin',
        headers: folhaGlobal ? { Accept: 'text/css' } : {},
      })
      const resposta = await cache.match(chave)
      if (resposta && folhaGlobal) {
        const tipo = resposta.headers.get('content-type') || ''
        if (tipo.includes('javascript')) await cache.delete(chave)
      }
      await cache.add(pedido)
    } catch {
      // 404, duplicata falha, ou já offline: os outros URLs seguem
    }
  }))
}

function enviarParaAquecer(registro, urls) {
  const alvo = registro.active
  if (!alvo) return
  try {
    const canal = new MessageChannel()
    alvo.postMessage({ tipo: 'aquecer', urls }, [canal.port2])
  } catch {
    alvo.postMessage({ tipo: 'aquecer', urls })
  }
}

async function registrarCasco() {
  if (!podeRegistrar()) return
  const urls = urlsCarregadas()
  const noCliente = guardarLista(urls)
  try {
    const registro = await navigator.serviceWorker.register(CAMINHO_DO_SW)
    await navigator.serviceWorker.ready
    enviarParaAquecer(registro, urlsCarregadas())
  } catch {
    // sem worker: o Cache Storage ainda pode servir no próximo F5
  }
  await noCliente
}

function aquecerCasco() {
  if (!podeRegistrar()) return
  const urls = urlsCarregadas()
  guardarLista(urls).catch(() => {})
  navigator.serviceWorker.getRegistration(CAMINHO_DO_SW)
    .then(registro => {
      if (registro) enviarParaAquecer(registro, urls)
    })
    .catch(() => {})
}

export { registrarCasco, aquecerCasco }
