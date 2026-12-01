import type {VisualLayer, VisualScene} from "./types";

export interface VisualLayerRenderPlan {
  environment?: VisualLayer;
  subject?: VisualLayer;
  semanticObject?: VisualLayer;
  typography?: VisualLayer;
  atmosphere?: VisualLayer;
}

/** Resolve the Director's semantic layers into explicit renderer inputs. */
export function buildVisualLayerPlan(scene: VisualScene): VisualLayerRenderPlan {
  const plan: VisualLayerRenderPlan = {};
  for (const layer of scene.layers ?? []) {
    switch (layer.kind) {
      case "environment":
        plan.environment ??= layer;
        break;
      case "subject":
        plan.subject ??= layer;
        break;
      case "semantic-object":
        plan.semanticObject ??= layer;
        break;
      case "typography":
        plan.typography ??= layer;
        break;
      case "atmosphere":
        plan.atmosphere ??= layer;
        break;
    }
  }
  return plan;
}
