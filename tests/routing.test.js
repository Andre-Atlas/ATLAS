'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { ATLAS_ROOT } = require('../scripts/lib/catalog');
const { EFFORTS, loadRouting, validateRouting, route, escalate } = require('../scripts/lib/routing');

const routing = loadRouting();

test('the shipped routing table is valid', () => {
  assert.doesNotThrow(() => validateRouting(routing));
});

test('effort never goes above high, for any level and role', () => {
  assert.deepStrictEqual(EFFORTS, ['low', 'medium', 'high']);
  for (const level of Object.keys(routing.levels)) {
    for (const role of Object.keys(routing.roles)) {
      const r = route(level, role);
      assert.ok(EFFORTS.includes(r.effort), `${level}/${role} gerou ${r.effort}`);
    }
  }
});

test('routes from haiku to opus by complexity', () => {
  assert.deepStrictEqual(route('C1'), { level: 'C1', model: 'haiku', effort: 'low' });
  assert.deepStrictEqual(route('C3'), { level: 'C3', model: 'sonnet', effort: 'medium' });
  assert.deepStrictEqual(route('C5'), { level: 'C5', model: 'opus', effort: 'high' });
});

test('role floors and ceilings clamp the task level', () => {
  assert.deepStrictEqual(route('C1', 'reviewer'), { level: 'C2', model: 'sonnet', effort: 'low' });
  assert.deepStrictEqual(route('C1', 'security-reviewer'), { level: 'C4', model: 'opus', effort: 'medium' });
  assert.deepStrictEqual(route('C5', 'explorer'), { level: 'C2', model: 'sonnet', effort: 'low' });
  assert.deepStrictEqual(route('C1', 'classifier'), route('C5', 'classifier'));
  assert.throws(() => route('C9'), /Nível desconhecido/);
  assert.throws(() => route('C2', 'chef'), /Papel desconhecido/);
});

test('escalation climbs one level and stops at the top', () => {
  assert.strictEqual(escalate('C2'), 'C3');
  assert.strictEqual(escalate('C5'), 'C5');
});

test('validation rejects effort above high and cheaper higher levels', () => {
  const clone = () => JSON.parse(JSON.stringify(routing));
  const xhigh = clone();
  xhigh.levels.C5.effort = 'xhigh';
  assert.throws(() => validateRouting(xhigh), /esforço xhigh/);
  const max = clone();
  max.maxEffort = 'max';
  assert.throws(() => validateRouting(max), /maxEffort/);
  const inverted = clone();
  inverted.levels.C4.model = 'haiku';
  assert.throws(() => validateRouting(inverted), /mais barato/);
  const badRole = clone();
  badRole.roles.explorer.ceiling = 'C7';
  assert.throws(() => validateRouting(badRole), /nível inexistente/);
});

test('the table in SKILL.md matches routing.json', () => {
  const text = fs.readFileSync(path.join(ATLAS_ROOT, 'skills', 'atlas-dispatch', 'SKILL.md'), 'utf8');
  const rows = [...text.matchAll(/^\| `(C\d)` \| [^|]+ \| `(\w+)` \| `(\w+)` \|/gm)];
  assert.strictEqual(rows.length, Object.keys(routing.levels).length, 'tabela de níveis incompleta no SKILL.md');
  for (const [, level, model, effort] of rows) {
    assert.deepStrictEqual({ model, effort }, { model: routing.levels[level].model, effort: routing.levels[level].effort }, level);
  }
});
