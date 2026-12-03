// servicos/api.js: o ÚNICO arquivo do app com fetch (regra A1).
// Nenhuma tela chama fetch: pede livros aqui. Este arquivo fala com o
// BACKEND do app (pasta backend/), que por sua vez consulta a Open Library.
//
// CONTRATO (as telas dependem só disto):
//   buscarLivros(termo)  -> Promise<Livro[]>     lista vazia quando não há resultado
//   buscarLivro(chave)   -> Promise<Livro|null>  null quando o livro não existe
//   erros: Error com a mensagem que a tela mostra; erro.semConexao = true quando
//          o aparelho não alcançou o servidor (a tela mostra o cache, regra A4)
//
// Livro (nomes do APP):
//   { chave: '/works/OL27448W', id: 'OL27448W', titulo, autores: [], ano: 1954 | null,
//     capa: 'https://covers.openlibrary.org/b/id/...-M.jpg' | null, assuntos: [], descricao }
//
// Rotas do backend usadas: GET /api/livros?q=...  e  GET /api/livros/{id}

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

// enderecoDaApi('/api/livros', { q: 'café' }) -> ".../api/livros?q=caf%C3%A9"
// Parâmetro vazio não vai no endereço.

// monta a URL completa da API, incluindo parâmetros de consulta
function enderecoDaApi(caminho, parametros = {}) {
  const url = new URL(caminho, API_URL)
  for (const [nome, valor] of Object.entries(parametros)) {
    if (valor !== '' && valor !== null && valor !== undefined) {
      url.searchParams.set(nome, valor) // usa a classe nativa url pra codificar caracteres especiais automaticamente (ex.: espaço vira %20, acento vira %C3%A9)
    }
  }
  return url.toString()
}

function esperar(ms) {
  return new Promise(resolver => setTimeout(resolver, ms))
}

function erroDeRede() {
  const falha = new Error('Não consegui falar com o servidor. Confira a conexão e tente de novo.')
  falha.semConexao = true
  return falha
}

function erroHttp(resposta, corpo) {
  const motivo = typeof corpo.detail === 'string'
    ? corpo.detail
    : `O servidor respondeu com erro ${resposta.status}. Tente de novo.`
  const falha = new Error(`HTTP ${resposta.status} · ${motivo}`)
  falha.status = resposta.status
  return falha
}

// O único fetch do app. A consulta de uma obra pode tratar 404 como ausência.
// Só lança erro com mensagem para a tela. Sem internet, falha na hora; online,
// tenta de novo um par de vezes (API ainda subindo, recusa de conexão breve).
async function pedir(url, { aceitar404 = false } = {}) {
  const tentativas = navigator.onLine === false ? 1 : 3
  let ultimaFalhaHttp = null

  // coração do app, unico lugar onde tem fetch, onde ele traz o JSON do backend, e onde ele trata falhas de rede e HTTP.

  // esse bloco do for é o que implementa a regra A3: se o fetch falhar, tenta de novo algumas vezes antes de desistir. Se falhar por falta de conexão, não tenta de novo (porque não adianta). Se falhar com erro HTTP 5xx, tenta de novo algumas vezes (porque o backend pode estar subindo). Se falhar com erro HTTP 4xx, não tenta de novo (porque é erro do pedido, não do backend).
  for (let tentativa = 1; tentativa <= tentativas; tentativa++) {
    let resposta
    try {
      resposta = await fetch(url, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
    } catch {
      if (tentativa === tentativas) throw erroDeRede()
      await esperar(300 * tentativa)
      continue
    }

    // aqui o fetch deu certo, mas o backend respondeu com erro HTTP. Se for 404 e aceitar404, devolve null. Se for outro erro HTTP, lança erro com mensagem para a tela. Se for 5xx, tenta de novo algumas vezes antes de desistir.
    if (resposta.status === 404 && aceitar404) return null
    if (!resposta.ok) {
      // o backend explica o motivo em "detail" (422: pedido inválido; 503: Open Library fora)
      const corpo = await resposta.json().catch(() => ({}))
      const falha = erroHttp(resposta, corpo)
      const temporaria = falha.status >= 500 && falha.status < 600
      if (temporaria && tentativa < tentativas) {
        ultimaFalhaHttp = falha
        await esperar(300 * tentativa)
        continue
      }
      throw falha
    }
    return resposta.json()
  }

  throw ultimaFalhaHttp || erroDeRede()
}

// O backend já devolve os nomes do app; aqui garantimos a forma completa,
// para a tela nunca receber um campo faltando (regra A2).
function converterLivro(livro) {
  return {
    chave: livro.chave,
    id: livro.id,
    titulo: livro.titulo ?? '',
    autores: livro.autores ?? [],
    ano: livro.ano ?? null,
    capa: livro.capa ?? null,
    assuntos: livro.assuntos ?? [],
    descricao: livro.descricao ?? '',
  }
}
// depois que os dados chegarem no servidor, essa função vai garantir que mesmo que o back envie 
// um objeto incompleto, essa função vai preencher todos os campos esperados pelo app, 
// usando valores padrão, e isso vai evitar que a tela trave tentando ler propriedades inexistentes. Por exemplo, se o backend enviar { chave: '/works/OL27448W', id: 'OL27448W' },

async function buscarLivros(termo) { // recebe o termo que o usuário digitou  
  const dados = await pedir(enderecoDaApi('/api/livros', { q: termo }))
  if (!Array.isArray(dados)) throw new Error('O serviço de busca retornou uma resposta inválida.')
  return dados.map(converterLivro)
}

// Aceita a chave completa ('/works/OL27448W') ou só o id ('OL27448W').
async function buscarLivro(chave) {
  const id = String(chave).split('/').pop()
  const dados = await pedir(enderecoDaApi(`/api/livros/${encodeURIComponent(id)}`), { aceitar404: true })
  return dados === null ? null : converterLivro(dados)
}

function falhaTemporaria(erro) {
  return Boolean(erro.semConexao || (erro.status >= 500 && erro.status < 600))
}

export { API_URL, enderecoDaApi, pedir, buscarLivros, buscarLivro, converterLivro, falhaTemporaria }
