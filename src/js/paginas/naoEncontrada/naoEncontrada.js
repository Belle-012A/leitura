import { vazio } from '../../componentes/vazio/vazio.js'
import { escapar } from '../../util/formatos.js'

// Tela 6 · Rota inexistente: qualquer endereço que não existe cai aqui,
// com saída para o início. O main.js chama esta tela quando nenhuma rota casa.
function naoEncontrada(app) {
  const endereco = window.location.hash.split('?')[0] || '#/'
  app.innerHTML = `
    <section class="tela">
      ${vazio({
        icone: 'map-pin-off',
        titulo: 'Tela não encontrada',
        texto: `O endereço ${escapar(endereco)} não existe neste app.`,
        acao: { href: '#/inicio', texto: 'Voltar para o início' },
      })}
    </section>`
}

export default {
  url: '#/404',
  label: '',
  icon: 'map-pin-off',
  pagina: naoEncontrada,
}
