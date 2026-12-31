// An export can run from the single-file build (including file://) or the PHP server.
export async function includeAssets(files, assets) {
  const cache = new Map();
  async function read(url) {
    if (url.startsWith("data:"))
      return Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
    if (!/^\/media\/[a-f0-9]{32}\.webp$/.test(url))
      throw new Error("Invalid asset path");
    const response = await fetch(url, {
      mode: "same-origin",
      redirect: "error",
    });
    if (!response.ok || response.headers.get("Content-Type") !== "image/webp")
      throw new Error("Missing image");
    return new Uint8Array(await response.arrayBuffer());
  }
  try {
    await Promise.all(
      Object.entries(assets).map(async ([path, url]) => {
        if (!cache.has(url)) cache.set(url, read(url));
        files[path] = await cache.get(url);
      }),
    );
    return true;
  } catch {
    window.alert(
      "An image could not be loaded. Check your connection and try the export again.",
    );
    return false;
  }
}
