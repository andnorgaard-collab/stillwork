// DK / ENG on the Stillwork pages (not the apps). The site opens in Danish, but the pages are written in English: in Danish, every text on the page is looked up
// in a dictionary: the shared one below plus the page's own file (/sprog/<page>.js), loaded right after this one.
// Texts that scripts put on the page later are caught too, so a page only has to know about this when it
// measures text or types it out: then it uses T('English text') and listens for the 'sprog' event.
(() => {
  const KEY = 'stillwork-lang', root = document.documentElement;
  const words = Object.create(null), patterns = [];
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const valid = l => l === 'da' || l === 'dk' ? 'da' : l === 'en' ? 'en' : null;
  const stored = () => { try { return valid(localStorage.getItem(KEY)); } catch { return null; } };
  const keep = l => { try { localStorage.setItem(KEY, l); } catch {} };

  // ?lang=da in a link opens the site in Danish, and the choice is remembered
  const asked = valid(new URLSearchParams(location.search).get('lang'));
  if (asked) keep(asked);
  let lang = asked || stored() || 'da';
  root.lang = lang;

  // The Danish text, or undefined when there is none
  function danish(s) {
    const k = norm(s); if (!k) return;
    if (k in words) return words[k];
    for (const [re, to] of patterns) if (re.test(k)) return k.replace(re, to);
  }
  window.T = s => lang === 'da' ? danish(s) ?? s : s;
  window.sprog = {
    get lang() { return lang; },
    get locale() { return lang === 'da' ? 'da-DK' : 'en-GB'; },
    add(more, res = []) { for (const k in more) words[norm(k)] = more[k]; patterns.unshift(...res); },
    set(l) { l = valid(l); if (!l || l === lang) return; keep(l); change(l); },
    // For new texts: run sprog.missing() in the console in Danish to list what has no translation yet
    missing() { const out = new Set(); each(root, (s, put, seen) => { if (!seen && /[a-z]{2}/i.test(s)) out.add(norm(s)); }); return [...out]; }
  };

  // ---------- Walking the page ----------
  const ATTRS = ['aria-label', 'alt', 'placeholder', 'title', 'content'];
  const SKIP = 'script, style, textarea, [contenteditable], [translate="no"]';
  const was = new WeakMap(); // node -> { name: [English, Danish] }
  function text(node, put) {
    if (!node.parentElement || node.parentElement.closest(SKIP)) return;
    put(node.data, v => { node.data = v; }, node, '#');
  }
  function attrs(el, put) {
    if (el.closest('[translate="no"]')) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute(a) || (a === 'content' && el.getAttribute('name') !== 'description')) continue;
      put(el.getAttribute(a), v => el.setAttribute(a, v), el, a);
    }
  }
  function walk(node, put) {
    if (node.nodeType === 3) return text(node, put);
    if (node.nodeType !== 1) return;
    attrs(node, put);
    const w = document.createTreeWalker(node, 5);
    while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode, put) : attrs(w.currentNode, put);
  }
  const memo = (node, name) => was.get(node)?.[name];
  function each(node, fn) { walk(node, (s, put, n, name) => fn(s, put, memo(n, name)?.[1] === s)); }
  function toDanish(s, put, node, name) {
    if (memo(node, name)?.[1] === s) return; // our own text
    const da = danish(s); if (da === undefined) return;
    const out = s.match(/^\s*/)[0] + da + s.match(/\s*$/)[0];
    if (!was.has(node)) was.set(node, {});
    was.get(node)[name] = [s, out];
    if (out !== s) put(out);
  }
  function toEnglish(s, put, node, name) {
    const m = memo(node, name); if (m && m[1] === s && m[0] !== s) put(m[0]);
  }

  // Watching from the head means the texts are Danish before they are painted
  const watch = new MutationObserver(list => {
    if (lang !== 'da') return;
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(n => walk(n, toDanish));
      else if (m.type === 'characterData') text(m.target, toDanish);
      else attrs(m.target, toDanish);
    }
  });
  watch.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // ---------- The switch ----------
  const press = () => document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  function change(l) {
    lang = l; root.lang = l;
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) { url.searchParams.delete('lang'); history.replaceState(history.state, '', url); }
    walk(root, l === 'da' ? toDanish : toEnglish);
    press();
    dispatchEvent(new Event('sprog'));
  }
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-lang]'); if (b) sprog.set(b.dataset.lang); });
  document.addEventListener('DOMContentLoaded', () => { if (lang === 'da') walk(root, toDanish); press(); });
  // Another tab, or a page brought back with the back button, follows the latest choice
  const follow = () => { const l = stored(); if (l && l !== lang) change(l); };
  addEventListener('storage', e => { if (e.key === KEY) follow(); });
  addEventListener('pageshow', e => { if (e.persisted) follow(); });

  // ---------- Shared by all pages: header and footer ----------
  sprog.add({
    'Main': 'Hovedmenu', 'Footer': 'Sidefod', 'Language': 'Sprog', 'stillwork, home': 'stillwork, forside',
    'About': 'Om', 'Work': 'Projekter', 'Consulting': 'Rådgivning', 'Contact': 'Kontakt', 'Identity': 'Identitet',
    'Useful things,': 'Nyttige ting,', 'made quietly.': 'lavet i ro.',
    'Copenhagen, Denmark': 'København, Danmark',
    'I like having fun, so I make things that are fun. Every now and then I have to remind myself: this is': 'Jeg kan godt lide at have det sjovt, så jeg laver ting, der er sjove. En gang imellem må jeg lige tage mig selv i nakken: this is'
  });
})();
