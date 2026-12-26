{
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const slide = () => (reduced.matches ? 'auto' : 'smooth');

/* menu: go to a section and keep its heading below the bar */
const bar = $('.bar'), links = $$('.bar nav a');
const goTo = (id) => {
  const el = document.getElementById(id); if (!el) return false;
  if (id === 'top') { window.scrollTo({ top: 0, behavior: slide() }); return true; }
  const head = id === 'contact' ? $('p', el) : $('.abt, h2', el) || el;
  head.style.scrollMarginTop = bar.offsetHeight + 32 + 'px';
  head.scrollIntoView({ block: 'start', behavior: slide() }); return true;
};
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && goTo(a.getAttribute('href').slice(1))) e.preventDefault(); });
const mark = () => {
  let at = '';
  links.forEach((a) => { const el = document.getElementById(a.hash.slice(1)); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) at = a.hash; });
  if (window.scrollY < 40) at = ''; else if (window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 40) at = '#contact';
  links.forEach((a) => (a.hash === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
window.addEventListener('scroll', mark, { passive: true });

/* photo strips */
$$('.strip').forEach((s) => {
  const list = $('ul', s), ends = () => $$('.ar', s).forEach((b) => { b.disabled = b.dataset.dir < 0 ? list.scrollLeft < 4 : list.scrollLeft > list.scrollWidth - list.clientWidth - 4; });
  $$('.ar', s).forEach((b) => b.addEventListener('click', () => list.scrollBy({ left: b.dataset.dir * list.clientWidth * 0.8, behavior: slide() })));
  list.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(list);
});
$$('.more').forEach((b) => b.addEventListener('click', () => {
  const p = b.closest('.proj'), on = p.classList.toggle('open'); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Close' : b.dataset.label;
}));

/* picture viewer */
const view = $('#viewer'), pic = $('img', view), cap = $('figcaption', view); let set = [], n = 0;
const show = (k) => { n = (k + set.length) % set.length; const b = set[n], alt = $('img', b).alt; pic.src = b.dataset.full; pic.alt = alt; cap.textContent = `${n + 1} of ${set.length}. ${alt}`; };
$$('.th').forEach((b) => b.addEventListener('click', () => { const p = b.closest('.proj'); set = [$('.cover', p), ...$$('.strip .th', p)]; show(set.indexOf(b)); view.showModal(); }));
$('.vx', view).addEventListener('click', () => view.close());
$('.vp', view).addEventListener('click', () => show(n - 1)); $('.vn', view).addEventListener('click', () => show(n + 1));
view.addEventListener('click', (e) => { if (e.target === view || e.target.tagName === 'FIGURE') view.close(); });
view.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(n - 1); if (e.key === 'ArrowRight') show(n + 1); });
let sx = null; view.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
view.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(n + (d < 0 ? 1 : -1)); });

/* drawings */
const art = new Drawings(), btn = $('.motion');
try { art.force = localStorage.getItem('site-motion') === 'on'; } catch (e) { art.force = false; }
let paused = reduced.matches && !art.force;
const parts = [art.startScene($('#scene'), $('#cloud')), art.startPlant($('#plant')), art.startPipes($('#run'), $('#pipes'))];
const label = () => {
  btn.classList.toggle('off', paused); btn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  $('span', btn).textContent = paused ? 'Play animation' : ''; $('path', btn).setAttribute('d', paused ? 'M4 2L14 8L4 14Z' : 'M3 2H6.5V14H3ZM9.5 2H13V14H9.5Z');
};
btn.addEventListener('click', () => { paused = !paused; art.force = !paused; try { localStorage.setItem('site-motion', paused ? 'off' : 'on'); } catch (e) {} parts.forEach((p) => p.pause(paused)); label(); });
label(); mark();
}
