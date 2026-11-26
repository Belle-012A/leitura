import './vazio.css'

// Estado vazio (regra A3): nunca só uma frase.
// Diz o que faltou e oferece uma saída.
// titulo e texto entram no HTML como estão: quem chama escapa o que veio de fora.
function vazio({ icone = 'search-x', titulo, texto, acao }) {
  return `
    <div class="vazio">
      <i data-lucide="${icone}" class="vazio__icone"></i>
      <h2 class="vazio__titulo">${titulo}</h2>
      <p class="vazio__texto">${texto}</p>
      ${acao ? `<a class="botao botao--destaque" href="${acao.href}">${acao.texto}</a>` : ''}
    </div>`
}

export { vazio }
