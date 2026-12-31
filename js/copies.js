// Automatic copies of the log, kept in this browser's database, apart from the log itself.
// One is taken the first time the log is opened each day, and one follows the latest change.
const DAILY = 30, OTHER = 6;
const open = () => new Promise((ok, no) => { const r = indexedDB.open('mizan-copies', 1); r.onupgradeneeded = () => r.result.createObjectStore('copies', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function tx(mode, fn) { const d = await open(); try { return await new Promise((ok, no) => { const t = d.transaction('copies', mode), q = fn(t.objectStore('copies')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } }
export const list = async () => (await tx('readonly', s => s.getAll())).sort((a, b) => b.at - a.at || (b.id === 'latest') - (a.id === 'latest'));
export async function keep(id, raw, days, why) {
  await tx('readwrite', s => { s.put({ id, at: Date.now(), raw, days, why }); });
  const all = await list(), daily = x => x.id.startsWith('day:'), old = [...all.filter(daily).slice(DAILY), ...all.filter(x => !daily(x) && x.id !== 'latest').slice(OTHER)];
  if (old.length) await tx('readwrite', s => { old.forEach(x => s.delete(x.id)); });
}
export const clear = () => tx('readwrite', s => { s.clear(); });
