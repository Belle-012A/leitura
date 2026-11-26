// servicos/cache.js: guarda a última resposta de cada busca (regra A4).
// Sem internet, a tela mostra o que está aqui, com o aviso "dados de 14h32".
//
// Usa localStorage de propósito: o Preferences (recurso nativo) fica só
// com os favoritos, porque é o que conta como recurso nativo na prova.
//
// Quem implementa: integrante 1.
// TODO: guardar(chave, dados) grava { dados, quando: Date.now() } com JSON
// TODO: ler(chave) devolve os dados guardados, ou null
// TODO: quandoGuardou(chave) devolve um Date, ou null (usado no aviso e na tela Sobre)

function guardar(chave, dados) {
  throw new Error(`guardar("${chave}") ainda não foi implementada`)
}

function ler(chave) {
  throw new Error(`ler("${chave}") ainda não foi implementada`)
}

function quandoGuardou(chave) {
  throw new Error(`quandoGuardou("${chave}") ainda não foi implementada`)
}

export { guardar, ler, quandoGuardou }
