'use strict';

const BEGIN = '<!-- ATLAS:BEGIN -->';
const END = '<!-- ATLAS:END -->';

function antigravityNotes(global) {
  const agentsDir = global ? '~/.gemini/config/agents/' : '.agents/agents/';
  return [
    '',
    `No Antigravity: delegue via \`invoke_subagent\` (${agentsDir}) ou orquestradores nativos`,
    '(\`/plan\`, \`/grill-me\`, \`/boost\`, \`/swarm\`, \`/run-workflow\`, \`/teamwork\`).',
    'Tradução de ferramentas e matriz de orquestração em `references/antigravity.md` (`atlas-maestro`).',
    'Economia de tokens: handoff Pointer-First (`arquivo#Lx-Ly`) e `strategic-compact`. Gates 1 e 2 obrigatórios.',
  ];
}

function geminiCliNotes(global) {
  const agentsDir = global ? '~/.gemini/agents/' : '.gemini/agents/';
  return [
    '',
    `No Gemini CLI: delegue via \`@<agente>\` (${agentsDir}) e use \`enter_plan_mode\` para o Gate 1.`,
    'Tradução de ferramentas e handoff Pointer-First em `references/antigravity.md` (`atlas-maestro`).',
    'Gates 1 e 2 obrigatórios.',
  ];
}

const HARNESS_NOTES = {
  antigravity: antigravityNotes,
  'antigravity-cli': antigravityNotes,
  'gemini-cli': geminiCliNotes,
};

function renderBlock(manifest, harness = 'claude-code', { global = false } = {}) {
  const notes = HARNESS_NOTES[harness] ? HARNESS_NOTES[harness](global) : [];
  const intro = global
    ? [
      'O ATLAS está instalado globalmente e vale em todos os projetos. Em todo pedido que vá',
      'produzir ou alterar código, design, arquitetura ou auditoria, carregue primeiro o skill',
      '`atlas-maestro`: declare a linha de classificação, rode as fases do tamanho e respeite os dois gates.',
      'Se o projeto tiver `.atlas/atlas.json`, a instalação local vale no lugar desta.',
    ]
    : [
      'Este projeto usa o ATLAS. Em todo pedido que vá produzir ou alterar código, design,',
      'arquitetura ou auditoria, carregue primeiro o skill `atlas-maestro`: declare a linha de',
      'classificação, rode as fases do tamanho e respeite os dois gates (spec + plano, e integração).',
    ];
  const lanes = manifest.lanes.length ? manifest.lanes.join(', ') : 'nenhuma (só o núcleo)';
  const stacks = manifest.stacks.length ? manifest.stacks.join(', ') : 'nenhuma';
  return [
    BEGIN,
    '## ATLAS: orquestração de agentes',
    '',
    ...intro,
    '',
    `- Perfil: \`${manifest.profile}\``,
    `- Lanes instaladas: ${lanes}`,
    `- Stacks: ${stacks}`,
    `- Manifesto: \`${global ? '~/.atlas/atlas.json' : '.atlas/atlas.json'}\` · Artefatos: \`docs/atlas/\``,
    ...notes,
    '',
    'Este bloco é gerado pelo instalador do ATLAS. Edite fora dos marcadores.',
    END,
  ].join('\n');
}

/** Insert or replace the ATLAS block, leaving the rest of the file untouched. */
function upsertBlock(existing, block) {
  const text = existing || '';
  const start = text.indexOf(BEGIN);
  const end = text.indexOf(END);
  if (start !== -1 && end > start) {
    return text.slice(0, start) + block + text.slice(end + END.length);
  }
  if (!text.trim()) return `${block}\n`;
  const sep = text.endsWith('\n') ? '\n' : '\n\n';
  return `${text}${sep}${block}\n`;
}

module.exports = { BEGIN, END, renderBlock, upsertBlock };
