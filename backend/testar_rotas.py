"""Testa as rotas da API SEM rede: o controller usa um cliente falso.

Rodar: python testar_rotas.py   (ou: npm run api:test, na raiz do projeto)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from fastapi.testclient import TestClient  # noqa: E402

from app.controllers.livro_controller import LivroController  # noqa: E402
from app.routes import livro_routes  # noqa: E402
from app.servicos.openlibrary import OpenLibraryIndisponivel  # noqa: E402
from main import app  # noqa: E402


class ClienteFalso:
    """Imita o OpenLibraryClient com dados fixos; 'fora' simula a Open Library caída."""
    def __init__(self, fora=False):
        self.fora = fora

    def _checar(self):
        if self.fora:
            raise OpenLibraryIndisponivel('Não consegui falar com a Open Library.')

    def buscar(self, termo, limite):
        self._checar()
        if termo.lower() == 'vazio':
            return {'docs': []}
        return {'docs': [
            {'key': '/works/OL27448W', 'title': 'The Lord of the Rings',
             'author_name': ['J. R. R. Tolkien'], 'first_publish_year': 1954,
             'cover_i': 14625765, 'subject': ['Fiction']},
            {'title': 'Sem chave, deve sumir'},
        ]}

    def obra(self, obra_id):
        self._checar()
        if obra_id != 'OL27448W':
            return None
        return {'title': 'The Lord of the Rings', 'covers': [14625765],
                'first_publish_date': '1954', 'subjects': ['Fiction'],
                'description': 'Uma saga.',
                'authors': [{'author': {'key': '/authors/OL26320A'}}]}

    def autor(self, autor_id):
        self._checar()
        return {'name': 'J. R. R. Tolkien'} if autor_id == 'OL26320A' else None

    def fechar(self):
        pass


livro_routes.controller = LivroController(ClienteFalso())
c = TestClient(app)
falhas = 0


def t(descricao, resposta, esperado, verificacao=None):
    global falhas
    ok = resposta.status_code == esperado
    if ok and verificacao:
        try:
            ok = verificacao(resposta.json())
        except Exception:
            ok = False
    print(('  ok      ' if ok else '  FALHOU  ') + f'{descricao} -> {resposta.status_code}')
    if not ok:
        falhas += 1


print('\nRAIZ E SAÚDE')
t('GET   /', c.get('/'), 200, lambda j: j['fonte'] == 'Open Library')
t('GET   /api/saude', c.get('/api/saude'), 200, lambda j: j['status'] == 'ok')

print('\nTELA 1 · INÍCIO')
t('GET   /api/inicio', c.get('/api/inicio'), 200, lambda j: len(j['assuntos']) == 6)

print('\nTELA 2 · BUSCA')
t('GET   /api/livros?q=tolkien', c.get('/api/livros', params={'q': 'tolkien'}), 200,
  lambda j: len(j) == 1 and j[0]['titulo'] == 'The Lord of the Rings'
  and j[0]['autores'] == ['J. R. R. Tolkien'] and j[0]['id'] == 'OL27448W'
  and j[0]['capa'].endswith('-M.jpg'))
t('GET   /api/livros?q=vazio (sem resultado)', c.get('/api/livros', params={'q': 'vazio'}), 200,
  lambda j: j == [])
t('GET   /api/livros sem q', c.get('/api/livros'), 422)
t('GET   /api/livros?q=   (só espaços)', c.get('/api/livros', params={'q': '   '}), 422)
t('GET   /api/livros?limite=0', c.get('/api/livros', params={'q': 'x', 'limite': 0}), 422)
t('GET   /api/livros?limite=999', c.get('/api/livros', params={'q': 'x', 'limite': 999}), 422)

print('\nTELA 3 · DETALHE')
t('GET   /api/livros/OL27448W', c.get('/api/livros/OL27448W'), 200,
  lambda j: j['chave'] == '/works/OL27448W' and j['ano'] == 1954
  and j['autores'] == ['J. R. R. Tolkien'] and j['descricao'] == 'Uma saga.')
t('GET   /api/livros/OL99999W (não existe)', c.get('/api/livros/OL99999W'), 404)
t('GET   /api/livros/abc (formato errado)', c.get('/api/livros/abc'), 422)

print('\nOPEN LIBRARY FORA DO AR')
livro_routes.controller = LivroController(ClienteFalso(fora=True))
t('GET   /api/livros?q=tolkien com a API caída', c.get('/api/livros', params={'q': 'tolkien'}), 503)
t('GET   /api/livros/OL27448W com a API caída', c.get('/api/livros/OL27448W'), 503)
livro_routes.controller = LivroController(ClienteFalso())

print()
if falhas:
    print(f'{falhas} rota(s) falharam.')
    sys.exit(1)
print('TODAS AS ROTAS OK')
