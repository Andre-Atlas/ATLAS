---
name: atlas-lane-design-3d
description: Lane Design 3D do ATLAS. Regra modelagem procedural (img2threejs), arquitetura de cenas Three.js/R3F/WebGL/WebGPU, pipeline Blender/Spline e orçamento de GPU para tarefas [design-3d].
---

# Lane Design 3D (Modelagem e Arquitetura Espacial)

## Quando usar

- O maestro declarou o paradigma `design-3d`.
- Uma tarefa do plano envolve Three.js, React Three Fiber, WebGL/WebGPU, WebXR, Spline, Babylon.js, Blender ou reconstrução 3D (`[design-3d]`).
- Pular para cenas puramente 2D (use `atlas-lane-design`).

## Como funciona

### 1. Descoberta e Arquitetura Espacial (fase 2)

Peça ao agente `design-director` a seção **Arquitetura 3D** em `docs/atlas/<slug>/design-brief.md`:
- Sistema de coordenadas, escala real, grafo de cena e rig de câmera (FOV, limites de órbita).
- Iluminação (HDRI, sombras, key/fill/rim), materiais PBR/shaders e pós-processamento.
- **Orçamento técnico:** meta de 60 fps, limite de draw calls, triângulos, compressão Draco/KTX2 e fallback estático/`prefers-reduced-motion`.

### 2. Modelagem e Implementação (fase 4, tarefas `[design-3d]`)

Escolha **apenas** o pipeline adequado ao caso:
- **Objeto/personagem a partir de imagem (procedural, eficiente em tokens):** `img2threejs` (escultura por estágios em código Three.js com autoverificação visual).
- **Pipeline React + 3D:** `react-three-fiber` + `web3d-integration-patterns` (sincronia DOM/Canvas, scroll, resize e `dispose()` no unmount).
- **Three.js / WebGL / Shaders puros:** `threejs-webgl` (cenas customizadas, GLSL, instancing).
- **Efeitos leves em hero/cards ou Spline:** `lightweight-3d-effects` ou `spline-interactive`.
- **Assets externos / Blender / Rigs:** `blender-web-pipeline` (exportação GLB enxuta) e `blender-motion-state-inspection` (validação de ossos, contato com solo e vetores).
- **Engines / WebXR:** `babylonjs-engine` ou `aframe-webxr`.

### 3. Revisão e Critério de Pronto (fase 5)

Em paralelo (com playtest via subagente `browser`):
- `design-director`: proporções, iluminação, materiais e aderência ao brief espacial.
- `performance-optimizer`: 60 fps, lazy-loading do chunk 3D, zero vazamento de GPU (`geometry.dispose()`, `material.dispose()`, `texture.dispose()`).
- `a11y-architect`: fallback acessível, controles por teclado e `prefers-reduced-motion`.

## Exemplos

```
- [design-3d] Reconstruir modelo procedural do produto via img2threejs e integrar em canvas R3F com lazy-load
```

```
HIGH design-3d — Texturas e geometrias não chamam dispose() no unmount em src/scenes/ProductStage.tsx:89
```
