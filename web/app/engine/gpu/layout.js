// A uniform block built only from vec4f slots. Every field starts on a
// 16-byte boundary, so the float offsets and the WGSL declaration both come
// from this one list and cannot drift apart.
export function uniformBlock(name, groups) {
  const offsets = new Map();
  const lines = [];
  let slots = 0;
  for (const [field, count = 1] of groups.flat()) {
    if (offsets.has(field)) throw new Error(`${name}.${field} is declared twice`);
    if (!Number.isInteger(count) || count < 1) throw new Error(`${name}.${field} needs a positive slot count`);
    offsets.set(field, slots * 4);
    lines.push(`    ${field}: ${count === 1 ? "vec4f" : `array<vec4f,${count}>`},`);
    slots += count;
  }
  return {
    name,
    floats: slots * 4,
    bytes: slots * 16,
    wgsl: `struct ${name} {\n${lines.join("\n")}\n}\n`,
    has: (field) => offsets.has(field),
    offset(field) {
      const at = offsets.get(field);
      if (at === undefined) throw new Error(`${name} has no field ${field}`);
      return at;
    },
  };
}
