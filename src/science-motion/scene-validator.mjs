import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(
  readFileSync(new URL("../../schemas/animation-scene/1.0.0.schema.json", import.meta.url), "utf8")
);

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv, { mode: "full" });
const validateSchema = ajv.compile(schema);

function semanticErrors(document) {
  const errors = [];
  const sceneIds = new Set();
  let totalDuration = 0;

  for (const scene of document.scenes) {
    if (sceneIds.has(scene.scene_id)) errors.push(`duplicate scene_id: ${scene.scene_id}`);
    sceneIds.add(scene.scene_id);
    totalDuration += scene.duration_ms;

    const visualIds = new Set();
    for (const visual of scene.visuals) {
      if (visualIds.has(visual.visual_id)) errors.push(`duplicate visual_id in ${scene.scene_id}: ${visual.visual_id}`);
      visualIds.add(visual.visual_id);
      if (visual.kind === "number_line") {
        if (!(visual.minimum < visual.maximum)) errors.push(`number_line range must increase: ${scene.scene_id}/${visual.visual_id}`);
        if (visual.value < visual.minimum || visual.value > visual.maximum) {
          errors.push(`number_line value outside range: ${scene.scene_id}/${visual.visual_id}`);
        }
      }
    }

    const motionIds = new Set();
    for (const motion of scene.motions) {
      if (motionIds.has(motion.motion_id)) errors.push(`duplicate motion_id in ${scene.scene_id}: ${motion.motion_id}`);
      motionIds.add(motion.motion_id);
      if (!visualIds.has(motion.target_visual_id)) {
        errors.push(`motion target does not exist: ${scene.scene_id}/${motion.target_visual_id}`);
      }
      if (motion.start_ms + motion.duration_ms > scene.duration_ms) {
        errors.push(`motion exceeds scene duration: ${scene.scene_id}/${motion.motion_id}`);
      }
      if (["x", "y", "opacity", "path_progress"].includes(motion.property)) {
        if (motion.from < 0 || motion.from > 1 || motion.to < 0 || motion.to > 1) {
          errors.push(`normalized motion property outside [0,1]: ${scene.scene_id}/${motion.motion_id}`);
        }
      }
    }

    const captionIds = new Set();
    for (const caption of scene.captions) {
      if (captionIds.has(caption.caption_id)) errors.push(`duplicate caption_id in ${scene.scene_id}: ${caption.caption_id}`);
      captionIds.add(caption.caption_id);
      if (caption.start_ms >= caption.end_ms || caption.end_ms > scene.duration_ms) {
        errors.push(`caption timing outside scene: ${scene.scene_id}/${caption.caption_id}`);
      }
    }
  }

  if (totalDuration !== document.profile.target_duration_ms) {
    errors.push(`scene duration total ${totalDuration}ms does not equal profile target ${document.profile.target_duration_ms}ms`);
  }
  return errors;
}

export function validateAnimationScene(document) {
  if (!validateSchema(document)) {
    return {
      valid: false,
      stage: "schema",
      errors: (validateSchema.errors ?? []).map((error) => ({
        path: error.instancePath,
        keyword: error.keyword,
        message: error.message
      }))
    };
  }
  const errors = semanticErrors(document);
  return {
    valid: errors.length === 0,
    stage: errors.length === 0 ? "complete" : "semantic",
    errors
  };
}
