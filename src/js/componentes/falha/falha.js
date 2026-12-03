import './falha.css'
import { createIcons, icons } from 'lucide'
import { escapar, formatarHora } from '../../util/formatos.js'

function avisoDeCache(quando, semInternet) {
  const estado = semInternet ? 'Sem internet' : 'Serviço temporariamente indisponível'
  const dados = quando ? `dados de ${formatarHora(quando)}` : 'dados guardados'
  return `
    <div class="aviso aviso--cache">
      <p role="status">${estado} · dados anteriores (${dados}).</p>
      <button class="botao botao--texto" type="button" data-tentar-cache>Tentar de novo</button>
    </div>`
}

let aoReconectar = null
let reconexaoLigada = false
let ultimoRetry = 0
let tentativaEmCurso = false

function limparReconexao() {
  aoReconectar = null
}

function dispararReconexao() {
  const agora = Date.now()
  if (agora - ultimoRetry < 1500) return
  aoReconectar?.()
}

function observarReconexao() {
  if (reconexaoLigada) return
  reconexaoLigada = true
  window.addEventListener('online', dispararReconexao)
  window.addEventListener('focus', dispararReconexao)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') dispararReconexao()
  })
}

function ligarNovaTentativa(app, tentarDeNovo) {
  const botao = app.querySelector('#btn-tentar, [data-tentar-cache]')
  if (!botao) return
  observarReconexao()

  async function tentar(silencioso) {
    if (tentativaEmCurso) return
    ultimoRetry = Date.now()
    tentativaEmCurso = true
    aoReconectar = null
    if (!silencioso) botao.disabled = true
    try {
      await tentarDeNovo({ silencioso: Boolean(silencioso) })
      createIcons({ icons })
    } finally {
      tentativaEmCurso = false
      if (botao.isConnected) {
        botao.disabled = false
        if (!aoReconectar) aoReconectar = () => tentar(true)
      }
    }
  }

  aoReconectar = () => tentar(true)
  botao.addEventListener('click', () => tentar(false))
}

// A tela inteira não carregou (regra A3: estado de erro e de sem internet).
// erro.semConexao vem do api.js quando o aparelho não alcançou a rede.
// topo: o cabeçalho da tela, para a pessoa não ficar sem o "voltar".
function mostrarFalha(app, erro, tentarDeNovo, topo = '') {
  const semConexao = Boolean(erro.semConexao && !navigator.onLine)
  app.innerHTML = `
    ${topo}
    <section class="falha" role="alert">
      <i data-lucide="${semConexao ? 'wifi-off' : 'triangle-alert'}" class="falha__icone"></i>
      <h2 class="falha__titulo">${semConexao ? 'Sem internet' : 'Não deu para carregar'}</h2>
      <p class="falha__texto">${escapar(erro.message)}</p>
      <button class="botao botao--destaque" id="btn-tentar" type="button">
        <i data-lucide="rotate-cw"></i> Tentar de novo
      </button>
    </section>`
  createIcons({ icons })

  ligarNovaTentativa(app, tentarDeNovo)
}

export { mostrarFalha, avisoDeCache, ligarNovaTentativa, limparReconexao }
