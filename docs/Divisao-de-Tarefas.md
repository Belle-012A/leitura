# Divisão de tarefas · O que devo ler

Prova final de PDM (FATEC Mogi das Cruzes) · Tema 8, "O que eu leio agora?", API Open Library, recurso nativo Preferences.

**Entrega:** terça, 1/12/2026 · **Apresentação:** quinta, 3/12/2026 (10 min por grupo, app a 360 px, uma pergunta para cada integrante).

Hoje é 25/11. São seis dias úteis. As datas das etapas E1, E2 e E3 estão em branco no PDF, então as datas de checkpoint abaixo são uma sugestão nossa.

---

## 0. O que já está pronto (não precisa refazer)

O esqueleto em `o-que-devo-ler/` já roda com `npm install` e `npm run dev`, e o build passa. Está pronto:

- Estrutura de pastas do PDF (`src/index.html`, `css/`, `js/main.js`, `rotas/`, `navbar/`, `servicos/`, `paginas/`).
- Estilo do Troca de Livros (cores e tokens), com os textos trocados.
- Roteador por hash, com parâmetro no caminho (`#/detalhe/42`), rota inexistente e menu gerado da lista de rotas.
- Componentes dos estados: `esqueleto` (carregando), `mostrarFalha` (erro e sem internet), `vazio` (vazio), `cabecalho`.
- Tela 1 (Início) com o layout pronto, e tela 6 (rota inexistente) completa.
- Backend integrado (pasta `backend/`): consulta a Open Library e devolve os livros no formato do app. Rotas `/api/inicio`, `/api/livros` e `/api/livros/{id}`.
- `servicos/api.js` já chama o backend: `buscarLivros(termo)` e `buscarLivro(chave)`.
- Contratos dos serviços, com TODO em cada função: `servicos/cache.js`, `armazenamento/favoritos.js`.
- Dependências instaladas: Vite, Capacitor core/cli, `@capacitor/preferences`, lucide.
- Documento `Documento-Prova-Final.docx`, com os 10 capítulos da prova, identificação, sumário e campos para preencher.

O que falta é tudo que a prova pede e que o código ainda não faz.

---

## 1. Quem faz o quê

Sugerimos esta divisão. Cada tópico tem um dono, e os nomes podem ser trocados entre vocês sem mudar o conteúdo.

| Integrante | Tópico | Foco |
|---|---|---|
| **Anabelle Ackel de Moraes** | Tópico 1 · Dados e API | `api.js`, cache, tela Detalhe, Postman |
| **Roberta Celestino** | Tópico 2 · Telas de busca e navegação | roteador, Início, Resultados, layout 360 px |
| **Gabriela Silveira Lima** | Tópico 3 · Favoritos, recurso nativo e Sobre | Preferences, Favoritos, Sobre, Android, fechamento do documento |

Cada um tem em torno de 1/3 do código e uma fatia do documento. Quem escreve o código também escreve a seção do documento que descreve esse código (é o pedido da prova: "cada um coloca a parte que fez do app, no documento").

### Regra de convivência

- **Cada um trabalha no próprio arquivo.** Mexer no arquivo de outro só depois de combinar.
- **Os contratos já estão escritos.** `api.js`, `cache.js` e `favoritos.js` dizem as funções e o formato de retorno. As telas são feitas contra o contrato, mesmo antes de a implementação existir.
- **Pontos de encontro (únicos arquivos com mais de um dono):**
  - `paginas/detalhe/detalhe.js`: Anabelle faz o conteúdo; Gabriela adiciona o botão de favorito depois.
  - `rotas/rotas.js` e `main.js`: Roberta é a dona; quem criar tela nova avisa.

---

## 2. Tópico 1 · Dados e API (Anabelle)

| # | Subtópico | O que entrega | Depende de |
|---|---|---|---|
| 1.1 | Postman (E1) | Coleção com `search.json`, `works` e `authors`. Print da resposta para o documento. | nada |
| 1.2 | Busca na API | **Já integrado:** `servicos/api.js` chama `GET /api/livros` do backend, que consulta a Open Library. Falta só a tela usar. | 1.1 (conferir o retorno no Postman) |
| 1.3 | Conversão (A2) | **Já feita** no backend (`controllers/dicionarios.py`) e no `converterLivro` do `api.js`. Conferir que a tela só usa os nomes do app. | 1.2 |
| 1.4 | Obra e autor | **Já feito** no backend: `buscarLivro` chama `GET /api/livros/{id}`, que busca os autores. Falta só a tela Detalhe usar. | 1.2 |
| 1.5 | Cache (A4) | `guardar`, `ler` e `quandoGuardou` em `servicos/cache.js`, com localStorage | 1.3 |
| 1.6 | Tela Detalhe (tela 3) | `#/detalhe/:id`, abre depois de F5, estados carregando/erro/vazio/sem internet, aviso "dados de 14h32" | 1.4 e 1.5 |
| 1.7 | Documento | §3 (a API), §5.2 e §5.4 (prints de erro e sem internet), §6.2, §8.1, §9.1, §10.3 (referências) | 1.1, 1.6 |
| 1.8 | Apresentação | Explica `api.js`, a conversão e os estados (parte do bloco "código") e faz a demonstração do modo avião | 1.6 |

**Regra que este tópico garante:** só `servicos/api.js` tem `fetch` (A1). Nenhuma tela chama `fetch`.

---

## 3. Tópico 2 · Telas de busca e navegação (Roberta)

| # | Subtópico | O que entrega | Depende de |
|---|---|---|---|
| 2.1 | Roteador (tela 6 e F5) | Confirmar que `#/detalhe/42` sobrevive ao F5 e que `#/qualquer-coisa` cai na tela de rota inexistente. Ajustar o que faltar. | nada |
| 2.2 | Início (tela 1) | Layout pronto. Confirmar a busca: envia para `#/resultados?q=...`. Revisar textos. | nada |
| 2.3 | Resultados (tela 2), parte visual | Esqueleto enquanto espera, lista em cartões, vazio e erro com `mostrarFalha`. Pode usar dados falsos durante o dia. | nada (com dados falsos) |
| 2.4 | Resultados, parte real | Ligar a `buscarLivros`, aplicar `saiuDaTela` depois do `await`, aviso "dados de 14h32" com o cache e critério de ordenação ou filtro no app | 1.2, 1.5 |
| 2.5 | Layout (P7) | Conferir a 360 px todas as telas: sem rolagem lateral, Flexbox, sem `display: grid`, sem largura ou altura fixa em filho flex, só tokens | 2.4, 3.2, 1.6, 3.4 |
| 2.6 | Documento | §1 (pergunta e situações de uso), §2 (mapa de telas), §5.1 e §5.3 (prints de carregando e vazio), §6.1, §10.1 | 2.4 (para os prints) |
| 2.7 | Apresentação | Abre o app: pergunta (1 min) e fluxo de busca (parte dos 3 min). Explica o roteador e os estados da tela de Resultados. | 2.4 |

---

## 4. Tópico 3 · Favoritos, recurso nativo e Sobre (Gabriela)

| # | Subtópico | O que entrega | Depende de |
|---|---|---|---|
| 3.1 | Recurso nativo (P5, P6) | `armazenamento/favoritos.js` com `@capacitor/preferences`: `listarFavoritos`, `estaSalvo`, `alternarFavorito` | nada |
| 3.2 | Tela Favoritos (tela 4) | Lista salva no aparelho, estado vazio com saída para o início, cada item leva a `#/detalhe/<id>` | 3.1 |
| 3.3 | Favorito no Detalhe | Botão de favorito na tela de detalhe (edita `paginas/detalhe/detalhe.js` depois que Anabelle fechar o arquivo) | 3.1, 1.6 |
| 3.4 | Tela Sobre (tela 5) | Texto, link para a Open Library, "última atualização" com `quandoGuardou` e `formatarHora` | 1.5 (para a hora) |
| 3.5 | Android (APK ou emulador) | `npx cap add android`, `npm run android:sync`, abrir `android/` no Android Studio, rodar no emulador. Confirmar com o professor se gerar APK é obrigatório. | todas as telas (Fase 2) |
| 3.6 | Documento (fechamento) | Capa, identificação, sumário, Padrão Fatec (D7), §4 (recurso nativo), §6.3, §6.4, §7 (Kanban e tabela de equipe), §8.2, §9.3, §10.2. Monta o arquivo final. | todas as seções dos outros |
| 3.7 | Apresentação | Explica o favorito e o Preferences (parte do bloco "código"). Coordena o ensaio. | 3.3 |

---

## 5. Tarefas de todos

| # | Tarefa | Quando | Por quem |
|---|---|---|---|
| C1 | Testes de falha das próprias telas: carregando (rede lenta), erro (endereço errado), vazio (busca sem resultado), sem internet (modo avião) | Fase 3 | cada um para as suas telas |
| C2 | Revisão cruzada: cada um lê o código do outro e confere os requisitos do seu tópico | Fase 3 | todos |
| C3 | Uso de IA: onde usou, para quê e o que mudou no retorno | Fase 4 | cada um escreve o seu §9 |
| C4 | Checklist "Antes de entregar" (PDF, seção 8) | Fase 4 | Gabriela confere, todos rodam |
| C5 | Ensaio da apresentação: 10 min, 1 pergunta por integrante | Fase 5 | todos |

---

## 6. Ordem e dependências

### Fase 0 · feita (25/11)
Esqueleto, contratos, componentes, roteador, documento base.

### Fase 1 · paralela (26 e 27/11)
Podem começar ao mesmo tempo, sem esperar ninguém:
- **Anabelle:** 1.1 (Postman) e 1.2 (busca).
- **Roberta:** 2.1 (roteador), 2.2 (Início) e 2.3 (Resultados com dados falsos).
- **Gabriela:** 3.1 (Preferences), 3.2 (Favoritos) e 3.4 (Sobre, sem a hora ainda).
- **Documento, todos:** capa, identificação, §1 (Roberta), §4 (Gabriela), §6.1 a §6.3 (cada um escreve a sua decisão).

**Checkpoint E1 (sugestão: 27/11):** esqueleto rodando com rotas e menu, Postman com print no documento.

### Fase 2 · dependências em série (28 e 29/11)
Só começam quando a dependência anterior estiver pronta:
1. **1.3** (conversão) só depois de **1.2** (busca), porque precisa do formato da resposta real.
2. **1.5** (cache) só depois de **1.3**, porque guarda o formato do app.
3. **1.6** (Detalhe) só depois de **1.4** (obra e autor) e **1.5** (cache).
4. **2.4** (Resultados real) só depois de **1.3** e **1.5**.
5. **3.3** (favorito no detalhe) só depois de **3.1** e **1.6**.
6. **3.4** (hora da última atualização) só depois de **1.5**.
7. **1.7** (§3 do documento, com o print do Postman) só depois de **1.1**.

**Checkpoint E2 (sugestão: 29/11):** busca, resultados e detalhe vindos da API, com os estados carregando, erro e vazio.

### Fase 3 · testes (30/11)
Só depois que todas as telas estão no repositório:
- **C1** (testes de falha) e **C2** (revisão cruzada).
- **2.5** (layout a 360 px).
- **3.5** (Android, APK ou emulador).
- Prints das telas para o documento (§5), que só existem depois de **C1**.

**Checkpoint E3 (sugestão: 1/12, dia da entrega):** app completo com cache, recurso nativo e favoritos, e documento com todas as seções.

### Fase 4 · documento (30/11 e 1/12)
- Cada um termina a sua parte (1.7, 2.6, 3.6).
- **3.6** monta o arquivo final, depois que os outros terminaram.
- **C3** (IA) e **C4** (checklist).

### Fase 5 · entrega (1/12) e apresentação (3/12)
- Repositório com Kanban, documento e link do Docs no projeto.
- **C5** (ensaio): cada um explica a própria parte sem ler.

---

## 7. Cobertura de todos os requisitos da prova

Confira esta tabela antes de entregar: cada linha tem um dono, e todas as linhas têm de estar em "pronto".

| # | Requisito (PDF) | Dono | Situação |
|---|---|---|---|
| R01 | Repositório por grupo no GitHub, com Kanban | Gabriela | a fazer |
| R02 | Docs com capa e identificação | Gabriela | pronto no `.docx` (preencher contas) |
| R03 | Pergunta que o app responde | Roberta | pronto no `.docx` (§1.1) |
| R04 | Esqueleto rodando com rotas e menu | Roberta | pronto (verificar) |
| R05 | API testada no Postman, com print no Docs | Anabelle | a fazer (1.1) |
| R06 | Busca, resultados e detalhe vindos da API | Anabelle, Roberta | a fazer (1.2, 1.6, 2.4) |
| R07 | Estados carregando, erro e vazio | Roberta, Anabelle | componentes prontos; telas a fazer |
| R08 | Cache | Anabelle | a fazer (1.5) |
| R09 | Recurso nativo do Capacitor servindo à pergunta | Gabriela | a fazer (3.1) |
| R10 | Favoritos guardados no aparelho | Gabriela | a fazer (3.1, 3.2, 3.3) |
| R11 | Documento completo | Gabriela (montagem), todos (partes) | em andamento |
| R12 | Apresentação de 10 min a 360 px, uma pergunta por integrante | todos | a fazer (Fase 5) |
| R13 | `index.html` com `#app` e menu | — | pronto |
| R14 | `css/`: `tokens.css`, `base.css`, `style.css` | — | pronto |
| R15 | `main.js`: roteador com `hashchange` e `find` na lista de rotas | Roberta | pronto (validar em 2.1) |
| R16 | `rotas/rotas.js`: lista única de telas | Roberta | pronto |
| R17 | `navbar/navbar.js`: menu gerado a partir da lista | — | pronto |
| R18 | `servicos/api.js`: único arquivo com `fetch` | Anabelle | infraestrutura pronta; funções a fazer |
| R19 | `servicos/cache.js`: guarda e devolve a última resposta | Anabelle | a fazer (1.5) |
| R20 | `paginas/`: uma pasta por tela, com o CSS dela | cada tela | pronto nas telas 1 e 6; demais a fazer |
| R21 | Tela 1 · Início: pergunta e campo de busca | Roberta | pronto (2.2) |
| R22 | Tela 2 · Resultados: lista da API, com ordenação ou filtro no app | Roberta | a fazer (2.3, 2.4) |
| R23 | Tela 3 · Detalhe: `#/detalhe/42`, sobrevive ao F5 | Anabelle (tela), Roberta (roteador) | a fazer (1.6, 2.1) |
| R24 | Tela 4 · Favoritos: itens salvos no aparelho | Gabriela | a fazer (3.2) |
| R25 | Tela 5 · Sobre: origem, link da API, hora da última atualização | Gabriela | a fazer (3.4) |
| R26 | Tela 6 · Rota inexistente, com saída para o início | Roberta | pronto (2.1 para validar) |
| R27 | A1: todo `fetch` em `servicos/api.js` | Anabelle | pronto na infraestrutura; checar com grep no fim |
| R28 | A2: `async`, `await`, `try/catch` e conversão antes da tela | Anabelle | a fazer (1.3) |
| R29 | A3: quatro estados em toda tela que busca dados | Roberta (Resultados), Anabelle (Detalhe) | a fazer |
| R30 | A4: última resposta guardada; aviso "dados de 14h32" sem internet | Anabelle (cache e Detalhe), Roberta (Resultados) | `formatarHora` pronto; resto a fazer |
| R31 | A5: nenhuma chave de API no código | Anabelle | pronto (Open Library não usa chave; conferir no fim) |
| R32 | Recurso nativo (Preferences) servindo à pergunta | Gabriela | a fazer (3.1) |
| R33 | Preferences conta quando guarda os favoritos | Gabriela | a fazer (3.1) |
| R34 | Roda num celular ou emulador Android pelo Capacitor | Gabriela | a fazer (3.5); confirmar com o professor se APK é obrigatório |
| R35 | L1: Flexbox, sem `display: grid` | todos; revisão Roberta | pronto no esqueleto; revisar em 2.5 |
| R36 | L2: nenhum filho flex com largura ou altura fixa | todos; revisão Roberta | pronto no esqueleto; revisar em 2.5 |
| R37 | L3: cores só de `tokens.css` | todos; revisão Roberta | pronto no esqueleto; revisar em 2.5 |
| R38 | L4: tudo funcionando a 360 px, sem rolagem lateral | Roberta (2.5) | a fazer |
| R39 | Sem framework de CSS ou de JavaScript | — | pronto (nenhum) |
| R40 | Tema 8 · API Open Library · recurso Preferences | Gabriela | pronto no `.docx` (§4) |
| R41 | D1: pergunta e situações de uso | Roberta | a fazer (§1.2) |
| R42 | D2: mapa de telas | Roberta | rascunho pronto no `.docx` (§2); conferir |
| R43 | D3: a API (endereços, exemplo, conversão, limites) | Anabelle | a fazer (§3) |
| R44 | D4: testes de falha com prints (4 estados e como foram provocados) | Anabelle (erro e sem internet), Roberta (carregando e vazio) | a fazer (§5) |
| R45 | D5: três decisões e um descartado | Roberta (6.1), Anabelle (6.2), Gabriela (6.3 e 6.4) | a fazer (§6) |
| R46 | D6: organização da equipe, identificação e uso de IA | Gabriela, e cada um em §9 | a fazer (§7, §9) |
| R47 | D7: padrão Fatec (capa, sumário, tópicos, referências) | Gabriela | pronto no `.docx`; conferir |
| R48 | Estrutura obrigatória com 10 capítulos | Gabriela | pronto no `.docx` |
| R49 | Duas dificuldades reais: o erro, o que se achou e o que era | Anabelle (8.1), Gabriela (8.2) | a fazer (§8) |
| R50 | O que ficou de fora, conclusão e referências (API e Capacitor) | Roberta (10.1), Gabriela (10.2), Anabelle (10.3) | a fazer (§10) |
| R51 | Apresentação: a pergunta do app (1 min) | Roberta | ensaio |
| R52 | Apresentação: fluxo, buscar, detalhe, favorito, nativo (3 min) | Roberta, Anabelle, Gabriela | ensaio |
| R53 | Apresentação: falha com modo avião, aviso e cache (2 min) | Anabelle | ensaio |
| R54 | Apresentação: código, api.js, conversão e estados (4 min) | cada um explica o seu | ensaio |
| R55 | Pergunta do professor a cada integrante | todos | ensaio |
| R56 | Penalidade: `npm install` e `npm run dev` numa pasta limpa | Gabriela (testa) | pronto no esqueleto; repetir no fim |
| R57 | Penalidade: `fetch` só em `api.js` | Anabelle | checar no fim (C2) |
| R58 | Antes de entregar: modo avião, F5 no detalhe, rota inexistente, 360 px | Anabelle, Roberta | a fazer (C1, 2.5) |
| R59 | Antes de entregar: permissão do recurso nativo negada, app continua | Gabriela | não se aplica a Preferences (não pede permissão); confirmar com o professor |
| R60 | Antes de entregar: seção "Uso de IA" preenchida | todos | a fazer (C3) |
| R61 | Antes de entregar: cada um explica a própria parte sem ler | todos | a fazer (C5) |

---

## 8. Decisões para confirmar com o professor

1. **Recurso nativo:** usamos Preferences (sugerido para o tema 8), guardando os favoritos. Como Preferences não pede permissão, a linha R59 não se aplica da forma descrita. Perguntar se a explicação no documento basta.
2. **APK:** o PDF pergunta "[VERIFICAR: gerar o APK é obrigatório ou ponto extra]". Até confirmar, Gabriela gera o projeto Android e roda no emulador.
3. **Backend:** a API do app (pasta `backend/`) é adaptada para a Open Library e já está integrada ao front (`servicos/api.js`). Ela não usa a KiOferta API.
