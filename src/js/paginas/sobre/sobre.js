import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'

// Tela 5 · Sobre: de onde vêm os dados, o link da API e a hora da última atualização.
//
// TODO (integrante 3):
//   - texto: a Open Library é a fonte; link para https://openlibrary.org
//   - "Última atualização": quandoGuardou(...) de servicos/cache.js (integrante 1),
//     formatada com formatarHora (util/formatos.js). Sem busca feita: "ainda não buscamos nada".
function sobre(app) {
  app.innerHTML = `
    ${cabecalho({ titulo: 'Sobre', voltar: '#/inicio' })}
    <section class="tela">
      <p class="apoio">Esta tela ainda não está pronta. Integrante 3 implementa (ver Divisao-de-Tarefas.md).</p>
    </section>`
}

export default {
  url: '#/sobre',
  label: 'Sobre',
  icon: 'info',
  pagina: sobre,
}
