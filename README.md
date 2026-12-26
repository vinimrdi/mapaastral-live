# mapaastral.live

Site de astrologia em português: mapa astral, retrato, leitura de hoje, calendário e convite para comparar signos.

- Site estático, no GitHub Pages. Domínio: mapaastral.live.
- O mapa é calculado no aparelho de quem abre. O site não recebe data, hora nem cidade de nascimento.
- `index.html` e `app-*.js` são o painel, já empacotado. As pastas com nome de página são as páginas públicas.
- `_gerador/` cria as páginas públicas. A tarefa "Céu do dia" roda toda madrugada e atualiza `/mapa-astral-diario/`.
- Rodar à mão: `cd _gerador/codigo && npm ci && node diario.mjs`.
- Nunca guardar segredo, chave ou dado de pessoa neste repositório.

Créditos de imagens, letras e bibliotecas: [CREDITOS.md](CREDITOS.md).
