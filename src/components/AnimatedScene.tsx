'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { DiagramNode, PaperAnalysis, PaperDocument } from '@/lib/model';
import { deriveScenePlan, scenePositions } from '@/lib/scene-plan';

export type AnimatedSceneProps = {
  analysis: PaperAnalysis;
  paper: PaperDocument;
  selected: string | null;
  stepIndex: number;
  playing: boolean;
  reducedMotion: boolean;
  edits: Record<string, DiagramNode>;
  onSelect: (id: string) => void;
  onStep: (index: number) => void;
  onPlayingChange: (value: boolean) => void;
};

type Projected = { x: number; y: number; visible: boolean; width: number };
const STEP_MS = 3400;

/** A schematic reading scene. No paper-provided code, expressions or geometry execute here. */
export default function AnimatedScene(props: AnimatedSceneProps) {
  const { analysis, paper, edits, selected, stepIndex, reducedMotion } = props;
  const propsRef = useRef(props);
  propsRef.current = props;
  const prepared = useMemo(() => {
    try { return { plan: deriveScenePlan(paper, analysis), error: null }; }
    catch { return { plan: null, error: 'The visual plan could not be validated. Use the source and concept list to review this analysis.' }; }
  }, [paper, analysis]);
  const plan = prepared.plan;
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const invalidate = useRef<() => void>(() => {});
  const [fallback, setFallback] = useState<string | null>(null);
  const [projected, setProjected] = useState<Projected[]>([]);
  const [edgeLabels, setEdgeLabels] = useState<Projected[]>([]);
  const [narrow, setNarrow] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const media = matchMedia('(max-width: 767px)');
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!plan || !plan.nodes.length || !container.current || !canvas.current) return;
    const host = container.current;
    const surface = canvas.current;
    let renderer: THREE.WebGLRenderer;
    let disposed = false;
    let frame = 0;
    let onscreen = true;
    let last = 0;
    let elapsed = 0;
    let previousStep = propsRef.current.stepIndex;
    let previousPlaying = false;
    let lastProjection = '';
    let release = () => {};
    setReady(false);
    setFallback(null);
    try {
      renderer = new THREE.WebGLRenderer({ canvas: surface, antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setClearColor(0xf4f0e7, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    } catch {
      setFallback('WebGL is unavailable. The same concepts and source selection remain available below.');
      propsRef.current.onPlayingChange(false);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-3.7, 3.7, 3, -3, 0.1, 100);
    camera.position.set(0, 0, 10);
    const positions = scenePositions(plan, narrow);
    const cardHeight = narrow ? 1.12 : 1.8;
    const halfHeight = cardHeight / 2;
    const rowSpacing = narrow ? 1.65 : 2.15;
    const geometry = new THREE.BoxGeometry(2.6, cardHeight, 0.06);
    const borderGeometry = new THREE.EdgesGeometry(geometry);
    const materials: THREE.Material[] = [];
    const geometries: THREE.BufferGeometry[] = [geometry, borderGeometry];
    const cards: THREE.Mesh[] = [];
    const borders: THREE.LineSegments[] = [];
    plan.nodes.forEach((node, index) => {
      const material = new THREE.MeshBasicMaterial({ color: 0xfffdf9 });
      const borderMaterial = new THREE.LineBasicMaterial({ color: 0xc6bba9 });
      materials.push(material, borderMaterial);
      const card = new THREE.Mesh(geometry, material);
      card.position.set(positions[index].x, positions[index].y, 0);
      card.userData.nodeId = node.id;
      const border = new THREE.LineSegments(borderGeometry, borderMaterial);
      border.position.copy(card.position);
      scene.add(card, border);
      cards.push(card);
      borders.push(border);
    });

    const relationshipLines: THREE.Line[] = [];
    plan.relationships.forEach(edge => {
      const a = positions[plan.nodes.findIndex(node => node.id === edge.source)];
      const b = positions[plan.nodes.findIndex(node => node.id === edge.target)];
      const horizontal = Math.abs(a.y - b.y) < 0.01;
      const sign = a.x < b.x ? 1 : -1;
      const reciprocalReturn = horizontal && a.x > b.x && plan.relationships.some(other => other.source === edge.target && other.target === edge.source);
      const points = reciprocalReturn
        ? [new THREE.Vector3(a.x, a.y + halfHeight, -0.08), new THREE.Vector3(a.x, a.y + halfHeight + 0.35, -0.08), new THREE.Vector3(b.x, b.y + halfHeight + 0.35, -0.08), new THREE.Vector3(b.x, b.y + halfHeight, -0.08)]
        : horizontal
        ? [new THREE.Vector3(a.x + sign * 1.3, a.y, -0.08), new THREE.Vector3(b.x - sign * 1.3, b.y, -0.08)]
        : [new THREE.Vector3(a.x, a.y - halfHeight, -0.08), new THREE.Vector3(a.x, (a.y + b.y) / 2, -0.08), new THREE.Vector3(b.x, (a.y + b.y) / 2, -0.08), new THREE.Vector3(b.x, b.y + halfHeight, -0.08)];
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = edge.kind === 'explanation sequence'
        ? new THREE.LineDashedMaterial({ color: 0xaaa08f, dashSize: 0.07, gapSize: 0.05 })
        : new THREE.LineBasicMaterial({ color: 0x8e938c });
      materials.push(material); geometries.push(lineGeometry);
      const line = new THREE.Line(lineGeometry, material); line.computeLineDistances();
      scene.add(line); relationshipLines.push(line);
    });

    // This marker indicates the reader's focus, not a material flowing through the study.
    const markerGeometry = new THREE.RingGeometry(0.045, 0.075, 24);
    const markerMaterial = new THREE.MeshBasicMaterial({ color: 0x315c7a, side: THREE.DoubleSide });
    materials.push(markerMaterial); geometries.push(markerGeometry);
    const marker = new THREE.Mesh(markerGeometry, markerMaterial);
    marker.position.z = 0.15;
    scene.add(marker);
    const firstPosition = positions[Math.min(Math.max(0, propsRef.current.stepIndex), positions.length - 1)];
    marker.position.set(firstPosition.x - 1.13, firstPosition.y + 0.36, 0.15);
    let centerY = narrow ? firstPosition.y : -Math.min(positions.length > 2 ? rowSpacing : 0, Math.floor(propsRef.current.stepIndex / 2) * rowSpacing);
    let width = 0;
    let height = 0;

    const project = (point: THREE.Vector3, cardWidth = 0): Projected => {
      const p = point.clone().project(camera);
      return { x: (p.x + 1) * width / 2, y: (1 - p.y) * height / 2, visible: p.x > -1.2 && p.x < 1.2 && p.y > -0.9 && p.y < 0.9, width: cardWidth * width / (camera.right - camera.left) };
    };

    const draw = (now: number) => {
      if (disposed) return;
      const current = propsRef.current;
      const activeStep = Math.min(Math.max(0, current.stepIndex), plan.steps.length - 1);
      const step = plan.steps[activeStep];
      const dt = last ? Math.min(100, now - last) : 0;
      last = now;
      if (activeStep !== previousStep || current.playing !== previousPlaying) elapsed = 0;
      previousStep = activeStep; previousPlaying = current.playing;
      const active = current.playing && !current.reducedMotion && onscreen && !document.hidden;
      if (active) elapsed += dt;
      const activePosition = positions[activeStep];
      const targetY = narrow ? activePosition.y : -Math.max(0, Math.floor(activeStep / 2) - 1) * rowSpacing - Math.min(rowSpacing, Math.floor((positions.length - 1) / 2) * rowSpacing);
      const smooth = active ? Math.min(1, dt / 180) : 1;
      centerY += (targetY - centerY) * smooth;
      // Reserve vertical room for three rows and the return relationship above them.
      const worldWidth = narrow ? 3.15 : Math.max(6.65, 7.8 * width / Math.max(1, height));
      const worldHeight = worldWidth * height / Math.max(1, width);
      camera.left = -worldWidth / 2; camera.right = worldWidth / 2;
      camera.top = centerY + worldHeight / 2; camera.bottom = centerY - worldHeight / 2;
      camera.updateProjectionMatrix();
      marker.position.x += (activePosition.x - 1.13 - marker.position.x) * smooth;
      marker.position.y += (activePosition.y + 0.36 - marker.position.y) * smooth;
      marker.visible = step.evidence === 'found';
      cards.forEach((card, index) => {
        const isSelected = plan.nodes[index].id === current.selected;
        const isStep = index === activeStep;
        (card.material as THREE.MeshBasicMaterial).color.setHex(isSelected ? 0xf1f4f3 : isStep ? 0xfaf7ed : 0xfffdf9);
        (borders[index].material as THREE.LineBasicMaterial).color.setHex(isSelected || isStep ? 0x315c7a : 0xc6bba9);
      });
      renderer.render(scene, camera);
      const nextProjection = positions.map(position => project(new THREE.Vector3(position.x, position.y, 0.1), 2.6));
      const nextEdges = plan.relationships.map(edge => {
        const a = positions[plan.nodes.findIndex(node => node.id === edge.source)];
        const b = positions[plan.nodes.findIndex(node => node.id === edge.target)];
        const reciprocalReturn = Math.abs(a.y - b.y) < 0.01 && a.x > b.x && plan.relationships.some(other => other.source === edge.target && other.target === edge.source);
        return project(new THREE.Vector3((a.x + b.x) / 2, (a.y + b.y) / 2 + (reciprocalReturn ? halfHeight + 0.35 : 0), 0.1));
      });
      const key = nextProjection.map(p => `${Math.round(p.x)},${Math.round(p.y)},${p.visible},${Math.round(p.width)}`).join('|');
      if (key !== lastProjection) { lastProjection = key; setProjected(nextProjection); setEdgeLabels(nextEdges); }
      if (active && elapsed >= STEP_MS) {
        elapsed = 0;
        if (activeStep >= plan.steps.length - 1) current.onPlayingChange(false);
        else current.onStep(activeStep + 1);
      }
      if (active) frame = requestAnimationFrame(draw);
    };

    const resume = () => {
      cancelAnimationFrame(frame); last = 0;
      if (disposed) return;
      if (document.hidden || !onscreen) { elapsed = 0; propsRef.current.onPlayingChange(false); return; }
      if (width > 0 && height > 0) draw(performance.now());
    };
    const resize = () => {
      width = host.clientWidth; height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(Math.min(width, 1440), Math.min(height, 1000), false);
      resume();
    };
    const observer = new ResizeObserver(resize); observer.observe(host);
    const intersection = new IntersectionObserver(entries => { onscreen = entries[0].isIntersecting; resume(); }); intersection.observe(host);
    const onLost = (event: Event) => {
      event.preventDefault(); release();
      propsRef.current.onPlayingChange(false);
      setFallback('The graphics context was lost. Continue with the same source-linked concepts below.');
    };
    const onPick = (event: PointerEvent) => {
      const rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1), camera);
      const picked = raycaster.intersectObjects(cards, false)[0];
      if (picked) propsRef.current.onSelect(picked.object.userData.nodeId);
    };
    surface.addEventListener('pointerup', onPick);
    surface.addEventListener('webglcontextlost', onLost);
    document.addEventListener('visibilitychange', resume);
    invalidate.current = resume;
    resize(); setReady(true);
    release = () => {
      if (disposed) return;
      disposed = true; cancelAnimationFrame(frame);
      observer.disconnect(); intersection.disconnect();
      surface.removeEventListener('pointerup', onPick); surface.removeEventListener('webglcontextlost', onLost);
      document.removeEventListener('visibilitychange', resume);
      geometries.forEach(item => item.dispose()); materials.forEach(item => item.dispose());
      scene.clear(); renderer.dispose();
      invalidate.current = () => {};
    };
    return release;
  }, [plan, narrow]);

  useEffect(() => { invalidate.current(); }, [selected, stepIndex, props.playing, reducedMotion]);

  useEffect(() => {
    if (reducedMotion && props.playing) props.onPlayingChange(false);
  }, [reducedMotion, props.playing, props.onPlayingChange]);

  const fail = prepared.error || fallback;
  if (!plan) return <div className="scene-fallback" data-testid="scene-fallback"><p role="status">{fail}</p><p>Switch to List view for the available descriptions and evidence.</p></div>;
  return <div className="animated-result" data-testid="animated-result" data-template={plan.template} data-step={stepIndex}>
    <p className="scene-caption">Schematic {plan.template} explanation · the moving marker follows reading focus, not a scientific simulation.</p>
    {fail ? <div className="scene-fallback" data-testid="scene-fallback">
      <p role="status">{fail}</p>
      {plan.nodes.map((node, index) => <button key={node.id} type="button" className="scene-fallback-node" aria-pressed={selected === node.id} onClick={() => { props.onPlayingChange(false); props.onStep(index); props.onSelect(node.id); }}>
        <span>{String(index + 1).padStart(2, '0')} / {node.role}</span><strong>{(edits[node.id] ?? node).title}</strong><span>{(edits[node.id] ?? node).description}</span><small>{edits[node.id] ? 'User edited · ' : ''}{node.evidence === 'found' ? 'Source quote found' : `Source ${node.evidence}`}</small>
      </button>)}
    </div> : <div ref={container} className="scene-stage" style={{ height: narrow ? 440 : 540, position: 'relative', overflow: 'hidden', touchAction: 'pan-y' }}>
      <canvas ref={canvas} data-testid="analysis-three-canvas" aria-label="Schematic animated paper explanation. Use the concept buttons or List view for keyboard access." style={{ display: 'block', width: '100%', height: '100%', touchAction: 'pan-y' }}/>
      {!ready && <p className="scene-loading" role="status">Preparing the source-linked visual…</p>}
      <div className="scene-label-layer" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {plan.nodes.map((node, index) => {
          const position = projected[index];
          const content = edits[node.id] ?? node;
          return <button key={node.id} type="button" className={`scene-node ${selected === node.id ? 'scene-node-selected' : ''} ${stepIndex === index ? 'scene-node-current' : ''}`} data-node-id={node.id} aria-label={`${index + 1}. ${content.title}${edits[node.id] ? ', user edited' : ''}`} aria-pressed={selected === node.id} onClick={() => { props.onPlayingChange(false); props.onStep(index); props.onSelect(node.id); }} style={{ position: 'absolute', left: position?.x ?? 0, top: position?.y ?? 0, width: Math.max(120, (position?.width ?? 0) - 4), minHeight: narrow ? 108 : 87, transform: 'translate(-50%, -50%)', visibility: position?.visible ? 'visible' : 'hidden', pointerEvents: 'auto', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 0 }}>
            <span className="scene-node-role">{String(index + 1).padStart(2, '0')} / {node.role}</span>
            <strong title={content.title} style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{content.title}</strong>
            <span className="scene-node-status">{edits[node.id] ? 'User edited' : node.evidence === 'found' ? 'Inspect supporting passage' : `Source ${node.evidence}`} <span aria-hidden="true">↗</span></span>
          </button>;
        })}
        {!narrow && plan.relationships.map((edge, index) => {
          const position = edgeLabels[index];
          const a = projected[plan.nodes.findIndex(node => node.id === edge.source)];
          const b = projected[plan.nodes.findIndex(node => node.id === edge.target)];
          const betweenCards = a && b && position && Math.abs(a.y - b.y) < 1 && Math.abs(position.y - a.y) < 1;
          const labelWidth = betweenCards ? Math.max(20, Math.abs(a.x - b.x) - a.width - 4) : 130;
          return <span key={edge.id} className="scene-edge-label" title={`${edge.label} · ${edge.kind}`} style={{ position: 'absolute', left: position?.x ?? 0, top: position?.y ?? 0, maxWidth: labelWidth, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: betweenCards ? 'nowrap' : 'normal', transform: 'translate(-50%, -50%)', visibility: position?.visible ? 'visible' : 'hidden', pointerEvents: 'none' }}>{edge.kind === 'explanation sequence' ? 'Reading order' : edge.label}</span>;
        })}
      </div>
      {narrow && <p className="scene-mobile-hint">One concept at a time · use Previous / Next or choose a step</p>}
    </div>}
    {plan.notices.length > 0 && <details className="scene-evidence-notices"><summary>Visual evidence limitations ({plan.notices.length})</summary>{plan.notices.map((notice, index) => <p key={index}>{notice}</p>)}</details>}
    <p className="scene-reading-note">{reducedMotion ? 'Reduced motion: playback is paused. Step controls and concept selection still work.' : 'Playback highlights concepts in educational reading order. Relationships retain their stated meaning; movement does not establish causation.'}</p>
  </div>;
}
