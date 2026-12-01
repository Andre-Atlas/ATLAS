'use strict';

/**
 * Where each harness reads agents and project instructions, and how an agent
 * written for Claude Code is adapted to it. Skills need no adaptation: the
 * `skills` CLI already knows each harness's skills folder.
 */

// Tool maps per runtime. Unknown tool names can hang Antigravity/Gemini subagents, so unmapped tools are dropped.
const ANTIGRAVITY_TOOLS = Object.freeze({
  Read: 'view_file',
  ReadFile: 'view_file',
  NotebookRead: 'view_file',
  Write: 'write_to_file',
  Edit: 'replace_file_content',
  MultiEdit: 'replace_file_content',
  Grep: 'grep_search',
  Glob: 'find_by_name',
  Bash: 'run_command',
  WebSearch: 'search_web',
  WebFetch: 'read_url_content',
});

// Antigravity CLI (`agy`) uses read_file/write_file/edit_file and exposes invoke_subagent.
const ANTIGRAVITY_CLI_TOOLS = Object.freeze({
  Read: 'read_file',
  ReadFile: 'read_file',
  NotebookRead: 'read_file',
  Write: 'write_file',
  Edit: 'edit_file',
  MultiEdit: 'edit_file',
  Grep: 'grep_search',
  Glob: 'find_by_name',
  Bash: 'run_command',
  WebSearch: 'search_web',
  WebFetch: 'read_url_content',
  Task: 'invoke_subagent',
});

// Gemini CLI (`gemini`) built-in tool identifiers from packages/core/src/tools/definitions/base-declarations.ts.
const GEMINI_CLI_TOOLS = Object.freeze({
  Read: 'read_file',
  ReadFile: 'read_file',
  NotebookRead: 'read_file',
  Write: 'write_file',
  Edit: 'replace',
  MultiEdit: 'replace',
  Grep: 'grep_search',
  Glob: 'glob',
  Bash: 'run_shell_command',
  WebSearch: 'google_web_search',
  WebFetch: 'web_fetch',
  TodoWrite: 'write_todos',
});

const ANTIGRAVITY_MODELS = Object.freeze({ haiku: 'flash', sonnet: 'pro', opus: 'pro' });
const GEMINI_MODELS = Object.freeze({ haiku: 'inherit', sonnet: 'inherit', opus: 'inherit' });

function splitFrontmatter(source, label) {
  const match = String(source).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) throw new Error(`Agente ${label} sem frontmatter YAML`);
  return { lines: match[1].split(/\r?\n/), body: source.slice(match[0].length) };
}

/**
 * Rewrite a Claude Code agent for Antigravity or Gemini CLI. Agent frontmatter
 * in ATLAS and ECC is flat `key: value` lines, so a line-based rewrite keeps
 * the installer free of a YAML dependency.
 */
function adaptWithMap(source, label, toolMap, modelMap) {
  const { lines, body } = splitFrontmatter(source, label);
  const out = [];
  for (const line of lines) {
    const m = line.match(/^(\w+):\s*(.*)$/);
    if (!m) {
      out.push(line);
      continue;
    }
    const [, key, value] = m;
    if (key === 'color') continue;
    if (key === 'tools') {
      const names = value.replace(/^\[|\]$/g, '').split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));
      const tools = [...new Set(names.filter((n) => toolMap[n]).map((n) => toolMap[n]))];
      out.push(`tools: [${tools.join(', ')}]`);
    } else if (key === 'model') {
      out.push(`model: ${modelMap[value.trim()] || value.trim()}`);
    } else {
      out.push(line);
    }
  }
  return `---\n${out.join('\n')}\n---\n${body}`;
}

function toAntigravityAgent(source, label = '<agente>') {
  return adaptWithMap(source, label, ANTIGRAVITY_TOOLS, ANTIGRAVITY_MODELS);
}

function toAntigravityCliAgent(source, label = '<agente>') {
  return adaptWithMap(source, label, ANTIGRAVITY_CLI_TOOLS, ANTIGRAVITY_MODELS);
}

function toGeminiCliAgent(source, label = '<agente>') {
  return adaptWithMap(source, label, GEMINI_CLI_TOOLS, GEMINI_MODELS);
}

const HARNESSES = Object.freeze({
  'claude-code': {
    agentsDir: ['.claude', 'agents'],
    instructionsFile: 'CLAUDE.md',
    global: { agentsDir: ['.claude', 'agents'], instructionsFile: '.claude/CLAUDE.md' },
    adaptAgent: (source) => source,
  },
  antigravity: {
    agentsDir: ['.agents', 'agents'],
    instructionsFile: 'AGENTS.md',
    global: { agentsDir: ['.gemini', 'config', 'agents'], instructionsFile: '.gemini/AGENTS.md' },
    adaptAgent: toAntigravityAgent,
  },
  'antigravity-cli': {
    agentsDir: ['.agents', 'agents'],
    instructionsFile: 'AGENTS.md',
    global: { agentsDir: ['.gemini', 'config', 'agents'], instructionsFile: '.gemini/AGENTS.md' },
    adaptAgent: toAntigravityCliAgent,
  },
  'gemini-cli': {
    agentsDir: ['.gemini', 'agents'],
    instructionsFile: 'GEMINI.md',
    global: { agentsDir: ['.gemini', 'agents'], instructionsFile: '.gemini/GEMINI.md' },
    adaptAgent: toGeminiCliAgent,
  },
});

/** The harness with its paths for a project install, or for the home folder when `global` is set. */
function getHarness(name, { global = false } = {}) {
  const h = HARNESSES[name];
  if (!h) throw new Error(`Harness não suportado: ${name}. Suportados: ${Object.keys(HARNESSES).join(', ')}`);
  const paths = global ? h.global : { agentsDir: h.agentsDir, instructionsFile: h.instructionsFile };
  return { name, adaptAgent: h.adaptAgent, global, ...paths };
}

module.exports = {
  HARNESSES,
  getHarness,
  toAntigravityAgent,
  toAntigravityCliAgent,
  toGeminiCliAgent,
};
