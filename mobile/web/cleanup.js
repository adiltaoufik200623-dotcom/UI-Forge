// Retire the demo worker and only this app's entries in shared origin caches.
(async () => {
  const scope = new URL('/mobile/', location.origin).href;
  if ('serviceWorker' in navigator) {
    for (const worker of await navigator.serviceWorker.getRegistrations()) {
      if (worker.scope === scope) await worker.unregister();
    }
  }
  if ('caches' in window) {
    for (const key of await caches.keys()) {
      const cache = await caches.open(key);
      for (const request of await cache.keys()) {
        if (request.url.startsWith(scope) || request.url.startsWith(location.origin+'/api/mobile/')) await cache.delete(request);
      }
    }
  }
})().catch(() => {});
addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
