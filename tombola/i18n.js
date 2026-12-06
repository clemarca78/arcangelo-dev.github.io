// Lingue dell'interfaccia. Il testo italiano è la «chiave»: se una traduzione manca, si vede l'italiano.
// Le traduzioni stanno in lang/<codice>.js e si caricano solo per la lingua scelta; in italiano non si carica niente.
// I proverbi e gli altri contenuti dei temi restano in italiano (e in dialetto): si traduce solo l'interfaccia.
(function (g) {
  const LANGS = {
    it: { n: 'Italiano', voce: 'it-IT' },
    en: { n: 'English', voce: 'en-US' },
    es: { n: 'Español (Argentina)', voce: 'es-AR' },
    de: { n: 'Deutsch', voce: 'de-DE' },
    pt: { n: 'Português (Brasil)', voce: 'pt-BR' }
  };
  const DISPONIBILI = ['it', 'en', 'es', 'de', 'pt'];   // le lingue con traduzione pronta (si aggiungono qui man mano)
  const q = new URLSearchParams(location.search);
  const salva = l => { try { localStorage.setItem('tombola-lingua', l); } catch (e) {} };
  let lang = 'it';
  try {
    const sc = q.get('lang') || q.get('lingua') || localStorage.getItem('tombola-lingua');
    if (sc && LANGS[sc] && DISPONIBILI.includes(sc)) { lang = sc; if (q.get('lang') || q.get('lingua')) salva(sc); }
    else {
      const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'it']).map(x => String(x).slice(0, 2).toLowerCase());
      const trovata = nav.find(x => LANGS[x] && DISPONIBILI.includes(x));
      if (trovata) lang = trovata;
    }
  } catch (e) {}
  const D = {};
  const pattern = [];   // chiavi con {0}, {1}…: servono per tradurre testi già composti
  const reEsc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const costruisci = () => {
    pattern.length = 0;
    Object.keys(D).forEach(k => {
      if (!/\{\d+\}/.test(k)) return;
      const nomi = [];
      const re = '^' + reEsc(k).replace(/\{(\d+)\}/g, (m, n) => { nomi.push(+n); return '([\\s\\S]*?)'; }) + '$';
      pattern.push({ re: new RegExp(re), nomi, tr: D[k] });
    });
  };
  const riempi = (s, a) => a.length ? String(s).replace(/\{(\d+)\}/g, (m, n) => (a[+n] == null ? m : a[+n])) : s;
  // t('testo italiano {0}', valore): traduce e sostituisce i segnaposto
  function t(s, ...a) { const v = lang !== 'it' && D[s] != null ? D[s] : s; return riempi(v, a); }
  // tp(testo già composto): lo traduce confrontandolo con le chiavi che hanno segnaposto (per testi salvati in italiano)
  function tp(s) {
    if (lang === 'it' || s == null) return s;
    s = String(s);
    if (D[s] != null) return D[s];
    for (const p of pattern) {
      const m = p.re.exec(s);
      if (m) { const val = {}; p.nomi.forEach((n, i) => { val[n] = m[i + 1]; }); return riempi(p.tr, Object.keys(val).sort((a, b) => a - b).reduce((r, k) => { r[+k] = val[k]; return r; }, [])); }
    }
    return s;
  }
  const add = (l, dic) => { if (l === lang) { Object.assign(D, dic); costruisci(); } };

  // ---- traduzione della pagina già scritta in HTML (testi e attributi) ----
  const ATTR = ['title', 'aria-label', 'placeholder', 'alt'];
  function nodo(n) {
    if (n.nodeType === 3) {
      const v = n.nodeValue; const tr = v.trim();
      if (tr && /[A-Za-zÀ-ü]{2}/.test(tr)) { const x = tp(tr); if (x !== tr) n.nodeValue = v.replace(tr, x); }
    } else if (n.nodeType === 1) {
      if (/^(SCRIPT|STYLE)$/.test(n.tagName)) return;
      ATTR.forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v) { const x = tp(v.trim()); if (x !== v.trim()) n.setAttribute(a, x); } });
      for (let c = n.firstChild; c; c = c.nextSibling) nodo(c);
    }
  }
  function pagina() {
    if (lang === 'it') return;
    document.documentElement.lang = lang;
    try { document.title = tp(document.title); } catch (e) {}
    nodo(document.body);
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = tp(meta.content);
  }

  function selettore(extra) {
    if (DISPONIBILI.length < 2) return '';
    return '<label class="langsel' + (extra ? ' ' + extra : '') + '">🌐 <select class="langSel" aria-label="Language">' +
      DISPONIBILI.map(k => '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + LANGS[k].n + '</option>').join('') + '</select></label>';
  }
  function collega(radice) {
    (radice || document).querySelectorAll('select.langSel').forEach(s => {
      if (s.dataset.l) return; s.dataset.l = '1';
      s.value = lang;
      s.addEventListener('change', () => { salva(s.value); try { const u = new URL(location.href); u.searchParams.delete('lang'); u.searchParams.delete('lingua'); location.href = u.toString(); } catch (e) { location.reload(); } });
    });
  }

  g._t = t;
  g.TombolaI18n = { proverbi: null, lang, LANGS, t, tp, add, pagina, selettore, collega, voce: LANGS[lang].voce, tradotta: lang !== 'it' };
  if (lang !== 'it') document.write('<script src="lang/' + lang + '.js"><\/script>');
  if (lang !== 'it') document.write('<script src="lang/proverbi-' + lang + '.js"><\/script>');   // traduzione dei proverbi ginosini
})(window);
