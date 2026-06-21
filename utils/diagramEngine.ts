import { analyzeInput, type ProcessedInput } from './inputProcessor';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NodeShape = 'rect' | 'rounded' | 'ellipse' | 'diamond' | 'stadium' | 'system-boundary' | 'class-body';

export interface DiagramNode {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  shape: NodeShape;
  color?: string;
  textColor?: string;
  fontSize?: number;
  subLabels?: string[];
}

export interface EdgeStyle {
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  arrowHead?: 'open' | 'filled' | 'none';
  style?: EdgeStyle;
}

export interface DiagramData {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  canvasWidth: number;
  canvasHeight: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cap(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Derive 2–3 attributes for a class/entity from its name */
function deriveAttributes(name: string): string[] {
  const base = name.split(' ')[0].toLowerCase();
  return [`- id: int`, `- ${base}Name: string`, `- createdAt: Date`];
}

/** Derive a method name from an entity name */
function deriveMethod(name: string): string {
  const base = name.split(' ')[0];
  return `+ get${cap(base)}(): ${cap(base)}`;
}

/** Ensure a label is never empty */
function safeLabel(label: string, fallback: string): string {
  const trimmed = (label ?? '').trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

/** Clamp a value within [min, max] */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// ─── Main entry ───────────────────────────────────────────────────────────────

export function generateDiagram(rawInput: string, diagramType: string): DiagramData {
  console.log('[diagramEngine] generateDiagram called — type:', diagramType, 'inputLength:', rawInput.length);
  const processed = analyzeInput(rawInput);
  console.log('[diagramEngine] Using ProcessedInput — inputType:', processed.inputType, 'elements:', processed.elements);

  switch (diagramType) {
    case 'Mind Map':
    case 'Concept Map':
    case 'Test Case Diagram':
      return generateMindMap(processed);
    case 'ER Diagram':
      return generateER(processed);
    case 'Use Case Diagram':
      return generateUseCase(processed);
    case 'Flowchart':
    case 'Business Process Diagram':
    case 'Activity Diagram':
      return generateActivity(processed);
    case 'Class Diagram':
      return generateClass(processed);
    default:
      return generateMindMap(processed);
  }
}

// ─── Mind Map ─────────────────────────────────────────────────────────────────

function generateMindMap(p: ProcessedInput): DiagramData {
  const canvasWidth = 900;
  const canvasHeight = 860;
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  // Center node
  const rootLabel = safeLabel(p.mainTopic, 'Main Topic');
  nodes.push({
    id: 'root',
    label: rootLabel,
    x: cx - 85,
    y: cy - 38,
    width: 170,
    height: 76,
    shape: 'ellipse',
    color: '#7C3AED',
    textColor: '#FFFFFF',
    fontSize: 14,
  });

  // Branch nodes from elements
  const branches = p.elements.slice(0, 8);
  const angleStep = (2 * Math.PI) / Math.max(branches.length, 1);
  const branchRadius = 210;
  const childRadius = branchRadius + 130;

  // For system inputType, also add actor nodes as a separate cluster
  const actorBranches = p.inputType === 'system' && p.actors.length > 0 ? p.actors.slice(0, 3) : [];

  branches.forEach((branch, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const bx = clamp(cx + branchRadius * Math.cos(angle) - 70, 10, canvasWidth - 150);
    const by = clamp(cy + branchRadius * Math.sin(angle) - 25, 10, canvasHeight - 60);
    const bid = `branch_${i}`;

    nodes.push({
      id: bid,
      label: safeLabel(branch, `Branch ${i + 1}`),
      x: bx,
      y: by,
      width: 140,
      height: 50,
      shape: 'rounded',
      color: '#A78BFA',
      textColor: '#FFFFFF',
      fontSize: 12,
    });
    edges.push({
      id: `e_root_${i}`,
      from: 'root',
      to: bid,
      arrowHead: 'none',
      style: { color: '#7C3AED', strokeWidth: 2 },
    });

    // Child leaf node
    const cid = `child_${i}`;
    const cx2 = clamp(cx + childRadius * Math.cos(angle) - 55, 10, canvasWidth - 120);
    const cy2 = clamp(cy + childRadius * Math.sin(angle) - 18, 10, canvasHeight - 40);
    const childLabel = actorBranches[i] ? safeLabel(actorBranches[i], `Actor ${i + 1}`) : `${safeLabel(branch, `Branch ${i + 1}`)} detail`;

    nodes.push({
      id: cid,
      label: childLabel,
      x: cx2,
      y: cy2,
      width: 110,
      height: 36,
      shape: 'rounded',
      color: actorBranches[i] ? '#F59E0B' : '#C4B5FD',
      textColor: actorBranches[i] ? '#FFFFFF' : '#3B0764',
      fontSize: 10,
    });
    edges.push({
      id: `e_child_${i}`,
      from: bid,
      to: cid,
      arrowHead: 'none',
      style: { color: '#7C3AED', strokeWidth: 1.5 },
    });
  });

  return { nodes, edges, canvasWidth, canvasHeight };
}

// ─── ER Diagram ───────────────────────────────────────────────────────────────

function generateER(p: ProcessedInput): DiagramData {
  // Use entities if available, else fall back to first 4 elements
  const rawEntities = p.entities.length >= 2
    ? p.entities.slice(0, 4)
    : p.elements.slice(0, 4);

  // Ensure at least 2 entities
  const entityNames: string[] = rawEntities.map(e => safeLabel(cap(e.split(' ')[0] || e), 'Entity'));
  while (entityNames.length < 2) entityNames.push(`Entity${entityNames.length + 1}`);

  const nodeW = 160;
  const nodeH = 90;
  const diamondW = 80;
  const diamondH = 44;
  const hGap = 90;
  const canvasHeight = 500;

  const totalW = entityNames.length * nodeW + (entityNames.length - 1) * (hGap + diamondW + hGap);
  const canvasWidth = Math.max(totalW + 100, 800);
  const startX = (canvasWidth - totalW) / 2;
  const entityY = (canvasHeight - nodeH) / 2 - 20;
  const diamondY = (canvasHeight - diamondH) / 2 - 20;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  const relLabels = ['has', 'uses', 'contains', 'references', 'manages'];

  entityNames.forEach((name, i) => {
    const x = startX + i * (nodeW + hGap + diamondW + hGap);
    const eid = `entity_${i}`;

    // Entity box with attributes as subLabels
    const attrs = deriveAttributes(name);
    nodes.push({
      id: eid,
      label: name,
      x,
      y: entityY,
      width: nodeW,
      height: nodeH,
      shape: 'rect',
      color: '#0EA5E9',
      textColor: '#FFFFFF',
      fontSize: 14,
      subLabels: attrs,
    });

    if (i < entityNames.length - 1) {
      const rid = `rel_${i}`;
      const relLabel = relLabels[i % relLabels.length];
      nodes.push({
        id: rid,
        label: relLabel,
        x: x + nodeW + hGap,
        y: diamondY,
        width: diamondW,
        height: diamondH,
        shape: 'diamond',
        color: '#F59E0B',
        textColor: '#FFFFFF',
        fontSize: 11,
      });
      edges.push({ id: `e_left_${i}`, from: eid, to: rid, label: '1', arrowHead: 'none', style: { color: '#0369A1', strokeWidth: 1.5 } });
      edges.push({ id: `e_right_${i}`, from: rid, to: `entity_${i + 1}`, label: 'N', arrowHead: 'none', style: { color: '#0369A1', strokeWidth: 1.5 } });
    }
  });

  return { nodes, edges, canvasWidth, canvasHeight };
}

// ─── Use Case Diagram ─────────────────────────────────────────────────────────

function generateUseCase(p: ProcessedInput): DiagramData {
  // Actors: use detected actors, or derive one from input
  const actorList = p.actors.length > 0
    ? p.actors.slice(0, 3)
    : ['User'];

  // Use cases: prefer actions, fall back to elements
  const useCaseList = (p.actions.length > 0 ? p.actions : p.elements).slice(0, 6);
  const safeCases = useCaseList.length > 0 ? useCaseList : ['Use Case'];

  const ucW = 240;
  const ucH = 52;
  const ucGap = 18;
  const boundaryPadX = 40;
  const boundaryPadY = 50;
  const boundaryH = safeCases.length * (ucH + ucGap) + boundaryPadY * 2 - ucGap;
  const boundaryW = ucW + boundaryPadX * 2;

  const actorW = 110;
  const actorH = 52;
  const actorGap = 20;
  const actorBlockH = actorList.length * (actorH + actorGap) - actorGap;

  const canvasWidth = 200 + boundaryW + 80;
  const canvasHeight = Math.max(boundaryH + 80, actorBlockH + 80, 400);

  const boundaryX = canvasWidth - boundaryW - 40;
  const boundaryY = (canvasHeight - boundaryH) / 2;
  const actorStartY = (canvasHeight - actorBlockH) / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  // System boundary
  nodes.push({
    id: 'system',
    label: 'System',
    x: boundaryX,
    y: boundaryY,
    width: boundaryW,
    height: boundaryH,
    shape: 'system-boundary',
    color: 'transparent',
    textColor: '#64748B',
    fontSize: 13,
  });

  // Actor nodes
  actorList.forEach((actor, ai) => {
    const aid = `actor_${ai}`;
    nodes.push({
      id: aid,
      label: safeLabel(actor, 'Actor'),
      x: 40,
      y: actorStartY + ai * (actorH + actorGap),
      width: actorW,
      height: actorH,
      shape: 'stadium',
      color: '#F59E0B',
      textColor: '#FFFFFF',
      fontSize: 13,
    });

    // Connect each actor to all use cases (or distribute evenly)
    safeCases.forEach((_, ui) => {
      edges.push({
        id: `e_actor${ai}_uc${ui}`,
        from: aid,
        to: `uc_${ui}`,
        arrowHead: 'open',
        style: { color: '#64748B', strokeWidth: 1.5 },
      });
    });
  });

  // Use case ellipses
  safeCases.forEach((uc, i) => {
    nodes.push({
      id: `uc_${i}`,
      label: safeLabel(uc, `Use Case ${i + 1}`),
      x: boundaryX + boundaryPadX,
      y: boundaryY + boundaryPadY + i * (ucH + ucGap),
      width: ucW,
      height: ucH,
      shape: 'ellipse',
      color: '#10B981',
      textColor: '#FFFFFF',
      fontSize: 12,
    });
  });

  return { nodes, edges, canvasWidth, canvasHeight };
}

// ─── Activity Diagram ─────────────────────────────────────────────────────────

function generateActivity(p: ProcessedInput): DiagramData {
  // For process inputs use elements in order; otherwise derive from actions or elements
  let steps: string[];
  if (p.inputType === 'process') {
    steps = p.elements.slice(0, 7);
  } else if (p.actions.length >= 3) {
    steps = p.actions.slice(0, 6);
  } else {
    steps = p.elements.slice(0, 6);
  }
  if (steps.length === 0) steps = ['Start Process', 'Execute', 'Complete'];

  const stepW = 240;
  const stepH = 55;
  const circleSize = 56;
  const vGap = 90;
  const canvasWidth = 520;
  const cx = canvasWidth / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];
  let y = 50;

  // Start node
  nodes.push({
    id: 'start',
    label: '●',
    x: cx - circleSize / 2,
    y,
    width: circleSize,
    height: circleSize,
    shape: 'ellipse',
    color: '#1F2937',
    textColor: '#FFFFFF',
    fontSize: 22,
  });
  y += vGap;

  steps.forEach((step, i) => {
    const sid = `step_${i}`;
    nodes.push({
      id: sid,
      label: safeLabel(step, `Step ${i + 1}`),
      x: cx - stepW / 2,
      y,
      width: stepW,
      height: stepH,
      shape: 'rounded',
      color: '#6366F1',
      textColor: '#FFFFFF',
      fontSize: 12,
    });
    edges.push({
      id: `e_${i}`,
      from: i === 0 ? 'start' : `step_${i - 1}`,
      to: sid,
      arrowHead: 'filled',
      style: { color: '#4F46E5', strokeWidth: 2 },
    });
    y += vGap;
  });

  // End node
  nodes.push({
    id: 'end',
    label: '◉',
    x: cx - circleSize / 2,
    y,
    width: circleSize,
    height: circleSize,
    shape: 'ellipse',
    color: '#1F2937',
    textColor: '#FFFFFF',
    fontSize: 22,
  });
  edges.push({
    id: 'e_end',
    from: `step_${steps.length - 1}`,
    to: 'end',
    arrowHead: 'filled',
    style: { color: '#4F46E5', strokeWidth: 2 },
  });

  return { nodes, edges, canvasWidth, canvasHeight: y + 90 };
}

// ─── Class Diagram ────────────────────────────────────────────────────────────

function generateClass(p: ProcessedInput): DiagramData {
  // Use entities if available, else first 4 elements
  const rawClasses = p.entities.length >= 2
    ? p.entities.slice(0, 4)
    : p.elements.slice(0, 4);

  const classNames: string[] = rawClasses.map(c => safeLabel(cap(c.split(' ')[0] || c), 'Class'));
  while (classNames.length < 2) classNames.push(`Class${classNames.length + 1}`);

  const nodeW = 180;
  const nodeH = 130;
  const hGap = 70;
  const totalW = classNames.length * nodeW + (classNames.length - 1) * hGap;
  const canvasWidth = Math.max(totalW + 100, 800);
  const canvasHeight = 420;
  const startX = (canvasWidth - totalW) / 2;
  const y = (canvasHeight - nodeH) / 2;

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  classNames.forEach((cls, i) => {
    const attrs = deriveAttributes(cls).slice(0, 2);
    const method = deriveMethod(cls);
    nodes.push({
      id: `class_${i}`,
      label: cls,
      x: startX + i * (nodeW + hGap),
      y,
      width: nodeW,
      height: nodeH,
      shape: 'class-body',
      color: '#0F172A',
      textColor: '#FFFFFF',
      fontSize: 13,
      subLabels: [...attrs, method],
    });
  });

  const edgeLabels = ['extends', 'uses', 'has', 'implements'];
  for (let i = 0; i < classNames.length - 1; i++) {
    edges.push({
      id: `e_class_${i}`,
      from: `class_${i}`,
      to: `class_${i + 1}`,
      label: edgeLabels[i % edgeLabels.length],
      arrowHead: 'open',
      style: { color: '#475569', strokeWidth: 1.5 },
    });
  }

  return { nodes, edges, canvasWidth, canvasHeight };
}
