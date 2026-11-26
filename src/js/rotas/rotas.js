// Mapa de rotas: a lista única que o roteador e a navbar leem.
// url: o endereço. Parte com ":" é parâmetro: "#/detalhe/:id" casa com "#/detalhe/42".
// label: com texto, a tela entra no menu (na ordem desta lista). Com "", só abre por link.
// aba: (opcional) item do menu que fica aceso quando a tela está aberta.
// A tela 6 (rota inexistente) não entra aqui: o main.js a chama quando nada casa.
import inicio from '../paginas/inicio/inicio.js'
import resultados from '../paginas/resultados/resultados.js'
import detalhe from '../paginas/detalhe/detalhe.js'
import favoritos from '../paginas/favoritos/favoritos.js'
import sobre from '../paginas/sobre/sobre.js'

const mapaderotas = [
    inicio,        // tela 1  menu
    resultados,    // tela 2  menu
    favoritos,     // tela 4  menu
    sobre,         // tela 5  menu
    detalhe,       // tela 3  por link (aba: Resultados)
]

export { mapaderotas }
