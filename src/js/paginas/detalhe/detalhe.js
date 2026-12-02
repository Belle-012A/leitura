import './detalhe.css'
import { buscarLivro } from '../../servicos/api.js'
import { guardar, ler, quandoGuardou } from '../../servicos/cache.js'
import { alternarFavorito, estaSalvo } from '../../armazenamento/favoritos.js'
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { esqueleto } from '../../componentes/esqueleto/esqueleto.js'
import { mostrarFalha } from '../../componentes/falha/falha.js'
import { atualizarMarcador, marcador } from '../../componentes/marcador/marcador.js'
import { vazio } from '../../componentes/vazio/vazio.js'
import { escapar, formatarHora } from '../../util/formatos.js'
import { saiuDaTela } from '../../util/tela.js'

// Tela 3 · Detalhe: um livro escolhido, aberto pelo id na rota (#/detalhe/OL27448W).
// Tem de funcionar depois de F5: o id vem do endereço, não de memória.

function chaveDoLivro(id) {
  return `livro:${id}`
}

// A Open Library às vezes manda a descrição com marcas de markdown (**texto**).
// A tela mostra o texto, sem interpretar essas marcas.
function textoDaDescricao(texto) {
  return String(texto).replaceAll('**', '')
}

function avisoDeCache(quando) {
  if (!quando) return ''
  return `
    <p class="aviso" role="status">
      <i data-lucide="wifi-off"></i>
      Sem internet: dados de ${formatarHora(quando)}.
    </p>`
}

function htmlDoLivro(livro, quando) {
  const autores = livro.autores.length
    ? livro.autores.map(escapar).join(', ')
    : 'Autor não informado'
  const ano = livro.ano
    ? `<p class="detalhe__meta">Publicado em ${escapar(livro.ano)}</p>`
    : ''
  const capa = livro.capa
    ? `<img src="${escapar(livro.capa)}" alt="Capa de ${escapar(livro.titulo)}">`
    : `<div class="detalhe__sem-capa" aria-hidden="true"><i data-lucide="book"></i></div>`
  const assuntos = livro.assuntos.length
    ? `<ul class="detalhe__assuntos">
        ${livro.assuntos.map(assunto => `
          <li>
            <a class="detalhe__assunto" href="#/resultados?q=${encodeURIComponent(assunto)}">
              ${escapar(assunto)}
            </a>
          </li>`).join('')}
      </ul>`
    : ''
  const descricao = livro.descricao
    ? `<p class="detalhe__descricao">${escapar(textoDaDescricao(livro.descricao))}</p>`
    : ''

  return `
    <section class="tela detalhe">
      ${avisoDeCache(quando)}
      <article class="detalhe__miolo">
        <div class="detalhe__capa">${capa}</div>
        <div class="detalhe__info">
          <h2 class="detalhe__titulo">${escapar(livro.titulo)}</h2>
          <p class="detalhe__meta">${autores}</p>
          ${ano}
        </div>
      </article>
      ${assuntos}
      ${descricao}
    </section>`
}

function adicionarEventos(livro, endereco) {
  const botao = document.getElementById('btn-favorito')
  if (!botao) return

  botao.addEventListener('click', async () => {
    botao.disabled = true
    try {
      const salvo = await alternarFavorito(livro)
      if (saiuDaTela(endereco)) return
      atualizarMarcador(botao, salvo, livro.titulo)
    } finally {
      if (!saiuDaTela(endereco)) {
        botao.disabled = false
      }
    }
  })
}

async function desenharLivro(app, livro, quando, endereco) {
  const salvo = await estaSalvo(livro.chave).catch(() => false)
  if (saiuDaTela(endereco)) return

  const topo = cabecalho({
    titulo: 'Detalhe',
    voltar: '#/resultados',
    acoes: marcador({ salvo, titulo: livro.titulo, id: 'btn-favorito' }),
  })
  app.innerHTML = `${topo}${htmlDoLivro(livro, quando)}`
  adicionarEventos(livro, endereco)
}

function desenharVazio(app, topo, titulo, texto) {
  app.innerHTML = `${topo}${vazio({
    icone: 'book-x',
    titulo,
    texto,
    acao: { href: '#/inicio', texto: 'Voltar ao início' },
  })}`
}

async function detalhe(app, parametros) {
  const id = parametros.get('id')
  const topo = cabecalho({ titulo: 'Detalhe', voltar: '#/resultados' })
  const endereco = window.location.hash

  if (!id) {
    desenharVazio(app, topo, 'Livro sem identificação', 'Este endereço não traz o código do livro.')
    return
  }

  app.innerHTML = `${topo}<section class="tela">${esqueleto(1)}</section>`

  const chave = chaveDoLivro(id)
  let livro
  try {
    livro = await buscarLivro(id)
  } catch (erro) {
    if (saiuDaTela(endereco)) return
    if (erro.semConexao) {
      const guardado = ler(chave)
      if (guardado) {
        await desenharLivro(app, guardado, quandoGuardou(chave), endereco)
        return
      }
    }
    mostrarFalha(app, erro, () => detalhe(app, parametros), topo)
    return
  }

  if (saiuDaTela(endereco)) return

  if (livro === null) {
    desenharVazio(
      app,
      topo,
      'Livro não encontrado',
      'Esse código não corresponde a um livro no catálogo.',
    )
    return
  }

  guardar(chave, livro)
  await desenharLivro(app, livro, null, endereco)
}

export default {
  url: '#/detalhe/:id',
  label: '',
  icon: 'book-open',
  aba: '#/resultados',
  pagina: detalhe,
}
