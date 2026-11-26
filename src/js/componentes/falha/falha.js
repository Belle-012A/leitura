import './falha.css'
import { createIcons, icons } from 'lucide'
import { escapar } from '../../util/formatos.js'

// A tela inteira não carregou (regra A3: estado de erro e de sem internet).
// erro.semConexao vem do api.js quando o aparelho não alcançou a rede.
// topo: o cabeçalho da tela, para a pessoa não ficar sem o "voltar".
function mostrarFalha(app, erro, tentarDeNovo, topo = '') {
  const semConexao = Boolean(erro.semConexao)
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

  document.getElementById('btn-tentar').addEventListener('click', async () => {
    await tentarDeNovo()
    createIcons({ icons })
  })
}

export { mostrarFalha }
