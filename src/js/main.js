import { createIcons, icons } from 'lucide'
import { mapaderotas } from './rotas/rotas.js'
import { navbar } from './navbar/navbar.js'
import naoEncontrada from './paginas/naoEncontrada/naoEncontrada.js'
import { aquecerCasco, registrarCasco } from './servicos/casco.js'
import { limparReconexao } from './componentes/falha/falha.js'

const app = document.getElementById('app')

// "#/detalhe/42?ref=x" -> a rota "#/detalhe/:id" com { id: "42", ref: "x" }.
// Devolve null quando nenhuma rota do mapa casa com o endereço.
function encontrarPagina(hash) {
  const [caminho, query = ''] = hash.replace(/^#/, '').split('?')
  let segmentos = caminho.split('/').filter(Boolean)
  if (segmentos.length === 0) segmentos = ['inicio']       // "#/" vai para o início

  const rota = mapaderotas.find(rota => {
    const padrao = rota.url.replace(/^#\//, '').split('/')
    return padrao.length === segmentos.length
      && padrao.every((parte, i) => parte.startsWith(':') || parte === segmentos[i])
  })
  if (!rota) return null

  const parametros = new URLSearchParams(query)
  rota.url.replace(/^#\//, '').split('/').forEach((parte, i) => {
    if (parte.startsWith(':')) parametros.set(parte.slice(1), segmentos[i])
  })
  return { rota, parametros }
}

async function renderizarPagina() {
  limparReconexao()
  const hash = window.location.hash || '#/inicio'
  const encontrado = encontrarPagina(hash)

  // telas fora do menu dizem, em "aba", qual item do menu fica aceso
  navbar(mapaderotas, encontrado ? (encontrado.rota.aba || encontrado.rota.url) : '')
  window.scrollTo(0, 0)

  if (!encontrado) {
    naoEncontrada.pagina(app)
    createIcons({ icons })
    return
  }

  // a tela desenha o esqueleto até o primeiro await e devolve uma promessa
  const desenhando = encontrado.rota.pagina(app, encontrado.parametros)
  createIcons({ icons })                          // ícones do esqueleto
  await desenhando                                // a resposta da API chegou
  createIcons({ icons })                          // ícones da tela pronta
}

window.addEventListener('hashchange', () => {
  renderizarPagina().finally(aquecerCasco)
})
registrarCasco()
renderizarPagina().finally(aquecerCasco)
