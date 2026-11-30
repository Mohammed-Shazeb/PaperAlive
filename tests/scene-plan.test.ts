import test from 'node:test';
import assert from 'node:assert/strict';
import { samples } from '../src/lib/samples';
import { deriveScenePlan, ScenePlanSchema, scenePositions } from '../src/lib/scene-plan';

test('prepared scenes preserve content-specific concepts, evidence and stable step identity', () => {
  const titles = [];
  for (const sample of samples) {
    const plan = deriveScenePlan(sample.paper, sample.analysis.data);
    assert.equal(plan.schemaVersion, 1);
    assert.equal(plan.paperId, sample.paper.id);
    assert.deepEqual(plan.steps.map(s => s.nodeId), sample.analysis.data.nodes.map(n => n.id));
    assert.ok(plan.steps.every(s => s.meaning === 'reading focus' && s.evidence === 'found'));
    assert.ok(plan.nodes.every(n => n.evidence === 'found'));
    assert.deepEqual(plan, deriveScenePlan(sample.paper, sample.analysis.data));
    titles.push(plan.nodes.map(n => n.title).join('|'));
  }
  assert.equal(new Set(titles).size, 3);
});

test('unknown templates, duplicate IDs, invalid endpoints and cross-document citations are rejected', () => {
  for (const mutate of [
    (a: any) => { a.template = 'arbitrary-code'; },
    (a: any) => { a.nodes[1].id = a.nodes[0].id; },
    (a: any) => { a.edges[0].target = 'unknown-node'; },
    (a: any) => { a.nodes[0].references[0].segmentId = samples[1].paper.segments[0].id; },
  ]) {
    const analysis = structuredClone(samples[0].analysis.data);
    mutate(analysis);
    assert.throws(() => deriveScenePlan(samples[0].paper, analysis));
  }
  const plan = deriveScenePlan(samples[0].paper, samples[0].analysis.data);
  assert.equal(ScenePlanSchema.safeParse({ ...plan, javascript: 'alert(1)' }).success, false);
});

test('unresolved substantive relationships are omitted, with visible notices instead of fabricated motion', () => {
  const paper = structuredClone(samples[2].paper);
  const analysis = structuredClone(samples[2].analysis.data);
  analysis.edges[0].references[0].quote = 'missing quoted evidence';
  const plan = deriveScenePlan(paper, analysis);
  assert.ok(!plan.relationships.some(edge => edge.id === analysis.edges[0].id));
  assert.match(plan.notices.join(' '), /omitted/);
  analysis.nodes[0].references[0].quote = 'missing quoted evidence';
  assert.equal(deriveScenePlan(paper, analysis).nodes[0].evidence, 'missing');
});

test('ambiguous node evidence stays ambiguous and mobile positions are deterministic', () => {
  const paper = structuredClone(samples[0].paper);
  const quote = samples[0].analysis.data.nodes[0].references[0].quote;
  paper.segments[0].text += ` ${quote}`;
  const plan = deriveScenePlan(paper, samples[0].analysis.data);
  assert.equal(plan.nodes[0].evidence, 'ambiguous');
  assert.ok(plan.notices.length);
  const positions = scenePositions(plan, true);
  assert.ok(positions.every(position => position.x === 0));
  assert.equal(new Set(positions.map(position => position.y)).size, positions.length);
});
