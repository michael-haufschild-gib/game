// A handoff is performed at a person’s palm. A sill or bench supplies a fixed support.
export const cue = (role, object, label, line, effect = {}) => ({ role, object, label, line, ...effect });
export function episode(id, scene, cast, beats, close, edge = false) {
  return { id, scene, cast, beats: beats.map((b) => Array.isArray(b) ? b : [b]), close, edge };
}
