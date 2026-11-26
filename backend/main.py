"""Ponto de entrada da API do app "O que devo ler".

Rodar (a partir da pasta backend, com o venv ativo):  uvicorn main:app --reload
Ou, da raiz do projeto:                               npm run api:dev
Documentação interativa:                              http://127.0.0.1:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.livro_routes import router as livro_router

app = FastAPI(title='O que devo ler · API', version='1.0')

# O app roda em outra origem (localhost:5173 no navegador, ou o celular na
# rede). Sem CORS liberado, o navegador bloqueia a resposta.
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(livro_router)


@app.get('/')
def raiz():
    return {'api': 'O que devo ler', 'fonte': 'Open Library', 'docs': '/docs'}


@app.get('/api/saude')
def saude():
    return {'status': 'ok'}
