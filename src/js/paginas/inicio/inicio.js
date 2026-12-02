import './inicio.css'
import { escapar } from '../../util/formatos.js'

const ASSUNTOS = [
  { nome: 'Romance', icone: 'heart', cor: 'rosa' },
  { nome: 'Ficção científica', icone: 'rocket', cor: 'lilas' },
  { nome: 'História', icone: 'landmark', cor: 'dourado' },
  { nome: 'Biologia', icone: 'leaf', cor: 'verde' },
  { nome: 'Programação', icone: 'code-xml', cor: 'azul' },
  { nome: 'Filosofia', icone: 'feather', cor: 'terracota' },
]

// Tela 1 · Início: a pergunta do app e o campo de busca.
function inicio(app) {
  app.innerHTML = `
    <section class="tela inicio">
      <div class="inicio__chamada">
        <p class="inicio__marca">
          O que devo ler
        </p>
        <div class="inicio__ilustracao" aria-hidden="true">
          <span class="inicio__estrela inicio__estrela--esquerda">✦</span>
          <span class="inicio__estrela inicio__estrela--direita">✦</span>
          <span class="inicio__estrela inicio__estrela--alta">✧</span>
          <span class="inicio__aspas">“</span>
          <span class="inicio__livro">
            <span class="inicio__pagina inicio__pagina--esquerda"></span>
            <span class="inicio__pagina inicio__pagina--direita"></span>
          </span>
        </div>
        <h1 class="inicio__titulo">O que eu leio agora?</h1>
        <p class="inicio__descricao">
          Digite um assunto, um título ou um autor e veja que livros existem sobre ele.
        </p>

        <form class="inicio__form" id="form-busca" role="search">
          <label class="inicio__campo">
            <span class="oculto">Assunto, título ou autor</span>
            <input id="input-busca" type="search"
                   placeholder="Assunto, título ou autor..." autocomplete="off">
          </label>
          <button class="inicio__ir botao botao--destaque" type="submit">
            Buscar
          </button>
        </form>
      </div>

      <section class="tela__secao inicio__explorar">
        <h2 class="tela__subtitulo">Assuntos para começar</h2>
        <ul class="inicio__assuntos">
          ${ASSUNTOS.map(({ nome, icone, cor }) => `
            <li>
              <a class="inicio__assunto inicio__assunto--${cor}" href="#/resultados?q=${encodeURIComponent(nome)}">
                <i data-lucide="${icone}" aria-hidden="true"></i>
                <span>${escapar(nome)}</span>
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
