"""Configurações da API: endereços externos, limites e identificação.

Nada aqui é segredo: a Open Library é pública e não pede chave (regra A5).
"""

# A API pública que alimenta o app.
OPEN_LIBRARY_URL = 'https://openlibrary.org'
COVERS_URL = 'https://covers.openlibrary.org/b/id'

# A Open Library pede que o cliente se identifique no User-Agent.
# Sem e-mail pessoal: o nome do projeto basta para um trabalho de estudo.
USER_AGENT = 'OQueDevoLer/1.0 (projeto de estudo, FATEC)'

# Tempo máximo de espera por resposta, em segundos.
TEMPO_LIMITE = 10.0

# Limites da busca. O app pede 20 por vez; o máximo protege a API externa.
LIMITE_PADRAO = 20
LIMITE_MAXIMO = 50
