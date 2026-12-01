---
name: atlas-lane-design
description: Lane Design 2D do ATLAS. Regra direção anti-slop (taste-skill), formatação/arquitetura visual, figuras isométricas hairline, ui-canvas e acessibilidade WCAG 2.2 AA para tarefas [design].
---

# Lane Design (2D e UI/UX)

Use esta lane com **Progressive Disclosure**: consulte `references/2d-skills-map.md` para carregar apenas a skill especialista necessária ao subproblema da tarefa.

## Quando usar

- O maestro declarou o paradigma `design` ou a operação `design`.
- Uma tarefa do plano tem a tag `[design]`.
- Pular quando a mudança não altera interface nem ativos visuais 2D.

## Como funciona

### 1. Descoberta (fase 2)

1. Rode `design-system` (extrair tokens existentes ou gerar base) e `brand-discovery` para produto novo.
2. Acione o agente `design-director` para gerar `docs/atlas/<slug>/design-brief.md` seguindo `design-taste-frontend` (**Taste Skill**: uma direção clara, bordas iguais, 1 seção por tela, UI/fotos reais) e `frontend-design-direction`.
3. Para componentes ou layouts novos de alto impacto, valide um rascunho interativo com `ui-canvas` antes de codar em produção.

### 2. Implementação (fase 4, tarefas `[design]`)

- Carregue este skill e o par exato em `references/2d-skills-map.md`:
  - **Formatação e Arquitetura UI:** `better-layout`, `better-typography`, `better-colors`, `vercel-composition-patterns`, `build-design`, `make-interfaces-feel-better` e o skill da stack (`react-patterns`, `liquid-glass-design`).
  - **Ilustração Técnica e 2D Interativo:** `hairline-create` / `hairline-adopt` (figuras isométricas em linha fina que respondem ao ponteiro), `canvas-design`, `pixijs-2d` ou `rive-interactive`.
- Zero valores visuais soltos: cor, raio, espaço e sombra vêm de tokens. Todo componente nasce com estados vazio, carregando, erro, sucesso e foco por teclado.

### 3. Revisão e Critério de Pronto (fase 5)

Em paralelo (ou via `/swarm` / subagente `browser`):
- `design-director`: aderência ao brief, tokens, `interface-review` e `web-design-guidelines`.
- `a11y-architect`: WCAG 2.2 AA (`frontend-a11y`, contraste, foco, alvos de toque).
- Revisor da stack (`react-reviewer`…) e `click-path-audit` em fluxos encadeados.
- **Pronto quando:** tokens respeitados, zero achado CRITICAL/HIGH, check em navegador real (desktop + mobile) e screenshots anexados ao Gate 2.

## Exemplos

```
- [design] Hero e seção de métricas com figura isométrica interativa (hairline-create) e tokens OKLCH (better-colors)
```

```
HIGH design — Card de preço quebra alinhamento de borda no mobile 375px. Evidência: src/ui/Pricing.tsx:54
```
