"""Cliente da Open Library: o ÚNICO arquivo do backend que fala com a API externa.

Controllers pedem livros aqui; nenhuma rota chama httpx diretamente.
Devolve o JSON cru da Open Library (nomes de campo da API). Quem traduz
para o formato do app é o controller, em controllers/dicionarios.py.

Endpoints usados (conferidos em 25/11/2026):
  /search.json?q=...&limit=...&fields=...   busca
  /works/<OL...W>.json                      obra
  /authors/<OL...A>.json                    autor
"""
import httpx

from app.config import OPEN_LIBRARY_URL, TEMPO_LIMITE, USER_AGENT

CAMPOS_DA_BUSCA = 'key,title,author_name,first_publish_year,cover_i,subject'


class OpenLibraryIndisponivel(Exception):
    """A Open Library não respondeu, ou respondeu erro. A rota vira 503."""


class OpenLibraryClient:
    def __init__(self, transporte=None):
        # transporte: só os testes trocam; em uso normal fica None (rede de verdade)
        self._http = httpx.Client(
            base_url=OPEN_LIBRARY_URL,
            timeout=TEMPO_LIMITE,
            headers={'User-Agent': USER_AGENT, 'Accept': 'application/json'},
            transport=transporte,
        )

    def _pedir(self, caminho, parametros=None):
        """GET. Devolve o JSON, ou None quando a Open Library responde 404."""
        try:
            resposta = self._http.get(caminho, params=parametros)
        except httpx.HTTPError as erro:
            raise OpenLibraryIndisponivel(
                'Não consegui falar com a Open Library. Confira a internet e tente de novo.'
            ) from erro
        if resposta.status_code == 404:
            return None
        if resposta.status_code >= 400:
            raise OpenLibraryIndisponivel(
                f'A Open Library respondeu com erro {resposta.status_code}. Tente de novo.'
            )
        return resposta.json()

    def buscar(self, termo, limite):
        """Busca livros pelo termo. Sempre devolve um dicionário com 'docs'."""
        dados = self._pedir('/search.json', {
            'q': termo,
            'limit': limite,
            'fields': CAMPOS_DA_BUSCA,
        })
        if dados is None:
            raise OpenLibraryIndisponivel('A busca da Open Library respondeu com erro 404.')
        if not isinstance(dados, dict) or not isinstance(dados.get('docs'), list):
            raise OpenLibraryIndisponivel('A Open Library devolveu uma resposta de busca inválida.')
        return dados

    def obra(self, obra_id):
        """Uma obra pelo id (ex.: 'OL27448W'). None se não existir."""
        return self._pedir(f'/works/{obra_id}.json')

    def autor(self, autor_id):
        """Um autor pelo id (ex.: 'OL26320A'). None se não existir."""
        return self._pedir(f'/authors/{autor_id}.json')

    def fechar(self):
        self._http.close()
