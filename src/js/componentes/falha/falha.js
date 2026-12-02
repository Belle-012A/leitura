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

function ligarNovaTentativa(app, tentarDeNovo) {
  const botao = app.querySelector('#btn-tentar, [data-tentar-cache]')
  if (!botao) return
  botao.addEventListener('click', async () => {
    botao.disabled = true
    const carregando = tentarDeNovo()
    createIcons({ icons })
    await carregando
    createIcons({ icons })
  })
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

export { mostrarFalha, avisoDeCache, ligarNovaTentativa }
