// Registers the offline service worker in production builds only (so dev never serves stale files).
// Silent on purpose: no notification, no permission prompt, nothing logged.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
