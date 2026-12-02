"""Livro: a regra de negócio do app, independente da forma como a API externa escreve.

Um Livro sempre tem título e uma chave no formato '/works/OL...W'.
Valida na criação, para que nenhuma rota devolva um livro sem título.
"""
import re

from app.config import COVERS_URL

PADRAO_CHAVE = re.compile(r'^/works/(OL\d+W)$')


def capa_id_valido(valor):
    return type(valor) is int and valor > 0


class Livro:
    def __init__(self, chave, titulo, autores=None, ano=None, capa_id=None,
                 assuntos=None, descricao=''):
        if not PADRAO_CHAVE.match(chave or ''):
            raise ValueError("a chave do livro precisa ser '/works/OL...W'")
        if not (titulo or '').strip():
            raise ValueError('o livro precisa de um título')
        self._chave = chave
        self._titulo = titulo.strip()
        self._autores = [nome for nome in (autores or []) if nome]
        self._ano = ano
        self._capa_id = capa_id
        self._assuntos = list(assuntos or [])[:10]      # a tela mostra até 10
        self._descricao = (descricao or '').strip()

    def mostrar_chave(self):
        return self._chave

    def mostrar_id(self):
        """'OL27448W': o pedaço do endereço que vai na rota /api/livros/{id}."""
        return PADRAO_CHAVE.match(self._chave).group(1)

    def mostrar_titulo(self):
        return self._titulo

    def mostrar_autores(self):
        return list(self._autores)

    def mostrar_ano(self):
        return self._ano

    def mostrar_capa(self):
        """Endereço da capa em tamanho médio, ou None quando não há capa."""
        if not capa_id_valido(self._capa_id):
            return None
        return f'{COVERS_URL}/{self._capa_id}-M.jpg'

    def mostrar_assuntos(self):
        return list(self._assuntos)

    def mostrar_descricao(self):
        return self._descricao

    def __repr__(self):
        return f'Livro({self._titulo!r})'
