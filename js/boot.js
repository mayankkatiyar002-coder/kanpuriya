/* Kanpur - loader. Unpacks the real map (data/kanpur.js) before the game starts, then loads the game files in order.
   Without the map file, or with ?small in the address, the game falls back to the compact hand-made city. */
var REAL_DATA = null, KNP = null;
(async () => {
  const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); }), note = t => { const e = document.getElementById('load'); if (e) e.textContent = t; };
  try { await add('data/info.js'); if (REAL_INFO && !location.search.includes('small')) { note('Kanpur ka naksha khul raha hai...'); await add('data/kanpur.js'); const bin = Uint8Array.from(atob(REAL_DATA), c => c.charCodeAt(0)); REAL_DATA = null; KNP = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } } catch (e) { console.warn('Real map not loaded', e); KNP = null; }
  note('Sheher ban raha hai...'); await Promise.all('core realmap geo world tiles campus landmarks entities humans audio game missions post inside life fly ui duo main look act2'.split(' ').map(f => add(`js/${f}.js`))); startGame(); add('js/humans-data.js');
})();
