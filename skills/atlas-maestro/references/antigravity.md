# ATLAS no Google Antigravity e Gemini CLI

Guia de tradução de ferramentas e acoplamento dos orquestradores nativos do **Antigravity App/IDE**, **Antigravity CLI (`agy`)** e **Gemini CLI (`gemini`)** ao fluxo do ATLAS.

## 1. Mapa de ferramentas por runtime

| Ação do skill | Claude Code | Antigravity App/IDE | Antigravity CLI (`agy`) | Gemini CLI (`gemini`) |
|---|---|---|---|---|
| Carregar skill | `Skill` | `lookup_skill` / `lookup_skills` | `lookup_skill` / `read_file` | `activate_skill` |
| Despachar agente nomeado | `Task` (`subagent_type`) | `invoke_subagent` (`.agents/agents/`) | `invoke_subagent` | `@<agente>` / `invoke_agent` (`.gemini/agents/`) |
| Implementador genérico | `general-purpose` | `invoke_subagent` (`self`) | `invoke_subagent` (`self`) | `@generalist` |
| Exploração leitura | `Explore` | `invoke_subagent` (`research`) | `invoke_subagent` (`research`) | `@codebase_investigator` |
| Navegador / playtest | Playwright/MCP | subagente `browser` (`/browser`) | `/browser` | `@browser_agent` |
| Pergunta estruturada | texto / UI | `ask_question` | `ask_question` | `ask_user` |
| Lista de tarefas | `TodoWrite` | artefato `task` | artefato `task` | `write_todos` |
| Ler / Criar / Editar | `Read` / `Write` / `Edit` | `view_file` / `write_to_file` / `replace_file_content` | `read_file` / `write_file` / `edit_file` | `read_file` / `write_file` / `replace` |
| Buscar / Listar | `Grep` / `Glob` | `grep_search` / `find_by_name` | `grep_search` / `find_by_name` | `grep_search` / `glob` |
| Shell e Web | `Bash` / `WebSearch` / `WebFetch` | `run_command` / `search_web` / `read_url_content` | `run_command` / `search_web` / `read_url_content` | `run_shell_command` / `google_web_search` / `web_fetch` |

## 2. Orquestradores nativos acoplados ao ATLAS

Os orquestradores nativos **não substituem** o `atlas-maestro`: eles executam fases específicas preservando a classificação, `docs/atlas/<data>-<slug>/`, o ledger e os Gates 1 e 2.

| Fase / Cenário ATLAS | Orquestrador nativo | Como acoplar sem perder os gates |
|---|---|---|
| **Descoberta** (`standard`/`large`) | `/grill-me` | Conduz entrevista de escopo antes da spec; use `ask_question` para decisões fechadas. |
| **Gate 1** (`standard`/`large`) | `/plan` (App/IDE) · `enter_plan_mode` (Gemini) | Gere `implementation_plan.md` (`RequestFeedback: true`) apontando para `docs/atlas/<slug>/plan.md` e aguarde *Proceed*. |
| **SDD sequencial** | `invoke_subagent` + `send_message` | Passe apenas ponteiros (`arquivo#Lx-Ly`). Reutilize revisores `Idle` via `send_message`. **Nunca faça polling em loop** (aguarde wakeup reativo). |
| **`fix` complexo / race / algoritmo** | `/boost` | Roda DeepCoder/DeepInvestigator com desafio e testes antes de entregar ao Gate 2. |
| **Tarefas paralelas independentes / `audit`** | `/swarm` | `@workers` com posse exclusiva de arquivo + `@verifier` em modelo distinto. Membros em `Waiting` gastam **0 tokens**. |
| **Varredura em lote (muitos arquivos/pacotes)** | `/run-workflow` | Script Python com `parallel()`/`pipeline()` e saída em JSON Schema fora do contexto principal. |
| **Projeto `large` multi-milestone** | `/teamwork` ou `/goal` | Fase 1 do `/teamwork` = Gate 1; após Fase 2 (Sentinel/Auditors), consolide no ledger e pare antes de push/merge para o Gate 2. |
| **Worktrees (`large`)** | `invoke_subagent` (`Workspace: "branch"`) | Isolamento por tarefa; o parent integra apenas após revisão. |

## 3. Regras operacionais de baixo custo

- **Regência única:** subagentes podem abrir até 10 níveis no Antigravity (e 0 no Gemini CLI), mas só a sessão principal declara a linha `ATLAS · ...`, escreve no ledger e libera os Gates 1 e 2.
- **Permissões:** mantenha a política de comandos sem auto-aprovação de `git push`/`merge`/`deploy` para proteger o Gate 2.
- **Playtest visual:** em tarefas `[design]`, `[design-3d]` e `[motion]`, dispare o subagente `browser` (ou `/browser`) para capturar screenshots desktop/mobile e erros de console antes do Gate 2.
