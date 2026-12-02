// servicos/cache.js: guarda a última resposta de cada busca (regra A4).
// Sem internet, a tela mostra o que está aqui, com o aviso "dados de 14h32".
//
// Usa localStorage de propósito: o Preferences (recurso nativo) fica só
// com os favoritos, porque é o que conta como recurso nativo na prova.
//
// Chaves combinadas com as telas:
//   busca:<termo>   última lista da tela Resultados
//   livro:<id>      último livro da tela Detalhe
//
// O que fica gravado: { dados, quando }  (quando = Date.now())

const PREFIXO = 'oql-cache:'

function chaveLocal(chave) {
  return PREFIXO + chave
}

function lerPacote(chave) {
  let texto
  try {
    texto = localStorage.getItem(chaveLocal(chave))
  } catch {
    return null
  }
  if (!texto) return null
  try {
    const pacote = JSON.parse(texto)
    if (!pacote || typeof pacote.quando !== 'number' || !('dados' in pacote)) return null
    return pacote
  } catch {
    return null
  }
}

function guardar(chave, dados) {
  const pacote = { dados, quando: Date.now() }
  try {
    localStorage.setItem(chaveLocal(chave), JSON.stringify(pacote))
  } catch {
    // sem espaço ou armazenamento bloqueado: a tela segue com o dado fresco
  }
}

function ler(chave) {
  const pacote = lerPacote(chave)
  return pacote ? pacote.dados : null
}

function quandoGuardou(chave) {
  const pacote = lerPacote(chave)
  return pacote ? new Date(pacote.quando) : null
}

function ultimaAtualizacao() {
  let maisRecente = null
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const chaveLocalAtual = localStorage.key(i)
      if (!chaveLocalAtual || !chaveLocalAtual.startsWith(PREFIXO)) continue
      const pacote = lerPacote(chaveLocalAtual.slice(PREFIXO.length))
      if (pacote && (maisRecente === null || pacote.quando > maisRecente)) {
        maisRecente = pacote.quando
      }
    }
  } catch {
    return null
  }
  return maisRecente === null ? null : new Date(maisRecente)
}

export { guardar, ler, quandoGuardou, ultimaAtualizacao }
