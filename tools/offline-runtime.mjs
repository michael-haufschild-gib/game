// The packager emits these functions as classic, inline scripts in the standalone HTML.
// Keep them self-contained so the page can open directly from a file URL.
export function registerOfflineAssets() {
  const urls = new Map();
  const decode = (encoded) => {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
    const padding = encoded.endsWith("==") ? 2 : Number(encoded.endsWith("="));
    const bytes = new Uint8Array(encoded.length * 3 / 4 - padding);
    // Each full slice ends on a quartet, including when the final slice has padding.
    for (let i = 0, offset = 0; i < encoded.length; i += 32768) {
      const chunk = globalThis.atob(encoded.slice(i, i + 32768));
      for (let j = 0; j < chunk.length; j++) bytes[offset++] = chunk.charCodeAt(j);
    }
    return bytes;
  };
  globalThis.ninthBellOfflineURL = (path) => {
    if (urls.has(path)) return urls.get(path);
    const record = globalThis.document.getElementById("ninth-bell-file/" + path);
    if (!record) throw new Error("Missing embedded theatre asset: " + path);
    const blob = new Blob([decode(record.textContent)], {type: record.dataset.mime});
    const url = new URL(URL.createObjectURL(blob));
    urls.set(path, url);
    record.remove();
    return url;
  };
}

export function openOfflineHead(css, icon) {
  const page = globalThis.document;
  const style = page.createElement("style");
  style.textContent = css.replace(/url\("([^"]+)"\)/gu,
    (_, path) => 'url("' + globalThis.ninthBellOfflineURL(path).href + '")');
  const link = page.createElement("link");
  link.rel = "icon";
  link.href = globalThis.ninthBellOfflineURL(icon).href;
  page.head.append(style, link);
}
