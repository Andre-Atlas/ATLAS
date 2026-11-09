'use strict';

const fs = require('fs');
const path = require('path');
const { ATLAS_ROOT } = require('./catalog');

/**
 * Model and effort routing by task complexity (skill `atlas-dispatch`).
 * The table lives in skills/atlas-dispatch/routing.json so it is installed
 * together with the skill; this module only loads, validates and applies it.
 */

const MODELS = ['haiku', 'sonnet', 'opus'];
// Effort is capped at `high` on purpose: `xhigh` and `max` are never routed.
const EFFORTS = ['low', 'medium', 'high'];

function loadRouting(root = ATLAS_ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'skills', 'atlas-dispatch', 'routing.json'), 'utf8'));
}

function levelNames(r) {
  return Object.keys(r.levels);
}

/** Throw on the first rule the table breaks; return the table when it is valid. */
function validateRouting(r) {
  if (r.maxEffort !== 'high') throw new Error(`maxEffort deve ser high, não ${r.maxEffort}`);
  const names = levelNames(r);
  const expected = names.map((_, i) => `C${i + 1}`);
  if (!names.length || names.join() !== expected.join()) throw new Error(`níveis devem ser ${expected.join(', ')} em ordem`);
  let prev = null;
  for (const name of names) {
    const { model, effort } = r.levels[name];
    if (!MODELS.includes(model)) throw new Error(`${name}: modelo desconhecido ${model}`);
    if (!EFFORTS.includes(effort)) throw new Error(`${name}: esforço ${effort} fora de ${EFFORTS.join(', ')}`);
    if (prev) {
      const m = MODELS.indexOf(model) - MODELS.indexOf(prev.model);
      const e = EFFORTS.indexOf(effort) - EFFORTS.indexOf(prev.effort);
      if (m < 0 || (m === 0 && e < 0)) throw new Error(`${name} é mais barato que o nível anterior`);
    }
    prev = r.levels[name];
  }
  const top = r.levels[names[names.length - 1]];
  if (top.model !== 'opus' || top.effort !== 'high') throw new Error('o nível mais alto deve ser opus/high');
  for (const [role, { floor, ceiling }] of Object.entries(r.roles || {})) {
    for (const lv of [floor, ceiling].filter(Boolean)) {
      if (!r.levels[lv]) throw new Error(`papel ${role} usa nível inexistente ${lv}`);
    }
    if (floor && ceiling && names.indexOf(floor) > names.indexOf(ceiling)) throw new Error(`papel ${role}: piso acima do teto`);
  }
  return r;
}

/** Model and effort for a task level and the role of the dispatched subagent. */
function route(level, role = 'implementer', r = loadRouting()) {
  const names = levelNames(r);
  let i = names.indexOf(level);
  if (i === -1) throw new Error(`Nível desconhecido: ${level}. Use ${names.join(', ')}`);
  const rule = r.roles[role];
  if (!rule) throw new Error(`Papel desconhecido: ${role}. Use ${Object.keys(r.roles).join(', ')}`);
  if (rule.floor) i = Math.max(i, names.indexOf(rule.floor));
  if (rule.ceiling) i = Math.min(i, names.indexOf(rule.ceiling));
  const { model, effort } = r.levels[names[i]];
  return { level: names[i], model, effort };
}

/** Next level after repeated failures, never above the top level. */
function escalate(level, r = loadRouting()) {
  const names = levelNames(r);
  const i = names.indexOf(level);
  if (i === -1) throw new Error(`Nível desconhecido: ${level}`);
  return names[Math.min(i + (r.escalation?.step || 1), names.length - 1)];
}

module.exports = { MODELS, EFFORTS, loadRouting, validateRouting, route, escalate };
