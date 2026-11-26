import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { escapar } from '../../util/formatos.js'

// Tela 3 · Detalhe: um livro escolhido, aberto pelo id na rota (#/detalhe/42).
// Tem de funcionar depois de F5: por isso lê o id do endereço, não de memória.
//
// TODO (integrante 1):
//   1. const id = parametros.get('id')   -> ex.: "OL27448W"
//   2. desenhar o esqueleto; buscarLivro(`/works/${id}`) dentro de try/catch
//   3. saiuDaTela(endereco) depois de todo await
//   4. erro -> mostrarFalha(...)  |  null (não existe) -> vazio(...)  |  livro -> tela
//   5. sem internet -> cache (regra A4) com aviso "dados de 14h32"
// TODO (integrante 3): botão de favorito (alternarFavorito, servicos da armazenamento/favoritos.js)
//   Depois que a tela de detalhe estiver pronta.
function detalhe(app, parametros) {
  const id = parametros.get('id')
  app.innerHTML = `
    ${cabecalho({ titulo: 'Detalhe', voltar: '#/resultados' })}
    <section class="tela">
      <p class="apoio">Detalhe do livro ${id ? `(id ${escapar(id)})` : 'sem id'}. Esta tela ainda não está ligada à API.</p>
    </section>`
}

export default {
  url: '#/detalhe/:id',
  label: '',                 // fora do menu: abre pelos resultados
  icon: 'book-open',
  aba: '#/resultados',       // o menu Resultados fica aceso aqui
  pagina: detalhe,
}
