import './marcador.css'
import { escapar } from '../../util/formatos.js'

function rotuloMarcador(salvo, titulo = '') {
  if (titulo) {
    return salvo ? `Remover ${titulo} dos favoritos` : `Salvar ${titulo} nos favoritos`
  }
  return salvo ? 'Remover dos favoritos' : 'Salvar nos favoritos'
}

function marcador({ salvo = false, titulo = '', id = '', chave = '' } = {}) {
  const classe = salvo ? 'marcador marcador--ativo' : 'marcador'
  const rotulo = rotuloMarcador(salvo, titulo)
  const attrId = id ? ` id="${escapar(id)}"` : ''
  const attrChave = chave ? ` data-chave="${escapar(chave)}"` : ''

  return `
    <button type="button"${attrId}${attrChave}
            class="${classe}"
            aria-pressed="${Boolean(salvo)}"
            aria-label="${escapar(rotulo)}">
      <i data-lucide="bookmark"></i>
    </button>`
}

function atualizarMarcador(botao, salvo, titulo = '') {
  botao.classList.toggle('marcador--ativo', salvo)
  botao.setAttribute('aria-pressed', String(salvo))
  botao.setAttribute('aria-label', rotuloMarcador(salvo, titulo))
}

export { marcador, atualizarMarcador }
