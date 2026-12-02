import './favoritos.css'
import { createIcons, icons } from 'lucide'
import { alternarFavorito, listarFavoritos } from '../../armazenamento/favoritos.js'
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { esqueleto } from '../../componentes/esqueleto/esqueleto.js'
import { mostrarFalha } from '../../componentes/falha/falha.js'
import { marcador } from '../../componentes/marcador/marcador.js'
import { vazio } from '../../componentes/vazio/vazio.js'
import { escapar } from '../../util/formatos.js'
import { enderecoDaCapa } from '../../util/capas.js'
import { saiuDaTela } from '../../util/tela.js'

// Tela 4 · Favoritos: os livros que a pessoa salvou, guardados no aparelho.
// Não busca na API: lê armazenamento/favoritos.js (Preferences).

function extrairId(chave) {
  return String(chave ?? '').split('/').filter(Boolean).pop() || ''
}

function textoContagem(total) {
  if (total === 1) return '1 livro salvo neste aparelho.'
  return `${total} livros salvos neste aparelho.`
}

function htmlCartao(livro) {
  const id = extrairId(livro.chave)
  const autores = livro.autores.length
    ? livro.autores.map(escapar).join(', ')
    : 'Autor não informado'
  const ano = livro.ano
    ? `<p class="favoritos__meta">Publicado em ${escapar(livro.ano)}</p>`
    : ''
  const endereco = enderecoDaCapa(livro.capa)
  const capa = endereco
    ? `<img src="${endereco}" alt="Capa de ${escapar(livro.titulo)}">`
    : `<div class="favoritos__sem-capa" aria-hidden="true"><i data-lucide="book"></i></div>`

  return `
    <li class="cartao favoritos__cartao">
      <a class="favoritos__link" href="#/detalhe/${encodeURIComponent(id)}">
        <div class="favoritos__capa">${capa}</div>
        <div class="favoritos__info">
          <h2 class="favoritos__titulo">${escapar(livro.titulo)}</h2>
          <p class="favoritos__meta">${autores}</p>
          ${ano}
        </div>
      </a>
      ${marcador({ salvo: true, titulo: livro.titulo, chave: livro.chave })}
    </li>`
}

function renderizarFavoritos(app, topo, lista, endereco, parametros) {
  if (lista.length === 0) {
    app.innerHTML = `${topo}${vazio({
      icone: 'bookmark',
      titulo: 'Nenhum favorito ainda',
      texto: 'Salve os livros que quiser ler depois para encontrá-los aqui mesmo sem internet.',
      acao: { href: '#/inicio', texto: 'Buscar livros' },
    })}`
    return
  }

  app.innerHTML = `
    ${topo}
    <section class="tela favoritos">
      <p class="apoio">${textoContagem(lista.length)}</p>
      <ul class="lista">
        ${lista.map(htmlCartao).join('')}
      </ul>
    </section>`

  adicionarEventos(app, topo, lista, endereco, parametros)
}

function adicionarEventos(app, topo, lista, endereco, parametros) {
  app.querySelector('.lista')?.addEventListener('error', evento => {
    if (!evento.target.matches('.favoritos__capa img')) return
    const placeholder = document.createElement('div')
    placeholder.className = 'favoritos__sem-capa'
    placeholder.setAttribute('aria-hidden', 'true')
    placeholder.innerHTML = '<i data-lucide="book"></i>'
    evento.target.replaceWith(placeholder)
    createIcons({ icons })
  }, true)

  const botoes = app.querySelectorAll('.marcador')

  for (const botao of botoes) {
    botao.addEventListener('click', async () => {
      const chave = botao.dataset.chave
      const livro = lista.find(item => item.chave === chave)
      if (!livro) return

      botao.disabled = true
      try {
        await alternarFavorito(livro)
        if (saiuDaTela(endereco)) return
        const atualizada = await listarFavoritos()
        if (saiuDaTela(endereco)) return
        renderizarFavoritos(app, topo, atualizada, endereco, parametros)
        createIcons({ icons })
      } catch (erro) {
        if (saiuDaTela(endereco)) return
        mostrarFalha(app, erro, () => favoritos(app, parametros), topo)
        createIcons({ icons })
      } finally {
        if (!saiuDaTela(endereco) && botao.isConnected) {
          botao.disabled = false
        }
      }
    })
  }
}

async function favoritos(app, parametros) {
  const topo = cabecalho({ titulo: 'Favoritos', voltar: '#/inicio' })
  const endereco = window.location.hash

  app.innerHTML = `${topo}<section class="tela">${esqueleto(3)}</section>`

  let lista
  try {
    lista = await listarFavoritos()
  } catch (erro) {
    if (saiuDaTela(endereco)) return
    mostrarFalha(app, erro, () => favoritos(app, parametros), topo)
    return
  }

  if (saiuDaTela(endereco)) return

  renderizarFavoritos(app, topo, lista, endereco, parametros)
}

export default {
  url: '#/favoritos',
  label: 'Favoritos',
  icon: 'bookmark',
  pagina: favoritos,
}
