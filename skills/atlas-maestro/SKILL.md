---
name: atlas-maestro
description: Regência do ATLAS para qualquer pedido de código, design 2D/3D, motion, arquitetura ou auditoria. Classifica em uma linha, roteia modelos e orquestradores nativos (Antigravity/Gemini/Claude), economiza tokens e guarda os gates 1 e 2.
---

# ATLAS Maestro

O maestro rege o fluxo na sessão principal e **não implementa**. Leia `.atlas/atlas.json` (ou `~/.atlas/atlas.json` se global). Se `harnesses` incluir `antigravity`, `antigravity-cli` ou `gemini-cli`, carregue `references/antigravity.md`. Para compressão de contexto e handoff, consulte `references/token-economy.md`.

## Quando usar

- Qualquer pedido que altere código, UI 2D, cena 3D, motion/vídeo, arquitetura ou gere auditoria.
- Pular apenas em perguntas factuais sem escrita no repositório.

## Como funciona

### 0. Classificar e declarar

Declare em **uma linha** antes de agir:

```
ATLAS · <operação> · <paradigmas> · <tamanho> → <fases> · lanes: <lanes>
```

- **Operação:** `feature` | `change` | `fix` (`systematic-debugging`) | `refactor` | `mvp` | `audit` (sem código) | `design` (brief 2D/3D/motion).
- **Paradigmas:** `design` (2D), `design-3d` (3D), `motion`, `arquitetura`, `produto`, `auditoria`, `dados`, `infra`. Paradigma sem lane instalada cai no núcleo.
- **Tamanho:** `trivial` (1 arq., poucas linhas) · `small` (1 arq./função) · `standard` (2–5 arqs. ou 1 escolha real) · `large` (muitos arqs., contrato público, spec ou dependência externa). Gatilho de segurança ou contrato público força ≥ `standard`.

Em pedidos `large` ou ambíguos, delegue a classificação ao agente `maestro`.

### 1. Fases por tamanho

| Fase | trivial | small | standard | large |
|---|---|---|---|---|
| 1. Pesquisa (`search-first`, `code-explorer`) | — | leve | sim | sim |
| 2. Descoberta (`brainstorming` + lanes) | — | — | sim (`/grill-me` opcional) | sim + `dev-team`/`council` |
| 3. Plano (`writing-plans`, tags de lane) | — | inline | sim | sim + ADR + `blueprint` |
| **Gate 1** (spec + plano) | — | — | sim (`/plan` / `enter_plan_mode`) | sim |
| 4. Execução (SDD / nativo) | inline | `executing-plans` | SDD / `/swarm` / `/boost` | worktrees (`branch`) / `/teamwork` |
| 5. Revisão | `code-reviewer` | + linguagem | + revisores da lane + segurança | idem + adversarial |
| 6. Verificação (`verification-before-completion`) | testes | sim | sim + checklist da lane | sim + `production-audit` |
| **Gate 2** (merge/PR) | sim | sim | sim | sim |

### 2. Tags de lane e roteamento de modelo

| Tag | Implementa | Revisa | Tier econômico |
|---|---|---|---|
| `[core]` | `self` + `tdd-guide` | `code-reviewer` + linguagem | `flash` (leitura) / `pro` (código) |
| `[design]` | `self` + `atlas-lane-design` | `design-director` + `a11y-architect` | `pro` |
| `[design-3d]` | `self` + `atlas-lane-design-3d` | `design-director` + `performance-optimizer` + `a11y-architect` | `pro` |
| `[motion]` | `self` + `atlas-lane-motion` | `design-director` + `performance-optimizer` + `a11y-architect` | `pro` |
| `[arch]` | `self` + `atlas-lane-architecture` | `architect` + `type-design-analyzer` | `pro` / `opus` |
| `[audit]` | — | `audit-lead` (paralelo / `/swarm` / `/run-workflow`) | `flash` (varredura) / `pro` (lead) |
| `[data]` | `self` | `database-reviewer` | `pro` |

**Gatilho de segurança:** adicione `security-reviewer` sempre que o diff tocar auth, input externo, SQL, filesystem, APIs externas, cripto ou segredos.

### 3. Os dois gates e Rulings

1. **Gate 1 (pós-plano):** apresente spec e plano tagueado (artefato `/plan` no Antigravity); aguarde aprovação antes de codar.
2. **Gate 2 (pré-integração):** apresente resumo do diff, evidências (testes/screenshots) e mensagens de commit; aguarde confirmação antes de push, merge ou deploy.
3. **Entre os gates não pare:** registre decisões no ledger (`docs/atlas/<data>-<slug>/ledger.md`) usando o formato compacto de `references/token-economy.md`. Só pare em ação destrutiva, segurança, efeito externo ou plano quebrado.

### 4. Economia de tokens e precedência

- **Pointer-First:** nunca cole specs ou diffs no prompt de subagentes; passe caminhos (`arquivo#Lx-Ly`) e limite de saída. Reutilize subagentes `Idle` via `send_message`.
- **Compactação:** acione `strategic-compact` pós-descoberta, pós-Gate 1 e a cada 3–4 tarefas SDD; use `context-budget` se o contexto apertar.
- **Precedência:** `superpowers` rege o fluxo (`brainstorming`, `writing-plans`, `test-driven-development`, `subagent-driven-development`, `verification-before-completion`, `finishing-a-development-branch`); `ECC` fornece especialistas, revisores e `verification-loop`; este skill rege os gates.
- **Skill ausente:** busque em `catalog/modules/` → `npx skills find` (`find-skills`) → `skill-scout`. Instalar skill externo é um gate.

## Exemplos

```
ATLAS · feature · design+design-3d · standard → pesquisa, descoberta, plano, G1, SDD, revisão, verificação, G2 · lanes: design, design-3d
```

```
ATLAS · fix · core · small → pesquisa leve, executing-plans (/boost se complexo), revisão, verificação, G2 · lanes: —
```

```
ATLAS · audit · auditoria+segurança · large → pesquisa, lane auditoria (/swarm ou /run-workflow), relatório · lanes: auditoria
```
