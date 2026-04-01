# Dashboard Interativo de Dados Olímpicos

Projeto acadêmico desenvolvido na UFV-CRP para a disciplina de Visualização da informação.
Dashboard web com 3 visualizações interativas sobre dados históricos das Olimpíadas,
construído com D3.js, HTML e CSS.

## Visualizações

**Vis 1 — Medalhas por País**
- Gráfico de barras dinâmico com ranking de medalhas por país
- Filtro por esporte via dropdown
- Clique no país exibe lista lateral de atletas e medalhas

**Vis 2 — Scatterplot Altura × Peso**
- Correlação entre altura e peso dos atletas por esporte
- Filtro por ano via dropdown
- Tooltip com nome, país e esporte do atleta

**Vis 3 — Desempenho por País ao Longo dos Anos**
- Scatterplot animado por ano: total de atletas (eixo X) × total de medalhas (eixo Y)
- Animação cíclica que reinicia ao atingir o último ano

## Tecnologias

- D3.js
- HTML5 / CSS3
- JavaScript

## Dataset

[Olympic Sports and Medals, 1896-2014](https://www.kaggle.com/datasets/the-guardian/olympic-games) — `athlete_events.csv`
