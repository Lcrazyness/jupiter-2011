import { buildIShowSpeedModel } from "./model/build-model.js";
import { createIShowSpeedAnimator } from "./animations/controller.js";

export function createIShowSpeed(THREE, renderer) {
  const model = buildIShowSpeedModel(THREE, renderer);
  const animator = createIShowSpeedAnimator(model);
  return { group: model.group, animate: animator.update };
}
