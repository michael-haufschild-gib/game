// Paths name files in the public web/ directory. Unbundled, this module sits in web/app/boot/.
// The bundler sets import.meta.theatreRoot for web/house.js and web/arrival.js.
export function houseURL(path) {
  if (globalThis.ninthBellOfflineURL) return globalThis.ninthBellOfflineURL(path);
  return new URL(path,new URL(import.meta.theatreRoot??"../../",import.meta.url));
}
