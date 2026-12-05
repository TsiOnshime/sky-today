// "Delete everything". Removes anything about her, including the PIN. Keeps the offline app files.
export async function wipeEverything(env = globalThis) {
  const attempt = async (job) => { try { await job(); } catch { /* keep wiping the rest */ } };
  await attempt(() => env.localStorage.clear());
  await attempt(() => env.sessionStorage.clear());
  await attempt(async () => {
    const databases = (await env.indexedDB.databases?.()) ?? [];
    databases.forEach((db) => env.indexedDB.deleteDatabase(db.name));
  });
  await attempt(async () => {
    const names = await env.caches.keys();
    await Promise.all(names.filter((n) => !n.includes('precache')).map((n) => env.caches.delete(n)));
  });
}
