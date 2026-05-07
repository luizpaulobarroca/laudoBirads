# Laudo Completo — BI-RADS Mamografia

Ferramenta web (single-page, sem build) para estruturar laudos de mamografia
seguindo o ACR BI-RADS® Atlas, 5ª edição.

## Como usar

Abra `index.html` no navegador (basta clique duplo) ou hospede em qualquer
servidor estático (GitHub Pages, Netlify, Nginx, etc.). Não há dependências.

## Sessões do laudo

1. Identificação (paciente, idade, data, solicitante)
2. Indicação clínica (rastreamento, diagnóstico, acompanhamento, pré-operatório)
3. Técnica e método (2D, tomossíntese, incidências de rotina e complementares, qualidade)
4. Comparação com exames anteriores
5. Composição mamária (ACR A–D)
6. Achados — Mama Direita (massa, calcificações, distorção arquitetural, assimetria)
7. Achados — Mama Esquerda (idem)
8. Achados associados (retrações, espessamentos, linfonodos)
9. Categoria BI-RADS (0, 1, 2, 3, 4A, 4B, 4C, 5, 6)
10. Conduta / recomendação (sugerida automaticamente conforme a categoria)

A pré-visualização do laudo é gerada em tempo real e pode ser copiada
ou impressa.

## Arquivos

- `index.html` — estrutura do formulário e da pré-visualização
- `styles.css` — estilo da interface
- `app.js` — geração dinâmica do texto do laudo

## Aviso

Ferramenta de apoio à elaboração do laudo. Não substitui o julgamento
clínico do médico radiologista.
