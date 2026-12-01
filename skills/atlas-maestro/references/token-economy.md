# Economia e Padronização de Tokens (ATLAS)

Regras operacionais para manter o consumo de tokens enxuto e previsível em sessões longas e multi-agente.

## 1. Handoff Pointer-First (obrigatório em subagentes)

Nunca copie o conteúdo de `spec.md`, `plan.md`, `design-brief.md` ou diffs inteiros no prompt de `invoke_subagent` / `@agente`. Use este template fixo (~8 linhas):

```text
Tarefa: <descrição em 1 frase> [tag]
Contexto: docs/atlas/<slug>/plan.md#L<ini>-L<fim> (e design-brief.md#L... se houver)
Arquivos-alvo: <lista curta; não edite fora dela>
Verificação: <comando exato de teste/lint>
Retorno: máximo 12 linhas (status, arquivos alterados, comando rodado, achados com arquivo:linha).
```

## 2. Reuso e ciclo de vida de subagentes

- **Reuso via `send_message`:** no Antigravity, se um revisor (`code-reviewer`, `design-director`, `a11y-architect`) ficar `Idle`, envie os novos ponteiros via `send_message` em vez de abrir um novo subagente do zero.
- **Zero polling:** após `invoke_subagent` ou `run_command` em background, não chame `manage_subagents`/`manage_task` em loop; aguarde o wakeup reativo.
- **Swarm econômico:** prefira `/swarm` para fan-out com dependência entre workers, pois membros em `Waiting` consomem **0 tokens** até serem mencionados.
- **Workflow estruturado:** prefira `/run-workflow` para revisar N arquivos em paralelo com saída JSON Schema, mantendo logs de leitura fora da janela principal.

## 3. Roteamento econômico de modelos

| Papel | Claude Code | Antigravity | Gemini CLI |
|---|---|---|---|
| Pesquisa, contagem, docs, lint, formatação | `haiku` | `flash` | `inherit` (ou `gemini-3-flash` em override) |
| Implementação SDD, revisão de código, design 2D/3D/motion | `sonnet` | `pro` | `inherit` |
| Classificação `large`, ADR, `audit-lead`, verificador adversarial | `opus` | `pro` | `inherit` |

## 4. Compressão de leitura e CLI

- **Leitura fatiada:** use `grep_search`/`find_by_name` primeiro; leia arquivos grandes com `StartLine`/`EndLine` (`view_file`/`read_file`).
- **Git compacto:** rode `git diff --stat` ou `git diff --name-only` antes de inspecionar hunks específicos.
- **JSON e logs:** use `--jq` no `gh` CLI, `--quiet` no `skills` CLI e `tail -n 80` em logs de erro.
- **RTK opcional:** se o binário `rtk` estiver instalado no `PATH`, prefira `rtk git ...`, `rtk find ...` para comprimir saídas verbosas.

## 5. Formato compacto de Ledger e Ruling

Salve em `docs/atlas/<data>-<slug>/ledger.md` em linhas únicas:

```text
YYYY-MM-DD HH:mm | <fase> | Ruling: <decisão> -> <motivo em 1 frase> [risco: baixo|médio|alto]
```

## 6. Compactação estratégica (`strategic-compact` + `context-budget`)

Acione `strategic-compact` (ou `/compact` preservando ponteiros para `docs/atlas/<slug>/`) nestes marcos:
1. Fim da Descoberta → antes de escrever o plano.
2. Após aprovação do Gate 1 → antes de iniciar o SDD.
3. A cada 3–4 tarefas do SDD ou quando `context-budget` indicar pressão de contexto.
