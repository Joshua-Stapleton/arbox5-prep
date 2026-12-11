// Saves the whole course in this browser on the first visit, so it then works with no connection.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadCopy = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('The offline copy could not be set up:', e));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadCopy) return;
    const n = document.createElement('div');
    n.setAttribute('role', 'status');
    n.textContent = 'Saved in this browser: the course, Python included, now works offline.';
    n.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:999;max-width:90vw;background:var(--ink);color:var(--bg);padding:11px 18px;border-radius:10px;font:600 15px/1.35 Figtree,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)';
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 8000);
  });
}
