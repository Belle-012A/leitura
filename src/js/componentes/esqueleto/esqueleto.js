import './esqueleto.css'

// Enquanto a resposta não chega, a tela mostra a silhueta do que vem:
// a pessoa vê onde as coisas vão aparecer, e nada pula quando chegam.
// Estado "carregando" (regra A3).
function esqueleto(quantidade = 3) {
  const cartao = `
    <li class="cartao esqueleto">
      <span class="esqueleto__capa"></span>
      <span class="esqueleto__linhas">
        <span class="esqueleto__linha"></span>
        <span class="esqueleto__linha esqueleto__linha--curta"></span>
      </span>
    </li>`
  return `
    <ul class="lista" aria-busy="true">
      <li class="oculto" role="status">Carregando...</li>
      ${cartao.repeat(quantidade)}
    </ul>`
}

export { esqueleto }
