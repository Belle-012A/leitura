"""Checa o modelo, as conversões e o cliente da Open Library, SEM rede.

O cliente recebe um transporte falso (httpx.MockTransport), então os testes
rodam offline e sempre dão o mesmo resultado.

Rodar: python verificar.py   (ou: npm run api:test, na raiz do projeto)
"""
import json
import sys
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).parent))

from app.controllers.dicionarios import ano_de, descricao_de, livro_da_busca  # noqa: E402
from app.controllers.livro_controller import LivroController  # noqa: E402
from app.models.livro import Livro  # noqa: E402
from app.servicos.openlibrary import OpenLibraryClient, OpenLibraryIndisponivel  # noqa: E402

falhas = 0


def checar(descricao, condicao):
    global falhas
    print(('  ok      ' if condicao else '  FALHOU  ') + descricao)
    if not condicao:
        falhas += 1


def falso(rotas):
    """Cliente HTTP falso: rotas é {caminho: (status, corpo)}."""
    def responder(pedido):
        caminho = pedido.url.path
        if caminho not in rotas:
            return httpx.Response(404, json={})
        status, corpo = rotas[caminho]
        if isinstance(corpo, Exception):
            raise corpo
        return httpx.Response(status, json=corpo)
    return OpenLibraryClient(transporte=httpx.MockTransport(responder))


# ---------- modelo ----------
print('\nMODELO · Livro')
livro = Livro('/works/OL27448W', '  O Senhor dos Anéis  ', autores=['J. R. R. Tolkien'],
              ano=1954, capa_id=14625765, assuntos=['Fiction'])
checar('título é limpo de espaços', livro.mostrar_titulo() == 'O Senhor dos Anéis')
checar('id sai da chave', livro.mostrar_id() == 'OL27448W')
checar('capa usa o tamanho médio', livro.mostrar_capa() == 'https://covers.openlibrary.org/b/id/14625765-M.jpg')
checar('sem capa_id a capa é None', Livro('/works/OL1W', 'X').mostrar_capa() is None)
for ruim, nome in [('/works/abc', 'chave sem formato OL...W'), ('/authors/OL1A', 'chave de autor'), ('', 'chave vazia')]:
    try:
        Livro(ruim, 'Título')
        checar(f'recusa {nome}', False)
    except ValueError:
        checar(f'recusa {nome}', True)
try:
    Livro('/works/OL1W', '   ')
    checar('recusa título vazio', False)
except ValueError:
    checar('recusa título vazio', True)
checar('assuntos são limitados a 10', len(Livro('/works/OL1W', 'T', assuntos=list(range(30))).mostrar_assuntos()) == 10)

# ---------- conversões ----------
print('\nCONVERSÃO · da Open Library para o app')
checar('ano_de("1954-07-29") -> 1954', ano_de('1954-07-29') == 1954)
checar('ano_de(None) -> None', ano_de(None) is None)
checar('descrição como texto', descricao_de('Um texto') == 'Um texto')
checar('descrição como {"value": ...}', descricao_de({'type': '/type/text', 'value': 'Outro'}) == 'Outro')
doc = {'key': '/works/OL20709638W', 'title': 'Machine learning', 'author_name': ['Kevin P. Murphy'],
       'first_publish_year': 2012, 'cover_i': 8063263, 'subject': ['Probability']}
convertido = livro_da_busca(doc)
checar('busca: title vira titulo', convertido.mostrar_titulo() == 'Machine learning')
checar('busca: author_name vira autores', convertido.mostrar_autores() == ['Kevin P. Murphy'])
checar('busca: sem key é descartado', livro_da_busca({'title': 'Sem chave'}) is None)

# ---------- cliente HTTP (com transporte falso) ----------
print('\nCLIENTE · Open Library (respostas simuladas)')
busca_ok = {'docs': [doc]}
cliente = falso({'/search.json': (200, busca_ok)})
checar('busca devolve os documentos', cliente.buscar('machine', 5) == busca_ok)
checar('busca sem resultado vira {"docs": []}', falso({'/search.json': (200, {'docs': []})}).buscar('x', 5) == {'docs': []})
try:
    falso({'/search.json': (404, {})}).buscar('x', 5)
    checar('404 na busca vira OpenLibraryIndisponivel', False)
except OpenLibraryIndisponivel as erro:
    checar('404 na busca vira OpenLibraryIndisponivel', '404' in str(erro))
checar('obra inexistente devolve None', falso({}).obra('OL0W') is None)
try:
    falso({'/search.json': (500, {})}).buscar('x', 5)
    checar('erro 500 vira OpenLibraryIndisponivel', False)
except OpenLibraryIndisponivel as erro:
    checar('erro 500 vira OpenLibraryIndisponivel', '500' in str(erro))
try:
    falso({'/search.json': (200, httpx.ConnectError('sem rede'))}).buscar('x', 5)
    checar('sem rede vira OpenLibraryIndisponivel', False)
except OpenLibraryIndisponivel as erro:
    checar('sem rede vira OpenLibraryIndisponivel', 'internet' in str(erro))

# ---------- controller: obra com autores ----------
print('\nCONTROLLER · obra com nomes dos autores')
obra = {'title': 'The Lord of the Rings', 'covers': [-1, 0, 'inválida', 14625765],
        'first_publish_date': '1954', 'subjects': ['Fiction'],
        'description': {'value': 'Uma saga.'},
        'authors': [{'author': {'key': '/authors/OL26320A'}}]}
cliente_obra = falso({
    '/works/OL27448W.json': (200, obra),
    '/authors/OL26320A.json': (200, {'name': 'J. R. R. Tolkien'}),
})
dados = LivroController(cliente_obra).obter('OL27448W')
checar('obra traz o nome do autor', dados['autores'] == ['J. R. R. Tolkien'])
checar('obra traz o ano', dados['ano'] == 1954)
checar('obra traz a descrição', dados['descricao'] == 'Uma saga.')
checar('obra pula IDs de capa inválidos', dados['capa'] == 'https://covers.openlibrary.org/b/id/14625765-M.jpg')
checar('obra traz a chave no formato do app', dados['chave'] == '/works/OL27448W')
checar('obra inexistente devolve None', LivroController(falso({})).obter('OL0W') is None)
try:
    LivroController(falso({})).buscar('   ', 5)
    checar('busca vazia é recusada', False)
except ValueError:
    checar('busca vazia é recusada', True)

print()
if falhas:
    print(f'{falhas} checagem(ns) falharam.')
    sys.exit(1)
print('TUDO CERTO. Agora rode testar_rotas.py ou suba a API e abra /docs.')
