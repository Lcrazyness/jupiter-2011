import { buildIShowSpeedModel } from "./model.js";
import { createIShowSpeedAnimator } from "./animation.js";

export function createIShowSpeed(THREE, renderer) {
  const model = buildIShowSpeedModel(THREE, renderer);
  const animator = createIShowSpeedAnimator(model);
  return { group: model.group, animate: animator.update };
}
