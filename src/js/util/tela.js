// A resposta da API pode chegar depois que a pessoa já trocou de tela.
// Depois de todo await, a tela confere se o endereço ainda é o mesmo:
// a resposta atrasada não pode desenhar por cima da tela nova.
function saiuDaTela(endereco) {
  return window.location.hash !== endereco
}

export { saiuDaTela }
