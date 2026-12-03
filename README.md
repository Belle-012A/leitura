# O que devo ler

App móvel (SPA em JavaScript puro, empacotada com Capacitor) que responde à pergunta **"O que eu leio agora?"**: a pessoa digita um assunto, um título ou um autor e vê os livros que existem sobre aquilo, com capa, autores e ano, vindos da [Open Library](https://openlibrary.org).

Projeto da **prova final** da disciplina Programação para Dispositivos Móveis, FATEC Mogi das Cruzes (prof. Rodrigo dos Santos Faustino).

| | |
|---|---|
| **Tema** | 8 · "O que eu leio agora?" |
| **API** | Open Library (pública, sem chave) |
| **Recurso nativo** | Preferences (Capacitor), guardando os favoritos |
| **Integrantes** | Anabelle Ackel de Moraes, Roberta Celestino, Gabriela Silveira Lima |

A divisão de tarefas, com a ordem e as dependências entre elas, está em [`docs/Divisao-de-Tarefas.md`](docs/Divisao-de-Tarefas.md).

---

## As telas

| Rota | Tela | O que faz |
|---|---|---|
| `#/inicio` | Início | A pergunta do app e o campo de busca |
| `#/resultados?q=termo` | Resultados | Lista de livros do termo, com ordenação ou filtro feito no app |
| `#/detalhe/:id` | Detalhe | Um livro escolhido; abre pelo id na rota, também depois de F5 |
| `#/favoritos` | Favoritos | Os livros salvos no aparelho |
| `#/sobre` | Sobre | De onde vêm os dados, o link da API e a hora da última atualização |
| qualquer outro | Rota inexistente | Aviso e saída para o início |

Toda tela que busca dados tem quatro estados: **carregando**, **erro** (com "Tentar de novo"), **vazio** e **sem internet**. Sem internet, o app mostra a última resposta guardada, com o aviso "dados de 14h32".

---

## Regras do projeto

Estas regras vêm do enunciado da prova. Quem mexer no código precisa respeitá-las.

**Consumo da API**

- **A1.** Todo `fetch` fica em `src/js/servicos/api.js`. Nenhuma tela chama `fetch`.
- **A2.** `async`, `await` e `try/catch` em toda chamada. A resposta passa por uma função que a converte para o formato do app antes de chegar à tela.
- **A3.** Quatro estados em toda tela que busca dados.
- **A4.** A última resposta de cada busca fica guardada (`servicos/cache.js`).
- **A5.** Nenhuma chave de API no código. A Open Library não usa chave.

**Layout**

- **L1.** Tudo em Flexbox. Nada de `display: grid`.
- **L2.** Nenhum filho flex com largura ou altura fixa.
- **L3.** Cores só de `src/css/tokens.css`.
- **L4.** Tudo funcionando a 360 px, sem rolagem lateral.

Sem framework de CSS ou de JavaScript.

---

## Estrutura

```
o-que-devo-ler/
├── README.md
├── package.json
├── .env                         endereço da API (VITE_API_URL)
├── capacitor.config.json        appId e pasta que o Capacitor empacota (dist/)
├── vite.config.ts               o código fica em src/, o build em dist/
├── backend/                     API do app (FastAPI) que consulta a Open Library
├── docs/
│   └── PADRAO.md                o molde das telas, herdado do KiOferta
└── src/
    ├── index.html               uma página só, com #app e o menu
    ├── manifest.json
    ├── public/sw.js             casco offline: HTML/JS/CSS para o F5 sem internet
    ├── assets/                  favicon e logo
    ├── css/
    │   ├── tokens.css           cores, tipos, espaços e raios (estilo do Troca de Livros)
    │   ├── base.css             regras do app inteiro
    │   └── style.css            só importa os dois acima
    └── js/
        ├── main.js              roteador: hashchange, procura na lista de rotas, parâmetros
        ├── rotas/rotas.js       a lista única de telas
        ├── navbar/              o menu, gerado a partir da lista de rotas
        ├── servicos/
        │   ├── api.js           o único arquivo com fetch da API; contrato dos livros
        │   ├── cache.js         guarda e devolve a última resposta
        │   └── casco.js         registra o service worker do casco (não é a API)
        ├── armazenamento/
        │   └── favoritos.js     favoritos com Preferences (recurso nativo)
        ├── componentes/         cabecalho, esqueleto, estado, vazio, falha
        ├── util/                escapar (texto de fora) e formatarHora
        └── paginas/             uma pasta por tela
            ├── inicio/
            ├── resultados/
            ├── detalhe/
            ├── favoritos/
            ├── sobre/
            └── naoEncontrada/
```

Cada tela exporta o mesmo objeto, lido pelo roteador e pela navbar:

```js
export default {
  url: '#/detalhe/:id',   // o endereço; ":id" vira parâmetro
  label: '',              // com texto, entra no menu; vazio, só por link
  icon: 'book-open',      // nome do ícone no lucide
  aba: '#/resultados',    // (opcional) item do menu que fica aceso
  pagina: detalhe,        // a função que desenha: detalhe(app, parametros)
}
```

O molde completo, com esqueleto, `saiuDaTela` depois de cada `await` e `mostrarFalha`, está em [`docs/PADRAO.md`](docs/PADRAO.md).

---

## Como rodar

### Rodar pelo pendrive (Windows x64)

Copie a pasta `leitura` inteira, incluindo `node_modules/` e `runtime/`. Dê
dois cliques em `iniciar.cmd`: ele abre o backend e o Vite em janelas separadas
e abre o app no navegador. Não precisa instalar Node.js, Python ou baixar
dependências no outro computador. Deixe as duas janelas abertas enquanto usar
o app. O pacote portátil é para Windows x64 e inclui Node.js 26.14.0 e Python
3.15.0.

O app consulta a Open Library, então buscas de livros ainda precisam de
conexão com a internet. O backend e a interface iniciam sem internet.

### Pré-requisitos

- Para iniciar pelo `iniciar.cmd`, não é necessário instalar runtimes.
- Para rodar os comandos `npm` manualmente, use Node.js 22.12 ou mais novo.
- **VS Code** para editar o código.
- Para o celular: **Android Studio** com um emulador ou um aparelho com depuração USB ligada.

### 1. Instalar as dependências

Para desenvolvimento manual, na pasta do projeto (`leitura`):

```bash
npm install
```

As dependências já estão listadas em `package.json`. Para usar pelo pendrive,
preserve a pasta `node_modules/` e não precisa executar `npm install`.

### 2. Rodar no navegador (desenvolvimento)

```bash
npm run dev
```

O Vite mostra o endereço (normalmente `http://localhost:5173`). Abra no navegador. Para testar a tela a 360 px, use as ferramentas de desenvolvedor do navegador (modo de dispositivo).

Para testar "sem internet" **com F5** (o Detalhe tem de sobreviver ao recarregar):

1. Abra um livro **com internet** (ex.: Dom Casmurro em `#/detalhe/OL1003040W`) e espere a ficha aparecer. Isso grava `oql-cache:livro:*` no localStorage. O service worker (`/sw.js`) e o `casco.js` guardam o HTML **e** o grafo do Vite (`/@vite/client`, `/js/main.js`, `/css/style.css`, módulos em `/js/…`). Sem esses arquivos no casco, o F5 no `npm run dev` deixa a página em branco.
2. Ferramentas do desenvolvedor → Network → **Offline**. (O modo avião do sistema também vale, se o casco já tiver sido guardado numa visita com rede.)
3. Aperte **F5** (recarregar normal). Não use Ctrl+Shift+R, e não marque "Bypass for network" em Application → Service Workers.

O Chrome não mostra o dinossauro: o casco sobe do Cache Storage, o `api.js` falha com `semConexao`, e o Detalhe lê o localStorage, com o aviso "dados de 14h32". Só marcar Offline **sem** F5 também funciona (o JS já está na memória); a prova pede o F5.

Se uma visita antiga deixou o worker pela metade (página em branco no F5), em Application → Service Workers use **Unregister**, recarregue **com internet** uma vez (para gravar `/js/main.js`, `/@vite/client` e `/css/style.css`) e só então ligue o Offline.

### 3. Gerar o build

```bash
npm run build
```

O resultado vai para `dist/`. Ele é a pasta que o Capacitor empacota no celular.

### 4. Rodar no Android (Capacitor)

Esta etapa só precisa ser feita uma vez por pasta limpa. Quando o projeto ainda não tem a pasta `android/`:

```bash
npx cap add android
```

Depois, a cada mudança no código:

```bash
npm run android:sync          # faz o build e copia dist/ para o projeto Android
npx cap open android          # abre a pasta android/ no Android Studio
```

No Android Studio, aperte **Run** com o emulador ou o aparelho escolhido.

> A pasta `android/` é gerada pelo `npx cap add android`; não é código escrito à mão.

### Em qual programa abrir cada pasta

| O que abrir | Onde | Para quê |
|---|---|---|
| A pasta `o-que-devo-ler` inteira | **VS Code** | Editar o código, rodar `npm run dev` e `npm run build` |
| A pasta `o-que-devo-ler/android` (só depois do `npx cap add android`) | **Android Studio** | Rodar no emulador ou no aparelho |
| `docs/Documento-Prova-Final.docx` | **Word** ou Google Docs | Preencher o documento |

Não abra a pasta `src/` sozinha no Android Studio, nem a pasta do projeto inteiro. O Android Studio precisa da pasta `android/`.

---

## Divisão de trabalho

| Integrante | Tópico | Principais arquivos |
|---|---|---|
| Anabelle Ackel de Moraes | Dados e API | `servicos/api.js`, `servicos/cache.js`, `paginas/detalhe/` |
| Roberta Celestino | Telas de busca e navegação | `main.js`, `rotas/rotas.js`, `paginas/inicio/`, `paginas/resultados/` |
| Gabriela Silveira Lima | Favoritos, recurso nativo e Sobre | `armazenamento/favoritos.js`, `paginas/favoritos/`, `paginas/sobre/` |

O que já vem pronto no esqueleto: roteador, lista de rotas, navbar, componentes dos estados, tela Início, tela de rota inexistente e os contratos dos serviços (com TODO em cada função). O que falta está em `docs/Divisao-de-Tarefas.md`.

---

## Checklist antes de entregar

- [ ] `npm install` e `npm run dev` numa pasta limpa, e o app abre.
- [ ] `fetch` aparece só em `src/js/servicos/api.js` (procurar no projeto).
- [ ] Modo avião: o app mostra o aviso e os dados guardados.
- [ ] F5 na tela de detalhe funciona; uma rota inexistente cai na tela de rota inexistente.
- [ ] Tudo a 360 px, sem rolagem lateral.
- [ ] Favoritos continuam depois de fechar e reabrir o app.

---

## Referências

- Open Library. *Developer Center*: https://openlibrary.org/developers/api
- Open Library. *Search API*: https://openlibrary.org/dev/docs/api/search
- Capacitor. *Preferences API*: https://capacitorjs.com/docs/apis/preferences
- Vite. *Guia*: https://vite.dev/guide/
- Lucide. *Ícones*: https://lucide.dev

---

## Observações

- `node_modules/` e `dist/` são gerados pelo `npm install` e pelo `npm run build`. Não são código.
- O projeto não tem `.gitignore`, como pedido.
- O backend (pasta `backend/`) é a API do app: ela consulta a Open Library. Veja a seção "Backend (API do app)".

---

## Backend (API do app)

A pasta `backend/` é a API do app, em FastAPI. Ela recebe os pedidos do app e consulta a **Open Library**: a busca e o detalhe dos livros passam por ela. Sem banco de dados: o que ela guarda fica na memória até o servidor reiniciar (o cache de verdade é do app, em `cache.js`).

Rotas:

| Rota | O que devolve |
|---|---|
| `GET /api/inicio` | Os assuntos de partida (tela 1) |
| `GET /api/livros?q=tolkien&limite=20` | Lista de livros para a busca (tela 2) |
| `GET /api/livros/OL27448W` | Um livro, com autores e descrição (tela 3) |
| `GET /api/saude` | Confere se a API está no ar |

Erros: 422 (pedido mal formado), 404 (livro não existe), 503 (a Open Library não respondeu).

### Rodar a API

No Windows x64, dê dois cliques em `iniciar.cmd` para iniciar a API e o Vite.
O Python portátil e as dependências da API ficam em `runtime/win-x64/`; o
projeto não precisa criar um `.venv` nem baixar pacotes no computador de destino.

Em um computador que já tenha Node.js instalado, também é possível iniciar a API
manualmente pela raiz do projeto:

```bash
npm run api:dev
```

O script usa primeiro o Python portátil dentro de `runtime/`.
Abra `http://127.0.0.1:8000/docs` para testar as rotas. Para o celular, ajuste
o host de `api:dev` para `0.0.0.0` e configure `VITE_API_URL` com o IP do
computador na rede.

### Testar o backend (sem internet)

```bash
npm run api:test
```

`verificar.py` checa o modelo, as conversões e o cliente da Open Library com respostas simuladas. `testar_rotas.py` checa as rotas com um cliente falso. Os dois terminam com "TUDO CERTO" e "TODAS AS ROTAS OK".

### Ligação com o app

O app lê o endereço da API em `.env` (`VITE_API_URL`). O `servicos/api.js` é o único arquivo do app que chama essa API.

---

## Se o `npm run dev` não abrir

Confira, nesta ordem:

1. **Pasta certa.** O comando tem de rodar dentro de `o-que-devo-ler` (onde está o `package.json`). Na pasta `Nova pasta`, o npm responde "Missing script: dev".
2. **Versão do Node.** Precisa ser 22.12 ou mais recente (`node -v`). Com Node mais antigo, o Vite 8 não inicia. Instale o Node 22 LTS e rode `npm install` de novo.
3. **Dependências.** Se o `npm install` foi interrompido, apague `node_modules` e rode `npm install` de novo.
4. **Porta ocupada.** Se a porta 5173 estiver em uso, o Vite escolhe outra e mostra o endereço no terminal. Use esse endereço.
