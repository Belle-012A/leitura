"""Endereços HTTP dos livros. Aqui ficam só os códigos de resposta.

  GET /api/inicio            assuntos de partida (tela 1)
  GET /api/livros?q=...      busca (tela 2)
  GET /api/livros/{id}       um livro (tela 3), ex.: /api/livros/OL27448W

Respostas: 200 ok · 404 o livro não existe · 422 pedido mal formado ·
503 a Open Library não respondeu.
"""
from fastapi import APIRouter, HTTPException, Path, Query

from app.config import LIMITE_MAXIMO, LIMITE_PADRAO
from app.controllers.livro_controller import LivroController
from app.servicos.openlibrary import OpenLibraryIndisponivel

router = APIRouter(prefix='/api', tags=['livros'])

# O controller é trocado nos testes (testar_rotas.py) por um que não usa a rede.
controller = LivroController()


@router.get('/inicio')
def inicio():
    return controller.inicio()


@router.get('/livros')
def buscar_livros(q: str = Query('', max_length=100),
                  limite: int = Query(LIMITE_PADRAO, ge=1, le=LIMITE_MAXIMO)):
    try:
        return controller.buscar(q, limite)
    except ValueError as erro:
        raise HTTPException(422, str(erro))
    except OpenLibraryIndisponivel as erro:
        raise HTTPException(503, str(erro))


@router.get('/livros/{obra_id}')
def livro(obra_id: str = Path(pattern=r'^OL\d+W$')):
    try:
        dados = controller.obter(obra_id)
    except OpenLibraryIndisponivel as erro:
        raise HTTPException(503, str(erro))
    if dados is None:
        raise HTTPException(404, 'livro não encontrado')
    return dados
