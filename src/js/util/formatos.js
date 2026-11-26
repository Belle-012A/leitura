// Funções pequenas de formatação, usadas por várias telas.

// Texto que veio de fora (título de livro, API, formulário) entra no HTML assim.
// "<b>" vira "&lt;b&gt;": aparece como texto e não vira código na tela.
function escapar(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// Data -> "14h32". Usado no aviso "dados de 14h32" (regra A4).
function formatarHora(data) {
  const hora = String(data.getHours()).padStart(2, '0')
  const minuto = String(data.getMinutes()).padStart(2, '0')
  return `${hora}h${minuto}`
}

export { escapar, formatarHora }
