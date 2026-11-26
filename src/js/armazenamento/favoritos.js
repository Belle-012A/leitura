// armazenamento/favoritos.js: os livros que a pessoa salvou, guardados no aparelho.
//
// RECURSO NATIVO: @capacitor/preferences (já instalado). Esta é a parte que
// conta como recurso nativo na prova (o tema 8 sugere Preferences).
// Guarde um JSON com a lista sob uma chave só. No navegador o Capacitor usa
// localStorage; no celular, o armazenamento nativo. Nenhuma permissão é pedida.
//
// Cada favorito guarda o que a tela precisa para desenhar sem a API:
//   { chave, titulo, autores, ano, capa, salvoEm }
//
// Quem implementa: integrante 3.
// TODO: listarFavoritos() -> Promise<Favorito[]>
// TODO: estaSalvo(chave) -> Promise<boolean>
// TODO: alternarFavorito(livro) -> Promise<boolean>   (salva se não estava; tira se estava; devolve "ficou salvo?")

async function listarFavoritos() {
  throw new Error('listarFavoritos ainda não foi implementada')
}

async function estaSalvo(chave) {
  throw new Error('estaSalvo ainda não foi implementada')
}

async function alternarFavorito(livro) {
  throw new Error('alternarFavorito ainda não foi implementada')
}

export { listarFavoritos, estaSalvo, alternarFavorito }
