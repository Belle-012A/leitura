import './sobre.css'
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { ultimaAtualizacao } from '../../servicos/cache.js'
import { formatarHora } from '../../util/formatos.js'

// Tela 5 · Sobre: de onde vêm os dados, o link da API e a hora da última atualização.
function sobre(app) {
  const atualizacao = ultimaAtualizacao()
  const textoAtualizacao = atualizacao
    ? `Última atualização guardada às ${formatarHora(atualizacao)}.`
    : 'Ainda não buscamos nada.'

  app.innerHTML = `
    ${cabecalho({ titulo: 'Sobre', voltar: '#/inicio' })}
    <section class="tela sobre">
      <article class="cartao sobre__cartao">
        <h2 class="tela__subtitulo">O que devo ler</h2>
        <p class="sobre__texto">
          Aplicativo para responder à pergunta <strong>“O que eu leio agora?”</strong>,
          permitindo buscar livros por assunto, título ou autor e salvar seus favoritos no aparelho.
        </p>
      </article>

      <article class="cartao sobre__cartao">
        <h2 class="tela__subtitulo">Fonte dos dados</h2>
        <p class="sobre__texto">
          Os dados dos livros (título, autores, ano, capa, assuntos e descrição) vêm da
          <strong>Open Library</strong>, uma biblioteca aberta na internet, sem necessidade de chave de API.
        </p>
        <a class="botao sobre__link"
           href="https://openlibrary.org"
           target="_blank"
           rel="noopener noreferrer">
          <i data-lucide="external-link"></i>
          Abrir Open Library
        </a>
      </article>

      <article class="cartao sobre__cartao">
        <h2 class="tela__subtitulo">Última atualização</h2>
        <p class="sobre__atualizacao">
          <i data-lucide="clock"></i>
          <span>${textoAtualizacao}</span>
        </p>
      </article>

      <article class="cartao sobre__cartao">
        <h2 class="tela__subtitulo">Armazenamento e equipe</h2>
        <p class="sobre__texto">
          Os favoritos ficam salvos localmente com o recurso nativo <strong>Preferences</strong> (Capacitor).
        </p>
        <p class="apoio">
          FATEC Mogi das Cruzes · Anabelle Ackel de Moraes, Roberta Celestino e Gabriela Silveira Lima.
        </p>
      </article>
    </section>`
}

export default {
  url: '#/sobre',
  label: 'Sobre',
  icon: 'info',
  pagina: sobre,
}
