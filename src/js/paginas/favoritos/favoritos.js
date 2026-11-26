import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'

// Tela 4 · Favoritos: os livros que a pessoa salvou, guardados no aparelho.
// Não busca na API: lê armazenamento/favoritos.js (Preferences).
//
// TODO (integrante 3):
//   1. listarFavoritos() com estado de carregamento
//   2. vazio: "Nenhum favorito ainda", com saída para o início
//   3. lista de cartões; cada um leva a #/detalhe/<id>
function favoritos(app) {
  app.innerHTML = `
    ${cabecalho({ titulo: 'Favoritos', voltar: '#/inicio' })}
    <section class="tela">
      <p class="apoio">Esta tela ainda não lista os favoritos. Integrante 3 implementa (ver Divisao-de-Tarefas.md).</p>
    </section>`
}

export default {
  url: '#/favoritos',
  label: 'Favoritos',
  icon: 'bookmark',
  pagina: favoritos,
}
