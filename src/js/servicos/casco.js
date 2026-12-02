// servicos/casco.js: registra o service worker que guarda HTML/JS/CSS.
// Sem isto, F5 no modo avião nem chega no detalhe.js: o Chrome mostra o
// dinossauro. Com o casco no Cache Storage, o app sobe e o cache.js lê
// oql-cache:livro:* do localStorage.
//
// Não chama a API e não substitui cache.js. No celular nativo o Capacitor
// já empacota os arquivos, então o worker não é registrado.

const CAMINHO_DO_SW = '/sw.js'

function podeRegistrar() {
  if (!('serviceWorker' in navigator)) return false
  if (!window.location.protocol.startsWith('http')) return false
  if (window.Capacitor?.isNativePlatform?.()) return false
  return true
}

function urlsCarregadas() {
  const pagina = window.location.href.split('#')[0]
  const recursos = performance.getEntriesByType('resource').map(entrada => entrada.name)
  return [pagina, ...recursos]
}

function enviarParaAquecer(registro) {
  const alvo = registro.active
  if (!alvo) return
  alvo.postMessage({ tipo: 'aquecer', urls: urlsCarregadas() })
}

async function registrarCasco() {
  if (!podeRegistrar()) return
  try {
    const registro = await navigator.serviceWorker.register(CAMINHO_DO_SW)
    await navigator.serviceWorker.ready
    enviarParaAquecer(registro)
  } catch {
    // sem casco: o app segue online; só o recarregar offline falha
  }
}

function aquecerCasco() {
  if (!podeRegistrar()) return
  navigator.serviceWorker.getRegistration(CAMINHO_DO_SW)
    .then(registro => {
      if (registro) enviarParaAquecer(registro)
    })
    .catch(() => {})
}

export { registrarCasco, aquecerCasco }
