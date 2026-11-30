import { z } from 'zod';
import { AnalysisSchema, PaperSchema, PaperAnalysis, PaperDocument, SourceReference } from './model';
import { resolveReference } from './evidence';

const reference = z.object({ segmentId: z.string().min(1).max(100), quote: z.string().min(3).max(240) }).strict();
const evidence = z.enum(['found', 'missing', 'ambiguous']);
export const ScenePlanSchema = z.object({
  schemaVersion: z.literal(1),
  paperId: z.string().min(1).max(100),
  template: z.enum(['pipeline', 'argument', 'process', 'outline']),
  nodes: z.array(z.object({
    id: z.string().min(1).max(100), title: z.string().min(1).max(90),
    description: z.string().min(1).max(500), role: z.string().max(50),
    references: z.array(reference).min(1).max(4), evidence,
  }).strict()).max(12),
  relationships: z.array(z.object({
    id: z.string().min(1).max(100), source: z.string().min(1).max(100), target: z.string().min(1).max(100),
    label: z.string().max(90), kind: z.enum(['data flow', 'dependency', 'process', 'hypothesis', 'explanation sequence']),
    references: z.array(reference).max(4), evidence: z.enum(['found', 'organizational']),
  }).strict()).max(20),
  steps: z.array(z.object({
    id: z.string().min(1).max(110), nodeId: z.string().min(1).max(100), label: z.string().min(1).max(90),
    references: z.array(reference).min(1).max(4), meaning: z.literal('reading focus'), evidence,
  }).strict()).max(12),
  notices: z.array(z.string().max(500)).max(40),
}).strict();
export type ScenePlan = z.infer<typeof ScenePlanSchema>;

/** Pure compiler: paper data supplies meaning; application code owns all geometry and motion. */
export function deriveScenePlan(paper: PaperDocument, analysis: PaperAnalysis): ScenePlan {
  const document = PaperSchema.parse(paper);
  const parsed = AnalysisSchema.parse(analysis);
  const notices: string[] = [];
  const check = (refs: SourceReference[]) => {
    if (refs.some(ref => !document.segments.some(segment => segment.id === ref.segmentId))) {
      throw new Error('Scene reference points outside this document.');
    }
    const statuses = refs.map(ref => resolveReference(document, ref).status);
    return statuses.includes('missing') ? 'missing' as const : statuses.includes('ambiguous') ? 'ambiguous' as const : 'found' as const;
  };
  const nodes = parsed.nodes.map(node => ({ ...node, evidence: check(node.references) }));
  nodes.forEach(node => {
    if (node.evidence !== 'found') notices.push(`“${node.title}” has ${node.evidence} source text. Inspect its passage before relying on the explanation.`);
  });
  const relationships: ScenePlan['relationships'] = [];
  for (const edge of parsed.edges) {
    const status = check(edge.references);
    if (edge.kind !== 'explanation sequence' && (status !== 'found' || nodes.find(n => n.id === edge.source)?.evidence !== 'found' || nodes.find(n => n.id === edge.target)?.evidence !== 'found')) {
      notices.push(`Relationship “${edge.label}” is omitted from the scene because its supporting text could not be resolved.`);
      continue;
    }
    relationships.push({ ...edge, evidence: edge.kind === 'explanation sequence' ? 'organizational' : 'found' });
  }
  return ScenePlanSchema.parse({
    schemaVersion: 1, paperId: document.id, template: parsed.template, nodes, relationships,
    steps: nodes.map(node => ({ id: `step-${node.id}`, nodeId: node.id, label: node.title, references: node.references, meaning: 'reading focus', evidence: node.evidence })),
    notices,
  });
}

/** Stable editor-owned layouts; subject labels never invent a physical structure. */
export function scenePositions(plan: ScenePlan, narrow: boolean): { x: number; y: number }[] {
  if (narrow) return plan.nodes.map((_, i) => ({ x: 0, y: -i * 1.65 }));
  if (plan.template === 'process') return plan.nodes.map((_, i) => ({ x: i % 2 === 0 ? -1.6 : 1.6, y: -Math.floor(i / 2) * 2.15 }));
  if (plan.template === 'argument') return plan.nodes.map((_, i) => ({ x: (i % 2 ? 1.55 : -1.55), y: -Math.floor(i / 2) * 2.15 }));
  return plan.nodes.map((_, i) => ({ x: (Math.floor(i / 2) % 2 === 0 ? i % 2 : 1 - i % 2) * 3.2 - 1.6, y: -Math.floor(i / 2) * 2.15 }));
}
