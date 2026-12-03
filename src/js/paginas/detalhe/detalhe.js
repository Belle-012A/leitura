import './detalhe.css'
import { buscarLivro, falhaTemporaria } from '../../servicos/api.js'
import { guardar, ler, quandoGuardou } from '../../servicos/cache.js'
import { alternarFavorito, estaSalvo } from '../../armazenamento/favoritos.js'
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { esqueleto } from '../../componentes/esqueleto/esqueleto.js'
import { mostrarFalha, avisoDeCache, ligarNovaTentativa } from '../../componentes/falha/falha.js'
import { atualizarMarcador, marcador } from '../../componentes/marcador/marcador.js'
import { vazio } from '../../componentes/vazio/vazio.js'
import { escapar } from '../../util/formatos.js'
import { enderecoDaCapa } from '../../util/capas.js'
import { saiuDaTela } from '../../util/tela.js'

// Tela 3 · Detalhe: um livro escolhido, aberto pelo id na rota (#/detalhe/OL27448W).
// Tem de funcionar depois de F5: o id vem do endereço, não de memória.

// esse é uma função auxiliar bem simples, onde ela vai padronizar o nome da chave que vai 
// ser usada pra guardar o livro no cache, e essa chave vai ser única por livro, 
// então ela vai usar o id do livro. Por exemplo, se o id for OL27448W, a chave vai ser 
// livro:OL27448W.
function chaveDoLivro(id) {
  return `livro:${id}`
}

// Formatação limitada a texto escapado e elementos fixos. Links ficam como texto.
function htmlDaDescricao(descricao) {
  const texto = String(descricao ?? '').trim()
    .replace(/!?\[([^\]\n]*)\]\([^\n)]*\)/g, '$1')
    .replace(/^[ \t]{0,3}(?:#{1,6}|>) +/gm, '')
    .trim()
  if (!texto) return '<p class="apoio">Descrição indisponível</p>'

  return texto.split(/\r?\n(?:[ \t]*\r?\n)+/).map(paragrafo => {
    const html = escapar(paragrafo).replace(/(\*\*|__|\*|_|`)([^\n]+?)\1/g, (_, marca, conteudo) => {
      const tag = marca.length === 2 ? 'strong' : marca === '`' ? 'code' : 'em'
      return `<${tag}>${conteudo}</${tag}>`
    })
    return `<p>${html}</p>`
  }).join('')
}

function htmlDoLivro(livro, aviso) {
  const autores = livro.autores.length
    ? livro.autores.map(escapar).join(', ')
    : 'Autor não informado'
  const ano = livro.ano
    ? `<p class="detalhe__meta">Publicado em ${escapar(livro.ano)}</p>`
    : ''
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
  return `
    <section class="tela detalhe">
      ${aviso}
      <article class="cartao detalhe__miolo">
        <div class="detalhe__capa">
          <div class="detalhe__sem-capa"><i data-lucide="book-open" aria-hidden="true"></i><span>Sem capa</span></div>
        </div>
        <div class="detalhe__info">
          <h2 class="detalhe__titulo">${escapar(livro.titulo)}</h2>
          <p class="detalhe__meta">${autores}</p>
          ${ano}
        </div>
      </article>
      <section class="cartao detalhe__descricao" aria-labelledby="detalhe-descricao">
        <h2 class="tela__subtitulo" id="detalhe-descricao">Descrição</h2>
        ${htmlDaDescricao(livro.descricao)}
      </section>
      ${assuntos}
    </section>`
}

// botao de favorito: quando o usuário clica, alterna entre salvo e não salvo, e muda o ícone.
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

// evita imagens quebradas: tenta carregar a capa do livro, se não tiver, tenta a capa da busca, se não tiver, mostra o ícone de sem capa.
function carregarCapa(app, livro, capaDaBusca) {
  const capas = [...new Set([livro.capa, capaDaBusca].map(enderecoDaCapa).filter(Boolean))]
  const quadro = app.querySelector('.detalhe__capa')
  const alternativa = quadro?.firstElementChild
  if (!quadro || !alternativa) return

  function carregarProximaCapa() {
    const endereco = capas.shift()
    if (!endereco) return
    const imagem = document.createElement('img')
    imagem.alt = `Capa de ${livro.titulo}`
    imagem.addEventListener('load', () => {
      alternativa.replaceWith(imagem)
    }, { once: true })
    imagem.addEventListener('error', carregarProximaCapa, { once: true })
    imagem.src = endereco
  }

  carregarProximaCapa()
}

async function desenharLivro(app, { voltar, livro, capaDaBusca, aviso = '', endereco }) {
  const salvo = await estaSalvo(livro.chave).catch(() => false)
  if (saiuDaTela(endereco)) return

  const topo = cabecalho({
    titulo: 'Detalhe',
    voltar,
    acoes: marcador({ salvo, titulo: livro.titulo, id: 'btn-favorito' }),
  })
  app.innerHTML = `${topo}${htmlDoLivro(livro, aviso)}`
  adicionarEventos(livro, endereco)
  carregarCapa(app, livro, capaDaBusca)
}

function desenharVazio(app, topo, titulo, texto) {
  app.innerHTML = `${topo}${vazio({
    icone: 'book-x',
    titulo,
    texto,
    acao: { href: '#/inicio', texto: 'Voltar ao início' },
  })}`
}

// vai orquestrar a tela de detalhe: pega o id do livro da rota, busca os dados no backend, guarda no cache, e desenha a tela. Se falhar, mostra mensagem de erro.
async function detalhe(app, parametros, { silencioso = false } = {}) {
  const id = parametros.get('id')
  const termo = parametros.get('q')?.trim()
  const voltar = termo ? `#/resultados?q=${encodeURIComponent(termo)}` : '#/resultados'
  const topo = cabecalho({ titulo: 'Detalhe', voltar })
  const endereco = window.location.hash

  if (!id) {
    desenharVazio(app, topo, 'Livro sem identificação', 'Este endereço não traz o código do livro.')
    return
  }

  if (!silencioso) {
    app.innerHTML = `${topo}<section class="tela">${esqueleto(1)}</section>`
  }

  const busca = termo || ler('ultima-busca')
  const resultadosGuardados = busca ? ler(`busca:${busca}`) : null
  const capaDaBusca = Array.isArray(resultadosGuardados)
    ? resultadosGuardados.find(item => item?.id === id)?.capa
    : null
  const chave = chaveDoLivro(id)
  let livro
  try {
    livro = await buscarLivro(id)
  } catch (erro) {
    if (saiuDaTela(endereco)) return
    if (silencioso) return
    const tentarDeNovo = opcoes => detalhe(app, parametros, opcoes)
    if (falhaTemporaria(erro)) {
      const guardado = ler(chave)
      if (guardado) {
        const aviso = avisoDeCache(quandoGuardou(chave), !navigator.onLine)
        await desenharLivro(app, { voltar, livro: guardado, capaDaBusca, aviso, endereco })
        ligarNovaTentativa(app, tentarDeNovo)
        return
      }
    }
    mostrarFalha(app, erro, tentarDeNovo, topo)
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
  await desenharLivro(app, { voltar, livro, capaDaBusca, endereco })
}

export default {
  url: '#/detalhe/:id',
  label: '',
  icon: 'book-open',
  aba: '#/resultados',
  pagina: detalhe,
}
