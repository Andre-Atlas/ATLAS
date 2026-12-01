'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { ATLAS_ROOT, loadSources, listModules, listProfiles, loadModule, loadProfile, resolveInstall } = require('../scripts/lib/catalog');

// Local checkouts of the pinned sources. CI sets these; locally they are optional.
const ROOTS = {
  atlas: ATLAS_ROOT,
  ecc: process.env.ATLAS_ECC_PATH,
  superpowers: process.env.ATLAS_SUPERPOWERS_PATH,
  skills: process.env.ATLAS_SKILLS_PATH,
  'taste-skill': process.env.ATLAS_TASTE_SKILL_PATH,
  hairline: process.env.ATLAS_HAIRLINE_PATH,
  hyperframes: process.env.ATLAS_HYPERFRAMES_PATH,
  img2threejs: process.env.ATLAS_IMG2THREEJS_PATH,
  'anthropic-skills': process.env.ATLAS_ANTHROPIC_SKILLS_PATH,
  'vercel-agent-skills': process.env.ATLAS_VERCEL_AGENT_SKILLS_PATH,
  'jakubkrehel-skills': process.env.ATLAS_JAKUBKREHEL_SKILLS_PATH,
  'claude-design-skills': process.env.ATLAS_CLAUDE_DESIGN_SKILLS_PATH,
};

function frontmatterField(file, field) {
  const m = fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const block = m[1];
  const single = block.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
  if (!single) return null;
  const val = single[1].trim();
  if (val === '>-' || val === '|') {
    const idx = block.indexOf(single[0]) + single[0].length;
    const rest = block.slice(idx).split(/\r?\n/);
    const lines = [];
    for (const l of rest.slice(1)) {
      if (!/^\s+/.test(l)) break;
      lines.push(l.trim());
    }
    return lines.join(' ');
  }
  return val.replace(/^["']|["']$/g, '');
}

function listSkillNamesInRoot(root, skillsDir) {
  const base = path.join(root, skillsDir || 'skills');
  const found = new Set();
  if (!fs.existsSync(base)) return found;
  const rootSkill = path.join(base, 'SKILL.md');
  if (fs.existsSync(rootSkill)) {
    const n = frontmatterField(rootSkill, 'name');
    if (n) found.add(n);
  }
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillFile = path.join(base, entry.name, 'SKILL.md');
    if (fs.existsSync(skillFile)) {
      found.add(entry.name);
      const fmName = frontmatterField(skillFile, 'name');
      if (fmName) found.add(fmName);
    }
  }
  return found;
}

test('every profile references existing modules and includes core', () => {
  const modules = new Set(listModules());
  for (const name of listProfiles()) {
    const profile = loadProfile(name);
    assert.ok(profile.description, `${name} sem description`);
    assert.ok(profile.modules.includes('core'), `${name} não inclui core`);
    for (const m of profile.modules) assert.ok(modules.has(m), `${name} usa módulo inexistente ${m}`);
  }
});

test('every module only uses declared sources', () => {
  const sources = loadSources();
  for (const name of listModules()) {
    const mod = loadModule(name);
    assert.ok(mod.description, `${name} sem description`);
    for (const src of [...Object.keys(mod.skills || {}), ...Object.keys(mod.agents || {})]) {
      assert.ok(sources[src], `${name} usa fonte não declarada ${src}`);
    }
  }
});

test('external sources are pinned to a full commit sha', () => {
  for (const [name, s] of Object.entries(loadSources())) {
    if (s.self) continue;
    assert.match(s.ref, /^[0-9a-f]{40}$/, `${name} não está fixado num commit`);
  }
});

test('atlas skills and agents follow conventions and token-economy bounds', () => {
  for (const dir of fs.readdirSync(path.join(ATLAS_ROOT, 'skills'))) {
    const file = path.join(ATLAS_ROOT, 'skills', dir, 'SKILL.md');
    const text = fs.readFileSync(file, 'utf8');
    assert.strictEqual(frontmatterField(file, 'name'), dir);
    const desc = frontmatterField(file, 'description') || '';
    assert.ok(desc.length > 0 && desc.length <= 320, `${dir} description fora do limite (<=320 chars): ${desc.length}`);
    const lines = text.split(/\r?\n/).length;
    assert.ok(lines <= 140, `${dir}/SKILL.md muito longo (${lines} linhas > 140); mova detalhes para references/`);
    for (const section of ['## Quando usar', '## Como funciona', '## Exemplos']) {
      assert.ok(text.includes(section), `${dir}/SKILL.md sem seção ${section}`);
    }
  }
  for (const f of fs.readdirSync(path.join(ATLAS_ROOT, 'agents'))) {
    const file = path.join(ATLAS_ROOT, 'agents', f);
    const text = fs.readFileSync(file, 'utf8');
    assert.strictEqual(frontmatterField(file, 'name'), f.replace(/\.md$/, ''));
    for (const key of ['description:', 'tools:', 'model:']) assert.ok(text.includes(key), `${f} sem ${key}`);
  }
});

test('every referenced skill and agent exists in its source', (t) => {
  const sources = loadSources();
  const cache = {};
  for (const name of listModules()) {
    const mod = loadModule(name);
    for (const [src, list] of Object.entries(mod.skills || {})) {
      if (!ROOTS[src]) {
        t.diagnostic(`pulando skills de ${src}: defina variável de ambiente correspondente`);
        continue;
      }
      if (!cache[src]) cache[src] = listSkillNamesInRoot(ROOTS[src], sources[src].skillsDir);
      for (const s of list) {
        assert.ok(cache[src].has(s), `${name}: skill ${src}/${s} não existe`);
      }
    }
    for (const [src, list] of Object.entries(mod.agents || {})) {
      if (!ROOTS[src]) continue;
      for (const a of list) {
        assert.ok(fs.existsSync(path.join(ROOTS[src], sources[src].agentsDir || 'agents', `${a}.md`)), `${name}: agente ${src}/${a} não existe`);
      }
    }
  }
});

test('resolveInstall merges modules without duplicates and supports 3D/motion/creative', () => {
  const r = resolveInstall('minimal', ['lane-audit', 'lane-design']);
  assert.deepStrictEqual(r.modules, ['core', 'lane-audit', 'lane-design']);
  assert.deepStrictEqual(r.lanes, ['auditoria', 'design']);
  const ecc = r.skills.ecc;
  assert.strictEqual(new Set(ecc).size, ecc.length);
  assert.ok(ecc.includes('click-path-audit'));
  assert.ok(ecc.includes('strategic-compact'));
  assert.ok(ecc.includes('context-budget'));
  assert.ok(r.agents.atlas.includes('maestro'));
  assert.deepStrictEqual(r.skills.skills, ['find-skills']);
  assert.ok(r.skills['taste-skill'].includes('design-taste-frontend'));
  assert.ok(r.skills.hairline.includes('hairline-create'));

  const creative = resolveInstall('creative');
  assert.deepStrictEqual(creative.lanes, ['design', 'design-3d', 'motion', 'arquitetura', 'auditoria']);
  assert.ok(creative.skills.img2threejs.includes('img2threejs'));
  assert.ok(creative.skills.hyperframes.includes('hyperframes'));
});

test('unknown profile or module fails with the available names', () => {
  assert.throws(() => resolveInstall('nao-existe'), /Perfil desconhecido.*minimal/);
  assert.throws(() => resolveInstall('minimal', ['nao-existe']), /Módulo desconhecido.*core/);
});
