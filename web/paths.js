// Authored modules and the packaged theatre share this public directory.
export function houseURL(path) {
  if (globalThis.ninthBellOfflineURL) return globalThis.ninthBellOfflineURL(path);
  return new URL(path,import.meta.url);
}
