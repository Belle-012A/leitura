import './inicio.css'
import { escapar } from '../../util/formatos.js'

// Assuntos de partida: atalhos para a busca, para quem não sabe o que digitar.
const ASSUNTOS = ['Romance', 'Ficção científica', 'História', 'Biologia', 'Programação', 'Filosofia']

// Tela 1 · Início: a pergunta do app e o campo de busca.
// Layout reaproveitado do Troca de Livros (buscar.js); o que muda é o texto.
// TODO (integrante 2): nada a ligar aqui além da navegação. A busca em si
// acontece na tela de Resultados, que lê o parâmetro ?q=.
function inicio(app) {
  app.innerHTML = `
    <section class="tela inicio">
      <p class="inicio__marca">
        <i data-lucide="book-open"></i> O que devo ler
      </p>

      <div class="inicio__chamada">
        <h1 class="inicio__titulo">O que eu leio agora?</h1>
        <p class="inicio__descricao">
          Digite um assunto, um título ou um autor e veja que livros existem sobre ele.
        </p>

        <form class="inicio__form" id="form-busca" role="search">
          <label class="inicio__campo">
            <i data-lucide="search"></i>
            <span class="oculto">Assunto, título ou autor</span>
            <input id="input-busca" type="search"
                   placeholder="Assunto, título ou autor..." autocomplete="off">
          </label>
          <button class="inicio__ir botao botao--destaque" type="submit" aria-label="Buscar livros">
            <i data-lucide="arrow-right"></i>
          </button>
        </form>
      </div>

      <section class="tela__secao">
        <h2 class="tela__subtitulo">Assuntos para começar</h2>
        <ul class="inicio__assuntos">
          ${ASSUNTOS.map(assunto => `
            <li>
              <a class="inicio__assunto" href="#/resultados?q=${encodeURIComponent(assunto)}">
                ${escapar(assunto)}
              </a>
            </li>`).join('')}
        </ul>
      </section>

      <footer class="inicio__rodape">
        <p>Dados da Open Library, uma biblioteca aberta na internet.</p>
        <a class="botao botao--texto" href="#/sobre">Sobre o app</a>
      </footer>
    </section>`

  adicionarEventos()
}

function adicionarEventos() {
  const form = document.getElementById('form-busca')
  const campo = document.getElementById('input-busca')

  form.addEventListener('submit', evento => {
    evento.preventDefault()
    const termo = campo.value.trim()
    if (!termo) {
      campo.focus()
      return
    }
    // a busca vira parâmetro da rota: #/resultados?q=café
    window.location.hash = `#/resultados?q=${encodeURIComponent(termo)}`
  })
}

export default {
  url: '#/inicio',
  label: 'Início',
  icon: 'house',
  pagina: inicio,
}
