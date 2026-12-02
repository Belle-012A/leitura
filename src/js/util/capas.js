// Aceita apenas o endereço por ID numérico devolvido pelo catálogo.
// default=false faz a API de capas responder com erro em vez de imagem em branco.
function enderecoDaCapa(capa) {
  const formato = /^https:\/\/covers\.openlibrary\.org\/b\/id\/[1-9]\d*-M\.jpg$/
  return typeof capa === 'string' && formato.test(capa) ? `${capa}?default=false` : null
}

export { enderecoDaCapa }
