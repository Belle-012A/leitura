// armazenamento/favoritos.js: os livros que a pessoa salvou, guardados no aparelho.
//
// RECURSO NATIVO: @capacitor/preferences (já instalado). Esta é a parte que
// conta como recurso nativo na prova (o tema 8 sugere Preferences).
// Guarde um JSON com a lista sob uma chave só. No navegador o Capacitor usa
// localStorage; no celular, o armazenamento nativo. Nenhuma permissão é pedida.
//
// Cada favorito guarda o que a tela precisa para desenhar sem a API:
//   { chave, titulo, autores, ano, capa, salvoEm }
import { Preferences } from '@capacitor/preferences'

const CHAVE_FAVORITOS = 'oql-favoritos'

function extrairId(chave) {
  return String(chave ?? '').trim().split('/').filter(Boolean).pop() || ''
}

function normalizarChave(chave) {
  const id = extrairId(chave)
  return id ? `/works/${id}` : ''
}

function resumirLivro(livro) {
  return {
    chave: normalizarChave(livro?.chave || livro?.id),
    titulo: livro?.titulo ?? '',
    autores: Array.isArray(livro?.autores) ? livro.autores : [],
    ano: livro?.ano ?? null,
    capa: livro?.capa ?? null,
    salvoEm: Date.now(),
  }
}

async function salvarLista(lista) {
  await Preferences.set({
    key: CHAVE_FAVORITOS,
    value: JSON.stringify(lista),
  })
}

async function listarFavoritos() {
  const { value } = await Preferences.get({ key: CHAVE_FAVORITOS })
  if (!value) return []

  try {
    const dados = JSON.parse(value)
    if (!Array.isArray(dados)) return []
    return dados
      .filter(item => item && typeof item === 'object' && extrairId(item.chave))
      .map(item => ({
        chave: normalizarChave(item.chave),
        titulo: item.titulo ?? '',
        autores: Array.isArray(item.autores) ? item.autores : [],
        ano: item.ano ?? null,
        capa: item.capa ?? null,
        salvoEm: typeof item.salvoEm === 'number' ? item.salvoEm : null,
      }))
  } catch {
    return []
  }
}

async function estaSalvo(chave) {
  const alvo = normalizarChave(chave)
  if (!alvo) return false
  const lista = await listarFavoritos()
  return lista.some(item => item.chave === alvo)
}

async function alternarFavorito(livro) {
  const alvo = normalizarChave(livro?.chave || livro?.id)
  if (!alvo) {
    throw new Error('Livro sem identificação para salvar nos favoritos.')
  }

  const lista = await listarFavoritos()
  const existe = lista.some(item => item.chave === alvo)
  const novaLista = existe
    ? lista.filter(item => item.chave !== alvo)
    : [resumirLivro(livro), ...lista]

  await salvarLista(novaLista)
  return !existe
}

export { listarFavoritos, estaSalvo, alternarFavorito }
