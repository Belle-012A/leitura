"""Casos de uso dos livros: buscar, abrir um livro e os assuntos da tela Início.

O controller decide o que fazer (buscar, montar o autor de cada obra, devolver
None quando não existe). Não sabe de HTTP: quem responde 404, 422 ou 503 é a rota.
"""
from app.controllers.dicionarios import (
    livro_da_busca, livro_da_obra, livro_para_dicionario,
)
from app.data.assuntos import ASSUNTOS
from app.servicos.openlibrary import OpenLibraryClient


class LivroController:
    def __init__(self, cliente=None):
        self._cliente = cliente or OpenLibraryClient()

    def inicio(self):
        return {'assuntos': list(ASSUNTOS)}

    def buscar(self, termo, limite):
        termo = (termo or '').strip()
        if not termo:
            raise ValueError('informe um assunto, título ou autor para buscar')
        dados = self._cliente.buscar(termo, limite)
        livros = [livro_da_busca(doc) for doc in dados.get('docs', [])]
        return [livro_para_dicionario(livro) for livro in livros if livro is not None]

    def obter(self, obra_id):
        obra = self._cliente.obra(obra_id)
        if obra is None:
            return None
        nomes = self._nomes_dos_autores(obra)
        return livro_para_dicionario(livro_da_obra(obra_id, obra, nomes))

    # --- apoio ---
    def _nomes_dos_autores(self, obra):
        """A obra traz só as chaves dos autores; o nome sai de /authors/<id>.json."""
        nomes = []
        for entrada in obra.get('authors') or []:
            chave = (entrada.get('author') or {}).get('key') or ''
            if not chave:
                continue
            autor = self._cliente.autor(chave.rsplit('/', 1)[-1])
            if autor and autor.get('name'):
                nomes.append(autor['name'])
        return nomes
