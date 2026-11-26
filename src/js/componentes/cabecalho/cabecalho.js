import './cabecalho.css'

// Topo das telas internas: voltar, título e espaço para ações à direita.
// voltar é o endereço de destino (#/inicio, #/resultados...).
function cabecalho({ titulo = '', voltar = '', icone = 'chevron-left', acoes = '' }) {
  return `
    <header class="topo">
      ${voltar
        ? `<a class="topo__voltar" href="${voltar}" aria-label="Voltar">
             <i data-lucide="${icone}"></i>
           </a>`
        : ''}
      <h1 class="topo__titulo">${titulo}</h1>
      <div class="topo__acoes">${acoes}</div>
    </header>`
}

export { cabecalho }
