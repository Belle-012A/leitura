"""Tradução: o JSON da Open Library vira Livro, e o Livro vira dicionário do app.

Esta é a conversão da regra A2: a tela recebe os nomes do app
(titulo, autores, ano, capa), nunca os nomes da Open Library
(title, author_name, first_publish_year, cover_i).
"""
import re

from app.models.livro import Livro, capa_id_valido


def ano_de(texto):
    """'1954' ou '1954-07-29' -> 1954. Sem ano reconhecível -> None."""
    achado = re.search(r'\d{4}', str(texto or ''))
    return int(achado.group()) if achado else None


def descricao_de(valor):
    """A Open Library manda a descrição como texto ou como {'value': texto}."""
    if isinstance(valor, dict):
        return valor.get('value', '')
    return valor or ''


def livro_da_busca(doc):
    """Um item de /search.json vira Livro. Sem chave ou sem título -> None."""
    chave = doc.get('key') or ''
    try:
        return Livro(
            chave=chave,
            titulo=doc.get('title') or '',
            autores=doc.get('author_name') or [],
            ano=doc.get('first_publish_year'),
            capa_id=doc.get('cover_i') if capa_id_valido(doc.get('cover_i')) else None,
            assuntos=doc.get('subject') or [],
        )
    except ValueError:
        return None          # item incompleto da API externa: a busca pula


def livro_da_obra(obra_id, obra, nomes_dos_autores):
    """Uma obra de /works/<id>.json vira Livro, com os nomes dos autores já buscados."""
    covers = obra.get('covers') or []
    return Livro(
        chave=f'/works/{obra_id}',
        titulo=obra.get('title') or '',
        autores=nomes_dos_autores,
        ano=ano_de(obra.get('first_publish_date')),
        capa_id=next((capa for capa in covers if capa_id_valido(capa)), None),
        assuntos=obra.get('subjects') or [],
        descricao=descricao_de(obra.get('description')),
    )


def livro_para_dicionario(livro):
    """O formato que o front recebe. Os nomes são os do app."""
    return {
        'chave': livro.mostrar_chave(),
        'id': livro.mostrar_id(),
        'titulo': livro.mostrar_titulo(),
        'autores': livro.mostrar_autores(),
        'ano': livro.mostrar_ano(),
        'capa': livro.mostrar_capa(),
        'assuntos': livro.mostrar_assuntos(),
        'descricao': livro.mostrar_descricao(),
    }
