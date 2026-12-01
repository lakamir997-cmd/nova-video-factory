import type {VisualLayer, VisualLayerKind, VisualScene} from "./types";

export interface VisualLayerRenderPlan {
  environment?: VisualLayer;
  subject?: VisualLayer;
  semanticObject?: VisualLayer;
  typography?: VisualLayer;
  atmosphere?: VisualLayer;
}

const planKey: Record<VisualLayerKind, keyof VisualLayerRenderPlan> = {
  environment: "environment",
  subject: "subject",
  "semantic-object": "semanticObject",
  typography: "typography",
  atmosphere: "atmosphere",
};

/** Resolve the Director's semantic layers into explicit renderer inputs.
 * A scene currently has one render slot per layer kind; duplicates are rejected
 * rather than silently discarded. Multi-instance kinds need an array-based renderer contract.
 */
export function buildVisualLayerPlan(scene: VisualScene): VisualLayerRenderPlan {
  const plan: VisualLayerRenderPlan = {};
  for (const layer of scene.layers ?? []) {
    const key = planKey[layer.kind];
    if (plan[key]) {
      throw new Error(`Scene ${scene.id}: duplicate ${layer.kind} layers are not supported by this renderer.`);
    }
    plan[key] = layer;
  }
  return plan;
}
