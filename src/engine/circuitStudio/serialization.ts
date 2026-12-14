import { getComponentDefinition } from './catalog.ts';
import type { StudioCircuitGraph, StudioComponentNode, StudioDocumentedJson, StudioWire } from './types.ts';

export function serializeStudioCircuitJson(
  name: string,
  description: string,
  graph: StudioCircuitGraph,
): string {
  const doc: StudioDocumentedJson = {
    format: 'vlsi-studio-circuit-studio/v1',
    exportedAt: new Date().toISOString(),
    circuit: {
      name,
      description,
      graph,
    },
  };
  return JSON.stringify(doc, null, 2);
}

export function parseStudioCircuitJson(rawJson: string): {
  ok: true;
  name: string;
  description: string;
  graph: StudioCircuitGraph;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<StudioDocumentedJson>;
    if (!parsed || parsed.format !== 'vlsi-studio-circuit-studio/v1' || !parsed.circuit) {
      return {
        ok: false,
        error: 'Invalid format. Expected format "vlsi-studio-circuit-studio/v1".',
      };
    }

    const { name, description, graph } = parsed.circuit;
    if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.wires)) {
      return { ok: false, error: 'Circuit JSON must contain nodes and wires arrays.' };
    }

    const validNodes: StudioComponentNode[] = [];
    for (const rawNode of graph.nodes) {
      if (!rawNode || typeof rawNode.id !== 'string' || !getComponentDefinition(rawNode.componentType)) {
        return { ok: false, error: `Unknown or malformed component entry in imported circuit.` };
      }
      const rot = rawNode.rotation;
      validNodes.push({
        id: rawNode.id,
        componentType: rawNode.componentType,
        name: typeof rawNode.name === 'string' && rawNode.name.trim() ? rawNode.name.slice(0, 32) : rawNode.componentType,
        position: {
          x: Number.isFinite(rawNode.position?.x) ? rawNode.position.x : 100,
          y: Number.isFinite(rawNode.position?.y) ? rawNode.position.y : 100,
        },
        rotation: rot === 90 || rot === 180 || rot === 270 ? rot : 0,
        properties: {
          switchValue: rawNode.properties?.switchValue === 1 ? 1 : 0,
          ledColor:
            rawNode.properties?.ledColor === 'emerald' || rawNode.properties?.ledColor === 'amber'
              ? rawNode.properties.ledColor
              : 'cyan',
          note: typeof rawNode.properties?.note === 'string' ? rawNode.properties.note.slice(0, 120) : '',
        },
      });
    }

    const validWires: StudioWire[] = graph.wires
      .filter(
        (w): w is StudioWire =>
          Boolean(w) &&
          typeof w.id === 'string' &&
          typeof w.sourceComponentId === 'string' &&
          typeof w.sourcePinId === 'string' &&
          typeof w.targetComponentId === 'string' &&
          typeof w.targetPinId === 'string',
      )
      .map((w) => ({ ...w }));

    return {
      ok: true,
      name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 100) : 'Imported Circuit',
      description: typeof description === 'string' ? description.trim().slice(0, 300) : '',
      graph: { nodes: validNodes, wires: validWires },
    };
  } catch {
    return { ok: false, error: 'Malformed JSON file. Check syntax and try again.' };
  }
}
