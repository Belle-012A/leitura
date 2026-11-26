import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { escapar } from '../../util/formatos.js'

// Tela 2 · Resultados: a lista que veio da API, com ordenação ou filtro feito no app.
// Parâmetro: q (o termo da busca), em #/resultados?q=romance
//
// TODO (integrante 2), nesta ordem:
//   1. desenhar o esqueleto (componentes/esqueleto) enquanto espera
//   2. const livros = await buscarLivros(termo)   (servicos/api.js), dentro de try/catch
//   3. se saiuDaTela(endereco) -> return (depois de todo await)
//   4. erro -> mostrarFalha(...)  |  lista vazia -> vazio(...)  |  lista -> cartões
//   5. sem internet -> ler(cache) + aviso "dados de 14h32" (regra A4)
//   6. critério de ordenação ou filtro feito no app (sem nova chamada à API)
//   Cada item leva a #/detalhe/<id>: o id é a chave da obra sem o prefixo.
async function resultados(app, parametros) {
  const termo = (parametros.get('q') || '').trim()
  const titulo = termo ? `Resultados para “${escapar(termo)}”` : 'Resultados'

  app.innerHTML = `
    ${cabecalho({ titulo, voltar: '#/inicio' })}
    <section class="tela">
      <p class="apoio">Esta tela ainda não está ligada à API. Integrante 2 implementa (ver Divisao-de-Tarefas.md).</p>
    </section>`
}

export default {
  url: '#/resultados',
  label: 'Resultados',
  icon: 'book-open',
  pagina: resultados,
}
