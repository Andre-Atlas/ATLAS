---
name: atlas-lane-motion
description: Lane Motion do ATLAS. Coordena animação de UI 2D/3D, GSAP e composição de vídeo HTML frame-a-frame com HyperFrames para tarefas [motion].
---

# Lane Motion (Animação e Vídeo HyperFrames)

## Quando usar

- O maestro declarou o paradigma `motion`.
- Uma tarefa do plano tem a tag `[motion]` (micro-interações, scroll, view transitions, vídeo programático).

## Como funciona

### 1. Descoberta (fase 2)

1. Carregue `motion-foundations` sempre primeiro (tokens de duração/spring, continuidade vetorial e `prefers-reduced-motion`).
2. Defina o alvo no `design-brief.md`: **UI Motion** (interativo na página) ou **Vídeo/Composição** (renderizado para MP4/apresentação).

### 2. Implementação (fase 4, tarefas `[motion]`)

- **UI Motion (DOM / React / SVG):**
  - Carregue `better-motion`, `motion-patterns` (ou `motion-advanced`), `gsap-scrolltrigger` ou `vercel-react-view-transitions`.
  - Anime apenas propriedades de compositor (`transform`, `opacity`, `clip-path`); nunca dispare layout thrash (`top`, `left`, `width`, `height`).
- **Vídeo e Composição 2D/3D com HyperFrames:**
  - Carregue `hyperframes` e `hyperframes-cli` (linha do tempo pausada e determinística HTML → MP4).
  - Busque blocos prontos antes de escrever do zero via `hyperframes-registry`.
  - Use `figma` para importar tokens/frames do Figma como estados reconstruídos, `media-use` para ativos de mídia e `style-sampling` ou `taste` + `taste-application` para direção estética.
  - Use `remotion-video-creation` ou `manim-video` apenas se o projeto já exigir Remotion ou animação matemática em Python.

### 3. Revisão e Critério de Pronto (fase 5)

- **HyperFrames:** `npx hyperframes check --json` sem violações antes do Gate 2.
- `performance-optimizer`: 60 fps estável e zero jank.
- `a11y-architect`: `prefers-reduced-motion` reduz ou desliga movimento não essencial.
- `design-director`: continuidade de vetor e propósito narrativo (sem "idle wobble" gratuito).

## Exemplos

```
- [motion] Vídeo de lançamento em HyperFrames importando tokens do Figma e blocos do hyperframes-registry
```

```
HIGH motion — Animação de card anima property width causando layout thrash em src/ui/Drawer.tsx:31
```
