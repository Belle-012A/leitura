import './resultados.css'
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { esqueleto } from '../../componentes/esqueleto/esqueleto.js'
import { mostrarFalha, avisoDeCache, ligarNovaTentativa } from '../../componentes/falha/falha.js'
import { vazio } from '../../componentes/vazio/vazio.js'
import { buscarLivros, falhaTemporaria } from '../../servicos/api.js'
import { guardar, ler, quandoGuardou } from '../../servicos/cache.js'
import { escapar } from '../../util/formatos.js'
import { enderecoDaCapa } from '../../util/capas.js'
import { saiuDaTela } from '../../util/tela.js'

const compararTitulo = new Intl.Collator('pt-BR', { sensitivity: 'base' }).compare
const chaveUltimaBusca = 'ultima-busca'

function desenharVazio(app, topo, titulo, texto, aviso = '') {
  app.innerHTML = `
    ${topo}
    <section class="tela resultados">
      ${aviso}
      ${vazio({ titulo, texto, acao: { href: '#/inicio', texto: 'Voltar para a busca' } })}
    </section>`
}

function cartaoLivro(livro, termo) {
  const titulo = escapar(livro.titulo.trim() || 'Título indisponível')
  const autores = livro.autores.filter(autor => autor.trim()).join(', ')
  const endereco = enderecoDaCapa(livro.capa)
  const capa = endereco
    ? `<img class="resultados__imagem" src="${endereco}" alt="" loading="lazy">`
    : ''

  return `
    <li>
      <a class="cartao resultados__cartao" href="#/detalhe/${encodeURIComponent(livro.id)}?q=${encodeURIComponent(termo)}">
        <div class="resultados__capa" aria-hidden="true">
          <span>Sem capa</span>
          ${capa}
        </div>
        <div class="resultados__ficha">
          <h2 class="resultados__titulo">${titulo}</h2>
          <p class="apoio resultados__autor">${escapar(autores || 'Autoria indisponível')}</p>
          <p class="apoio resultados__ano">${escapar(livro.ano ?? 'Ano indisponível')}</p>
        </div>
      </a>
    </li>`
}

function adicionarEventos(app, livros, termo) {
  const ordem = app.querySelector('.resultados__ordem')
  const lista = app.querySelector('.resultados__lista')

  const porTitulo = (a, b) => compararTitulo(a.titulo, b.titulo)
  const porAno = (a, b) => (b.ano ?? -Infinity) - (a.ano ?? -Infinity) || porTitulo(a, b)

  function ordenarLista() {
    const comparador = ordem.value === 'ano' ? porAno : porTitulo
    lista.innerHTML = [...livros].sort(comparador).map(livro => cartaoLivro(livro, termo)).join('')
  }

  lista.addEventListener('error', evento => {
    if (evento.target.matches('.resultados__imagem')) evento.target.hidden = true
  }, true)
  ordem.addEventListener('change', ordenarLista)
  ordenarLista()
}

function desenharResultados(app, topo, livros, termo, aviso = '') {
  if (livros.length === 0) {
    desenharVazio(app, topo, 'Nenhum livro encontrado', 'Tente buscar outro assunto, título ou autor.', aviso)
    return
  }

  app.innerHTML = `
    ${topo}
    <section class="tela resultados">
      ${aviso}
      <label class="resultados__controle">
        <span>Ordenar por</span>
        <select class="resultados__ordem">
          <option value="titulo">Título (A–Z)</option>
          <option value="ano">Ano (mais recente primeiro)</option>
        </select>
      </label>
      <ul class="lista resultados__lista"></ul>
    </section>`
  adicionarEventos(app, livros, termo)
}

async function resultados(app, parametros, { silencioso = false } = {}) {
  if (!parametros.has('q')) {
    const ultimaBusca = ler(chaveUltimaBusca)
    if (typeof ultimaBusca === 'string' && ultimaBusca.trim()) {
      window.location.replace(`#/resultados?q=${encodeURIComponent(ultimaBusca)}`)
      return
    }
  }

  const termo = (parametros.get('q') || '').trim()
  const titulo = termo ? `Resultados para “${escapar(termo)}”` : 'Resultados'
  const topo = cabecalho({ titulo, voltar: '#/inicio' })

  if (!termo) {
    desenharVazio(app, topo, 'O que você quer ler?', 'Digite um assunto, um título ou um autor no Início.')
    return
  }

  const endereco = window.location.hash
  const chave = `busca:${termo}`
  guardar(chaveUltimaBusca, termo)
  if (!silencioso) {
    app.innerHTML = `${topo}<section class="tela resultados resultados--carregando">${esqueleto()}</section>`
  }

  let livros
  try {
    livros = await buscarLivros(termo)
  } catch (erro) {
    if (saiuDaTela(endereco)) return
    if (silencioso) return
    const tentarDeNovo = opcoes => resultados(app, parametros, opcoes)
    if (falhaTemporaria(erro)) {
      const guardados = ler(chave)
      if (guardados !== null) {
        const aviso = avisoDeCache(quandoGuardou(chave), !navigator.onLine)
        desenharResultados(app, topo, guardados, termo, aviso)
        ligarNovaTentativa(app, tentarDeNovo)
        return
      }
    }
    mostrarFalha(app, erro, tentarDeNovo, topo)
    app.querySelector('.falha').classList.add('resultados__falha')
    return
  }

  if (saiuDaTela(endereco)) return
  guardar(chave, livros)
  desenharResultados(app, topo, livros, termo)
}

export default {
  url: '#/resultados',
  label: 'Resultados',
  icon: 'book-open',
  pagina: resultados,
}
