import './estado.css'

// Mensagem curta de uma ação (ex.: "Não encontramos nada com esse termo").
// tipo: carregando, sucesso, vazio ou erro. Usado junto de aria-live.
function mostrarEstado(elemento, tipo, texto) {
  elemento.className = `estado estado--${tipo}`
  elemento.textContent = texto
}

export { mostrarEstado }
