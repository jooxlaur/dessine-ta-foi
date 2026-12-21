/* Dessine ta foi — les écrans et le crayon qui dessine tout seul.
   Plan de l'outil :
     Accueil ........ « Je suis petit » / « Je sais lire »
     Petits ......... un mur d'images, une voix, aucun mot à lire
     Grands ......... quatre onglets : Dessins (chercher), Apprendre (leçons), Jouer, Conseils
     Une carte ...... le dessin se trace étape par étape */
(function () {
  'use strict';
  var DTF = window.DTF, CARDS, CATS, LESSONS, BY, CAT;
  var app = document.getElementById('app');
  /* Les dessins sont reconstruits à chaque changement de style : on reprend tout dans le catalogue. */
  function catalog() {
    CARDS = DTF.CARDS; CATS = DTF.CATS; LESSONS = DTF.LESSONS;
    BY = {}; CARDS.forEach(function (c) { BY[c.id] = c; });
    CAT = {}; CATS.forEach(function (k) { CAT[k.id] = k; });
  }
  catalog();
  var REDUCED = false;
  try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- Ce que l'outil retient ---------- */
  var state = { mode: '', sound: null, favs: [], seen: [], q: '', secs: 20, last: '', style: 'doux', shadow: true, intro: 0 };
  var SEQ = null; /* la suite de dessins en cours : { ids, back, label } */
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem('dessine-ta-foi-2') || 'null');
      if (s) {
        state.mode = s.mode || ''; state.sound = s.sound; state.secs = s.secs || 20; state.last = s.last || ''; state.style = s.style || 'doux'; state.shadow = s.shadow !== false; state.intro = s.intro ? 1 : 0;
        state.favs = Array.isArray(s.favs) ? s.favs : []; state.seen = Array.isArray(s.seen) ? s.seen : [];
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem('dessine-ta-foi-2', JSON.stringify({ mode: state.mode, sound: state.sound, favs: state.favs, seen: state.seen, secs: state.secs, last: state.last, style: state.style, shadow: state.shadow, intro: state.intro })); } catch (e) {}
  }
  function soundOn() { return state.sound == null ? state.mode === 'kid' : state.sound; }
  function isKid() { return state.mode === 'kid'; }
  function homeHash() { return isKid() ? '#petits' : '#grands'; }

  /* ---------- Petits outils ---------- */
  /* Pas de « : », « ? » ou « ! » tout seul en début de ligne : l'espace d'avant devient insécable. */
  function nb(s) { return String(s).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function esc(s) { return nb(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'\-]/g, ' '); }
  function pick(list, not) { var c; do { c = list[Math.floor(Math.random() * list.length)]; } while (list.length > 1 && c === not); return c; }
  /* Le sac : chaque jeu tire tout ce qu'il contient une fois avant de reproposer la même chose. */
  var BAGS = {};
  function bag(key, list) {
    var b = BAGS[key];
    if (!b || !b.left.length || b.n !== list.length) {
      var left = list.slice(), last = b && b.last, i, j, t;
      for (i = left.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = left[i]; left[i] = left[j]; left[j] = t; }
      if (left.length > 1 && left[left.length - 1] === last) { t = left[0]; left[0] = left[left.length - 1]; left[left.length - 1] = t; }
      b = BAGS[key] = { left: left, n: list.length };
    }
    b.last = b.left.pop(); return b.last;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function frame() { return new Promise(function (r) { requestAnimationFrame(r); }); }
  function visible(cat) { return CARDS.filter(function (c) { return c.cat === cat && !c.hide; }); }

  var ICON = {
    info: 'M12 3.5 a8.5 8.5 0 1 0 0.01 0 M12 11 V16.5 M12 7.6 v0.3', share: 'M12 15 V4 M8 8 L12 4 L16 8 M6 12 V19.5 H18 V12',
    next: 'M5 12 H19 M13 6 L19 12 L13 18', prev: 'M19 12 H5 M11 6 L5 12 L11 18',
    replay: 'M4 12 a8 8 0 1 0 3 -6.2 M4 4 V8.5 H8.5', home: 'M4 11 L12 4 L20 11 V20 H14.5 V14 H9.5 V20 H4 Z',
    sound: 'M4 10 V14 H8 L13 18 V6 L8 10 Z M16.5 9 Q18.5 12 16.5 15 M19 6.5 Q22.5 12 19 17.5', mute: 'M4 10 V14 H8 L13 18 V6 L8 10 Z M17 9.5 L22 14.5 M22 9.5 L17 14.5',
    finger: 'M9 20 V11 M9 11 V5.5 a1.6 1.6 0 0 1 3.2 0 V11 M12.2 10 a1.6 1.6 0 0 1 3.2 0 V12 M15.4 11.5 a1.6 1.6 0 0 1 3.2 0 V15 Q18.6 20 14 20 H9 L5.5 15.5 Q5 13.5 7 13.5 L9 15',
    erase: 'M4 17 L13 6 L20 12 L13 20 H8 Z M9.5 10.5 L16 16.5', star: 'M12 3 L14.6 9 L21 9.6 L16.2 13.8 L17.7 20 L12 16.6 L6.3 20 L7.8 13.8 L3 9.6 L9.4 9 Z',
    search: 'M10.5 4 a6.5 6.5 0 1 0 0.01 0 M15.5 15.5 L20.5 20.5', help: 'M9 9 a3 3 0 1 1 4.5 2.6 Q12 12.6 12 14.5 M12 18.2 v0.3',
    close: 'M6 6 L18 18 M18 6 L6 18', people: 'M8 9 a3 3 0 1 0 0.01 0 M2.5 20 Q2.5 14 8 14 Q13.5 14 13.5 20 M17 10.5 a2.3 2.3 0 1 0 0.01 0 M15.5 15 Q21.5 14 21.5 20',
    install: 'M12 4 V15 M7 10.5 L12 15.5 L17 10.5 M5 20 H19', clock: 'M12 4 a8 8 0 1 0 0.01 0 M12 8 V12 L15 14',
    dice: 'M5 5 H19 V19 H5 Z M9 9 v0.2 M15 15 v0.2 M15 9 v0.2 M9 15 v0.2 M12 12 v0.2',
    book: 'M12 6.5 Q8 4 3.5 5 V18.5 Q8 17.5 12 20 Q16 17.5 20.5 18.5 V5 Q16 4 12 6.5 Z M12 6.5 V20', chev: 'M9 5 L16 12 L9 19', brush: 'M14.5 4.5 L19.5 9.5 L11 18 L6 13 Z M6 13 Q3 14.5 4 20 Q9.5 21 11 18', undo: 'M8 6 L3.5 10.5 L8 15 M3.5 10.5 H14.5 a5 5 0 0 1 0 10 H10',
    grid: 'M4 4 H10 V10 H4 Z M14 4 H20 V10 H14 Z M4 14 H10 V20 H4 Z M14 14 H20 V20 H14 Z',
    path: 'M6 20 V16 Q6 12 12 12 Q18 12 18 8 V4 M14.5 7 L18 3.5 L21.5 7 M4 20 H8',
    bulb: 'M9 17 H15 M10 20.5 H14 M8.5 14 Q5.5 11.5 5.5 8.5 a6.5 6.5 0 0 1 13 0 Q18.5 11.5 15.5 14 Z',
    check: 'M5 12.5 L10 17.5 L19 7', eye: 'M2.5 12 Q12 3.5 21.5 12 Q12 20.5 2.5 12 Z M12 9.2 a2.8 2.8 0 1 0 0.01 0'
  };
  function icon(name) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[name] + '"/></svg>'; }

  /* ---------- Du trait au SVG ---------- */
  function itemSVG(it) {
    if (typeof it === 'string') return '<path d="' + it + '"/>';
    if (it.bg) return '<path class="bg' + it.bg + '" d="' + it.d + '"/>';
    if (it.txt) {
      return '<text x="' + it.x + '" y="' + it.y + '" font-size="' + it.s + '" text-anchor="middle"' +
        (it.w ? ' textLength="' + it.w + '" lengthAdjust="spacingAndGlyphs"' : '') + (it.c ? ' style="fill:' + it.c + '"' : '') + '>' + esc(it.txt) + '</text>';
    }
    if (it.paint || it.fill) {
      /* Une forme coloriée. Avec paint, la couleur n'arrive qu'à l'étape du coloriage (voir .uncol dans style.css). */
      var ps = (it.fill ? '--f:' + it.fill + ';' : '') + (it.c ? '--s:' + it.c + ';' : '') + (it.sw ? 'stroke-width:' + it.sw + ';' : '') + (it.o ? 'opacity:' + it.o : '');
      return '<path class="pt' + (it.paint ? ' p' + it.paint : '') + '" d="' + it.d + '"' + (it.o ? ' data-o="' + it.o + '"' : '') + ' style="' + ps + '"/>';
    }
    var st = it.c ? (it.f ? 'fill:' + it.c + ';stroke:' + it.c : 'stroke:' + it.c) : '';
    if (it.sw) st += (st ? ';' : '') + 'stroke-width:' + it.sw;
    if (it.o) st += (st ? ';' : '') + 'opacity:' + it.o;
    return '<path d="' + it.d + '"' + (it.o ? ' data-o="' + it.o + '"' : '') + (it.f ? ' class="fill"' : '') + (st ? ' style="' + st + '"' : '') + '/>';
  }
  function stepsSVG(steps) {
    return steps.map(function (s, i) { return '<g data-step="' + i + '">' + s.p.map(itemSVG).join('') + '</g>'; }).join('');
  }
  function baseSVG(card) { return card.base ? '<g class="base">' + card.base.map(itemSVG).join('') + '</g>' : ''; }
  function thumb(card) { return '<svg class="draw" viewBox="0 0 200 200" aria-hidden="true">' + baseSVG(card) + stepsSVG(card.steps) + '</svg>'; }

  /* ---------- La voix ---------- */
  var CAN_SPEAK = false;
  try { CAN_SPEAK = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function'; } catch (e) {}
  function speak(text, force) {
    if (!CAN_SPEAK || !text || (!force && !soundOn())) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR'; u.rate = isKid() ? 0.85 : 0.95; u.pitch = 1.05;
      var v = speechSynthesis.getVoices().filter(function (x) { return /^fr/i.test(x.lang); })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function hush() { try { if (CAN_SPEAK) speechSynthesis.cancel(); } catch (e) {} }

  /* ---------- Le crayon qui dessine ---------- */
  var PENCIL = '<g class="pencil" style="display:none"><path class="lead" d="M0 0 L3 -11 L11 -8 Z"/><path class="wood" d="M3 -11 L11 -8 L27 -46 L19 -49 Z"/><path class="cap" d="M19 -49 L27 -46 L30 -53 L22 -56 Z"/></g>';
  var live = null; /* le dessin animé en cours, pour pouvoir l'arrêter */
  function clearEl(el) { el.style.opacity = el.getAttribute('data-o') || ''; el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; el.style.transition = ''; }
  function Drawer(svg, steps, opt) {
    this.svg = svg; this.steps = steps; this.opt = opt || {}; this.token = 0;
    svg.innerHTML = (this.opt.base || '') + stepsSVG(steps) + PENCIL;
    this.groups = [].slice.call(svg.querySelectorAll('g[data-step]'));
    this.hasColor = steps.some(function (s) { return s.color; });
    this.pencil = svg.querySelector('.pencil');
  }
  Drawer.prototype.stop = function () { this.token++; this.pencil.style.display = 'none'; };
  /* Montre les étapes déjà faites en encre, la suite en gris très clair (le « fantôme »),
     puis trace l'étape i en rouge, en boucle si loop. */
  Drawer.prototype.show = function (i, loop) {
    var ghost = this.opt.ghost; this.stop();
    this.svg.classList.toggle('uncol', this.hasColor && !(this.steps[i] && this.steps[i].color));
    this.groups.forEach(function (g, k) {
      g.style.display = (k <= i || ghost) ? '' : 'none';
      g.classList.toggle('now', k === i);
      g.classList.toggle('ghost', k > i);
      [].forEach.call(g.children, clearEl);
    });
    if (REDUCED || i < 0) return Promise.resolve();
    return this.trace(i, loop);
  };
  Drawer.prototype.showAll = function () {
    this.stop(); this.svg.classList.remove('uncol');
    this.groups.forEach(function (g) { g.style.display = ''; g.classList.remove('now'); g.classList.remove('ghost'); [].forEach.call(g.children, clearEl); });
  };
  Drawer.prototype.trace = async function (i, loop) {
    var my = this.token, g = this.groups[i], els = [].slice.call(g.children);
    var speed = (this.opt.slow ? 0.085 : 0.13) * (this.opt.speed || 1);
    do {
      els.forEach(function (el) { clearEl(el); el.style.opacity = '0'; });
      await wait(120);
      for (var n = 0; n < els.length; n++) {
        if (my !== this.token) return;
        var el = els[n];
        if (el.tagName === 'text' || el.classList.contains('fill') || el.classList.contains('p2')) {
          this.pencil.style.display = 'none';
          el.style.transition = 'opacity .35s'; el.style.opacity = el.getAttribute('data-o') || '1';
          await wait(el.tagName === 'text' ? 520 : 200);
          el.style.transition = '';
          continue;
        }
        var len = el.getTotalLength(), dur = Math.max(260, Math.min(2600, len / speed)), t0 = performance.now();
        el.style.strokeDasharray = len + ' ' + (len + 2); el.style.strokeDashoffset = len; el.style.opacity = el.getAttribute('data-o') || '1';
        this.pencil.style.display = '';
        for (;;) {
          var now = await frame();
          if (my !== this.token) return;
          var t = Math.min(1, (now - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          el.style.strokeDashoffset = len * (1 - e);
          var p = el.getPointAtLength(len * e);
          this.pencil.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
          if (t >= 1) break;
        }
        el.style.strokeDasharray = ''; el.style.strokeDashoffset = '';
        await wait(90);
      }
      this.pencil.style.display = 'none';
      if (my !== this.token) return;
      if (loop) await wait(1700);
    } while (loop && my === this.token);
  };
  /* Dessine tout, étape après étape, une seule fois */
  Drawer.prototype.playAll = async function () {
    var my = ++this.token;
    this.groups.forEach(function (g) { g.style.display = 'none'; g.classList.remove('now'); g.classList.remove('ghost'); });
    if (REDUCED) { this.showAll(); return; }
    this.svg.classList.toggle('uncol', this.hasColor);
    for (var i = 0; i < this.groups.length; i++) {
      if (this.steps[i].color) this.svg.classList.remove('uncol');
      this.groups[i].style.display = ''; this.groups[i].classList.add('now');
      this.token = my; await this.trace(i, false);
      if (my !== this.token) return;
      this.groups[i].classList.remove('now');
      await wait(350);
    }
  };
  function mount(svg, steps, opt) { if (live) live.stop(); live = new Drawer(svg, steps, opt); return live; }

  /* ---------- Les pièces d'écran ---------- */
  function tintOf(c) { return CAT[c.cat] ? CAT[c.cat].tint : '#ffe27a'; }
  function tile(c, opt) {
    opt = opt || {};
    var fav = !isKid() && state.favs.indexOf(c.id) >= 0, seen = opt.seen && state.seen.indexOf(c.id) >= 0;
    return '<a class="tile' + (opt.big ? ' big' : '') + '" href="#c-' + c.id + '" data-id="' + c.id + '" style="--tint:' + tintOf(c) + '">' + thumb(c) +
      '<span>' + esc(opt.label || c.n) + '</span>' +
      (seen ? '<i class="pin ok" title="Déjà dessiné">' + icon('check') + '</i>' : fav ? '<i class="pin" title="Dans mes préférés">' + icon('star') + '</i>' : '') + '</a>';
  }
  /* Une grille de dessins qui se suivent : on passe de l'un à l'autre sans revenir à la liste. */
  function grid(list, back, label, opt) {
    opt = opt || {};
    return '<div class="grid' + (opt.big ? ' kid' : '') + '"' + (opt.id ? ' id="' + opt.id + '"' : '') + ' data-seq-back="' + back + '" data-seq-label="' + esc(label) + '">' +
      list.map(function (c) { return tile(c, opt); }).join('') + '</div>';
  }
  function topbar(title, opts) {
    opts = opts || {};
    return '<header class="bar">' +
      (opts.back ? '<a class="rb" href="' + opts.back + '" aria-label="Retour">' + icon('prev') + '</a>' : '') +
      '<h1>' + title + '</h1>' + (opts.extra || '') +
      (CAN_SPEAK ? '<button class="rb" id="snd" type="button" aria-label="' + (soundOn() ? 'Couper la voix' : 'Mettre la voix') + '" aria-pressed="' + soundOn() + '">' + icon(soundOn() ? 'sound' : 'mute') + '</button>' : '') +
      (opts.back && !opts.style ? '' : '<a class="rb" href="#style" aria-label="Changer le style des dessins">' + icon('brush') + '</a>') +
      (opts.back ? '' : '<a class="rb" href="#choix" aria-label="Changer : petits ou grands">' + icon('people') + '</a>') +
      '</header>';
  }
  var TABS = [['accueil', 'home', 'Accueil'], ['grands', 'grid', 'Dessins'], ['apprendre', 'path', 'Apprendre'], ['jouer', 'dice', 'Jouer'], ['conseils', 'bulb', 'Conseils']];
  function tabbar(cur) {
    return '<nav class="tabs" aria-label="Menu principal">' + TABS.map(function (t) {
      return '<a href="#' + t[0] + '"' + (t[0] === cur ? ' aria-current="page"' : '') + '>' + icon(t[1]) + '<span>' + t[2] + '</span></a>';
    }).join('') + '</nav>';
  }
  function confetti(host) {
    if (REDUCED || !host) return;
    var cols = ['#e5384f', '#2a6fdb', '#2e9e5b', '#eaa800', '#8a4fd3', '#f08a24'], h = '';
    for (var i = 0; i < 26; i++) h += '<i style="left:' + (Math.random() * 100) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's;--r:' + Math.round(Math.random() * 360) + 'deg"></i>';
    var d = document.createElement('div'); d.className = 'confetti'; d.innerHTML = h; host.appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }

  /* ---------- Le style des dessins ---------- */
  var VARY = {}; /* les dessins qui changent selon le style */
  var SAMPLE = {}; /* une vignette d'exemple par style, pour le sélecteur */
  function applyStyle(id) {
    var st = DTF.setStyle(id, { shadow: state.shadow });
    state.style = st.id; document.body.setAttribute('data-style', st.id);
    catalog(); shelve();
    return st;
  }
  function styleName() { var s = DTF.STYLES.filter(function (x) { return x.id === state.style; })[0]; return s ? s.n : ''; }
  function initStyles() {
    var keep = state.style, sh = state.shadow; state.shadow = true;
    var first = null;
    DTF.STYLES.forEach(function (s) {
      applyStyle(s.id); SAMPLE[s.id] = thumb(BY['david']);
      /* On note quels dessins changent d'un style à l'autre : le choix du style n'est proposé que là où il sert. */
      var sig = {}; DTF.CARDS.forEach(function (c) { sig[c.id] = JSON.stringify(c.steps); });
      if (!first) first = sig; else for (var id in sig) if (sig[id] !== first[id]) VARY[id] = 1;
    });
    state.shadow = sh; applyStyle(keep);
  }
  function stylePicker(compact) {
    return '<div class="styles' + (compact ? ' compact' : '') + '" role="group" aria-label="Style des dessins">' + DTF.STYLES.map(function (s) {
      return '<button type="button" class="stBtn" data-style="' + s.id + '" aria-pressed="' + (s.id === state.style) + '">' + SAMPLE[s.id] + '<b>' + esc(s.n) + '</b>' + (compact ? '' : '<small>' + esc(s.d) + '</small>') + '</button>';
    }).join('') + '</div>' +
      (state.style === 'sketch' ? '<div class="chips" id="shadeChips"><span>Ombres :</span><button type="button" data-shade="1" aria-pressed="' + state.shadow + '">Avec ombres</button><button type="button" data-shade="0" aria-pressed="' + !state.shadow + '">Sans ombres</button></div>' : '');
  }
  var STYLEBACK = '';
  function viewStyle() {
    var kid = isKid();
    app.className = 'v-big v-style';
    app.innerHTML = topbar('Le style des dessins', { back: STYLEBACK || homeHash() }) +
      (kid ? '' : '<p class="lead left">Choisis comment les personnages sont dessinés. Tous les dessins de l’app changent d’un coup, et tu peux revenir en arrière quand tu veux.</p>') +
      stylePicker(kid) +
      (kid ? '' : '<p class="note"><b>Lequel choisir ?</b>Pour prendre des notes pendant un discours : le trait doux ou le bonhomme-bâton, ils vont vite. Pour une belle page à garder ou à offrir : le kawaii, la BD ou le sketchnote.</p>') +
      (kid ? '' : tabbar(''));
  }

  /* ---------- Écran : qui dessine ? ---------- */
  function viewChoice() {
    app.className = 'v-choice';
    app.innerHTML =
      '<div class="hero"><h1 class="logo"><span>Dessine</span> <span>ta foi</span></h1>' +
      '<p class="lead">Apprends à dessiner les idées de la Bible, un trait après l’autre. Il te faut juste une feuille et un feutre.</p></div>' +
      '<p class="ask">Qui dessine aujourd’hui ?</p>' +
      '<div class="who">' +
        '<button class="whoBtn" type="button" data-mode="kid" style="--tint:#ffe27a" aria-label="Je suis petit"><svg class="draw" id="w1" viewBox="0 0 200 200"></svg><b>Je suis petit</b><small>Des images, une voix, rien à lire</small></button>' +
        '<button class="whoBtn" type="button" data-mode="big" style="--tint:#bcdcff" aria-label="Je sais lire"><svg class="draw" id="w2" viewBox="0 0 200 200"></svg><b>Je sais lire</b><small>Recherche, leçons, jeux et conseils</small></button>' +
      '</div>' +
      '<p class="foot">Tu pourras changer à tout moment avec le bouton ' + icon('people') + '</p><p class="foot" id="installSlot"></p>' +
      '<p class="stLink center"><a href="#apropos">' + icon('info') + ' C’est quoi, cette app ? · L’avoir sans Internet</a></p>';
    var a = new Drawer(document.getElementById('w1'), BY['sauter'].steps, { speed: 1.6 });
    var b = new Drawer(document.getElementById('w2'), BY['lire'].steps, { speed: 1.6 });
    a.playAll(); b.playAll(); live = { stop: function () { a.stop(); b.stop(); } };
    installSlot();
  }

  /* ---------- Écrans de bienvenue : ce qu'est l'app, en quatre images ---------- */
  var WI = 0;
  function welcomeSlides() {
    return [
      { id: 'bible', tint: '#ffe27a', logo: 1, t: 'Dessine ta foi', p: 'Apprends à dessiner les idées de la Bible, un trait après l’autre.' },
      { id: 'bonhomme', tint: '#bcdcff', t: 'Regarde, puis recopie', p: 'Un crayon trace chaque dessin, étape par étape. Toi, tu le refais sur une vraie feuille, avec un feutre.' },
      { id: 'famille', tint: '#ffd0e4', t: 'Pour les petits et les grands', p: 'Dès 4 ans : des images et une voix, rien à lire. Pour ceux qui lisent : ' + LESSONS.length + ' leçons, ' + DTF.STORIES.length + ' histoires de la Bible en quatre cases, ' + GAMES.length + ' jeux et des conseils.' },
      { id: 'paix', tint: '#b8e6c9', t: 'Tout en douceur', p: 'Pas de points, pas de perdant. Pas de compte, pas de publicité. Et une fois ouverte, l’app marche sans Internet.' }
    ];
  }
  function viewWelcome() {
    var S = welcomeSlides(); WI = Math.max(0, Math.min(WI, S.length - 1));
    var s = S[WI], last = WI === S.length - 1, dots = '';
    for (var k = 0; k < S.length; k++) dots += '<i class="' + (k < WI ? 'on' : k === WI ? 'cur' : '') + '"></i>';
    app.className = 'v-intro';
    app.innerHTML = '<div class="intro">' +
      '<div class="paper" style="--tint:' + s.tint + '"><svg class="draw live" id="cv" viewBox="0 0 200 200" aria-hidden="true"></svg></div>' +
      (s.logo ? '<h1 class="logo"><span>Dessine</span> <span>ta foi</span></h1>' : '<h1 class="ititle">' + esc(s.t) + '</h1>') +
      '<p class="lead">' + esc(s.p) + '</p>' +
      '<div class="dots" role="img" aria-label="Écran ' + (WI + 1) + ' sur ' + S.length + '">' + dots + '</div>' +
      '<div class="ictl">' + (WI ? '<button class="rb" id="wPrev" type="button" aria-label="Écran d’avant">' + icon('prev') + '</button>' : '') +
      '<button class="btn go big" id="wNext" type="button">' + (last ? 'C’est parti' : 'Suivant') + ' ' + icon('next') + '</button></div>' +
      (last ? '' : '<button class="skip" id="wSkip" type="button">Passer la présentation</button>') + '</div>';
    mount(document.getElementById('cv'), BY[s.id].steps, { speed: BY[s.id].steps.length > 10 ? 3.2 : 1.5 }).playAll();
  }
  function welcomeDone() { state.intro = 1; save(); WI = 0; if (location.hash === '#bienvenue') location.hash = state.mode ? '#apropos' : '#choix'; else route(); }

  /* ---------- Écran : à propos, pour ceux à qui on partage l'app ---------- */
  var EMBED = true; try { EMBED = window.self !== window.top; } catch (e) {}
  var CAN_SHARE = !EMBED && /^https?:$/.test(location.protocol);
  /* Comment garder l'app hors ligne, appareil par appareil */
  function offlineHelp() {
    var row = function (t, s) { return '<li><b>' + t + '</b><p>' + s + '</p></li>'; };
    return '<p class="pad">Ouvre l’app une première fois avec Internet. Ensuite, elle marche sans connexion. Pour l’avoir comme une vraie app, avec son icône :</p><ul class="devs">' +
      row('Téléphone ou tablette Android', 'Dans Chrome : les trois points en haut à droite, puis « Ajouter à l’écran d’accueil » ou « Installer l’application ».') +
      row('iPhone ou iPad', 'Dans Safari : le bouton Partager (le carré avec une flèche vers le haut), puis « Sur l’écran d’accueil ».') +
      row('Ordinateur Windows ou Chromebook', 'Dans Chrome ou Edge : la petite icône d’installation au bout de la barre d’adresse, ou le menu, puis « Installer Dessine ta foi ».') +
      row('Mac', 'Dans Safari : menu Fichier, puis « Ajouter au Dock ». Dans Chrome : comme sur Windows.') +
      row('Autre navigateur (Firefox…)', 'Pas d’installation, mais garde la page en favori : elle s’ouvre quand même sans Internet.') +
      '</ul><p class="pad" id="installSlot"></p>';
  }
  function viewAbout() {
    var n = CARDS.filter(function (c) { return !c.ex; }).length, band = function (tint, title, body) { return '<section class="band about" style="--tint:' + tint + '"><h2><span>' + title + '</span></h2>' + body + '</section>'; };
    app.className = 'v-big v-about';
    app.innerHTML = topbar('À propos', { back: state.mode ? (isKid() ? '#petits' : '#conseils') : '#choix' }) +
      '<div class="hero"><p class="logo small"><span>Dessine</span> <span>ta foi</span></p>' +
      '<p class="lead">Une app pour apprendre à dessiner les idées de la Bible avec des dessins tout simples, à la façon des « sketchnotes » : des notes faites de petits dessins et de mots.</p></div>' +
      band('#ffe27a', 'Comment ça marche', '<ol class="steps3"><li><b>Choisis</b> un dessin, une leçon ou une histoire.</li><li><b>Regarde</b> le crayon le tracer, étape par étape.</li><li><b>Recopie</b>-le sur une vraie feuille, avec un feutre.</li></ol>') +
      band('#bcdcff', 'Ce qu’il y a dedans', '<ul class="facts"><li><b>' + n + '</b> dessins</li><li><b>' + LESSONS.length + '</b> leçons</li><li><b>' + DTF.STORIES.length + '</b> histoires</li><li><b>' + GAMES.length + '</b> jeux</li><li><b>' + Object.keys(DTF.STYLES || { a: 1, b: 1, c: 1, d: 1, e: 1 }).length + '</b> styles</li></ul>' +
        '<p class="pad">Deux entrées : « Je suis petit », avec des images et une voix, sans rien à lire, dès 4 ans. Et « Je sais lire », avec la recherche, les leçons, les jeux et les conseils.</p>') +
      band('#b8e6c9', 'L’avoir sans Internet', offlineHelp()) +
      '<div class="ctl2 center wrap">' + (CAN_SHARE ? '<button class="btn go" id="share" type="button">' + icon('share') + ' <span>Partager l’app</span></button>' : '') +
      '<a class="btn" href="#bienvenue">' + icon('replay') + ' Revoir la présentation</a></div>' +
      '<p class="fine">Cette app n’est pas une publication officielle des Témoins de Jéhovah, ni de jw.org.<br>Dessins originaux. Méthode inspirée des livres de sketchnote de Mike Rohde et de Sylvia Duckworth.</p>';
    installSlot();
  }

  /* ---------- Écran : les petits ---------- */
  function viewKids() {
    app.className = 'v-kids';
    var h = topbar('Dessine ta foi');
    h += '<div class="games four">' +
      '<a class="game" href="#mystere" style="--tint:#dccbff"><svg class="draw" viewBox="0 0 200 200" aria-hidden="true"><path d="M62 72 Q62 30 100 30 Q138 30 138 68 Q138 96 100 108 V130"/><path class="fill" d="M92 160 a8 8 0 1 1 16 0 a8 8 0 1 1 -16 0"/></svg><span>Devine !</span></a>' +
      '<a class="game" href="#histoire" style="--tint:#ffc9b5">' + thumb(BY['noe-4']) + '<span>Les histoires</span></a>' +
      '<a class="game" href="#forme" style="--tint:#b8e6c9">' + thumb({ steps: [{ p: DTF.SEEDS[0].p }] }) + '<span>Forme mystère</span></a>' +
      '<a class="game" href="#visage" style="--tint:#ffd0e4">' + thumb(BY['surpris']) + '<span>Visage surprise</span></a></div>';
    /* Une grande image par famille : chaque famille s'ouvre sur sa propre page, pour ne pas faire défiler 100 dessins. */
    h += '<div class="games fams">';
    CATS.forEach(function (k) {
      if (!kidList(k.id).length) return;
      h += '<a class="game" href="#p-' + k.id + '" style="--tint:' + k.tint + '">' + thumb(BY[k.icon]) + '<span>' + esc(k.n) + '</span></a>';
    });
    app.innerHTML = h + '</div>';
  }
  function kidList(id) { return visible(id).filter(function (c) { return c.kid; }); }
  function viewKidFamily(id) {
    var k = CAT[id], list = k ? kidList(id) : [];
    if (!list.length) { location.hash = '#petits'; return; }
    if (!isKid()) { location.hash = '#f-' + id; return; }
    app.className = 'v-kids';
    app.innerHTML = topbar(esc(k.n), { back: '#petits', style: 1 }) +
      '<section class="band" style="--tint:' + k.tint + '">' + grid(list, '#p-' + id, k.n, { big: 1 }) + '</section>';
    speak(k.n + '. Choisis un dessin.');
  }

  /* ---------- Onglet Dessins : chercher et parcourir ---------- */
  function search(q) {
    var toks = norm(q).split(/\s+/).filter(Boolean);
    if (!toks.length) return null;
    var out = [];
    CARDS.forEach(function (c) {
      if (c.hide) return;
      var names = norm(c.n).split(' '), words = (norm(c.k || '') + ' ' + norm(c.w || '') + ' ' + norm(c.r || '')).split(/\s+/), score = 0;
      for (var i = 0; i < toks.length; i++) {
        var t = toks[i], hit = 0;
        if (names.indexOf(t) >= 0) hit = 10;
        else if (names.some(function (w) { return w.indexOf(t) === 0; })) hit = 7;
        else if (words.indexOf(t) >= 0) hit = 5;
        else if (t.length > 2 && words.some(function (w) { return w.indexOf(t) === 0; })) hit = 3;
        if (!hit) return;
        score += hit;
      }
      out.push([score, c]);
    });
    return out.sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
  }
  var TRY = ['Jéhovah', 'Royaume', 'prière', 'foi', 'prêcher', 'paradis', 'Moïse', 'courir', 'joie', 'flèche'];

  /* Les livres de la Bible, dans l'ordre, avec leur abréviation */
  var BOOKS = [['Genèse', 'Gn'], ['Exode', 'Ex'], ['Lévitique', 'Lv'], ['Nombres', 'Nb'], ['Deutéronome', 'Dt'], ['Josué', 'Jos'], ['Juges', 'Jg'], ['Ruth', 'Ru'], ['1 Samuel', '1S'], ['2 Samuel', '2S'], ['1 Rois', '1R'], ['2 Rois', '2R'], ['1 Chroniques', '1Ch'], ['2 Chroniques', '2Ch'], ['Esdras', 'Esd'], ['Néhémie', 'Né'], ['Esther', 'Est'], ['Job', 'Jb'], ['Psaume', 'Ps'], ['Proverbes', 'Pr'], ['Ecclésiaste', 'Ec'], ['Isaïe', 'Is'], ['Jérémie', 'Jr'], ['Ézéchiel', 'Éz'], ['Daniel', 'Dn'], ['Jonas', 'Jon'], ['Michée', 'Mi'], ['Malachie', 'Ml'],
    ['Matthieu', 'Mt'], ['Marc', 'Mc'], ['Luc', 'Lc'], ['Jean', 'Jean'], ['Actes', 'Ac'], ['Romains', 'Rm'], ['1 Corinthiens', '1Co'], ['2 Corinthiens', '2Co'], ['Galates', 'Ga'], ['Éphésiens', 'Éph'], ['Philippiens', 'Php'], ['Colossiens', 'Col'], ['1 Thessaloniciens', '1Th'], ['2 Thessaloniciens', '2Th'], ['1 Timothée', '1Tm'], ['2 Timothée', '2Tm'], ['Hébreux', 'Hé'], ['Jacques', 'Jc'], ['1 Pierre', '1P'], ['2 Pierre', '2P'], ['1 Jean', '1J'], ['Révélation', 'Ré']];
  var GREEK = 28, SHELF;
  function shelve() {
  SHELF = BOOKS.map(function () { return []; });
  CARDS.forEach(function (c) {
    if (!c.r || c.hide) return;
    c.r.split(/\s*;\s*/).forEach(function (x) {
      var m = x.match(/^((?:\d )?\D+?)\s+(\d+)/); if (!m) return;
      var name = m[1].replace(/^Psaumes$/, 'Psaume');
      for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i][0] === name) { if (!SHELF[i].some(function (y) { return y[1] === c; })) SHELF[i].push([+m[2], c]); return; }
    });
  });
  SHELF.forEach(function (l) { l.sort(function (a, b) { return a[0] - b[0]; }); });
  DTF.SHELF = SHELF; DTF.BOOKS = BOOKS;
  }
  shelve();

  function familyRow(k) {
    var list = visible(k.id);
    return '<a class="row" href="#f-' + k.id + '" style="--tint:' + k.tint + '">' + thumb(BY[k.icon]) +
      '<div><h3>' + esc(k.n) + '</h3><p>' + esc(k.d) + '</p></div><em>' + list.length + '</em>' + icon('chev') + '</a>';
  }
  function bookGrid(from, to) {
    var h = '';
    for (var i = from; i < to; i++) if (SHELF[i].length) h += '<a class="bk" href="#b-' + i + '" aria-label="' + esc(BOOKS[i][0]) + ', ' + SHELF[i].length + ' dessins"><b>' + BOOKS[i][1] + '</b><span>' + esc(BOOKS[i][0]) + '</span><small>' + SHELF[i].length + '</small></a>';
    return '<div class="books">' + h + '</div>';
  }
  var LIBTAB = 'fam';
  function libraryBody() {
    var res = search(state.q), h = '';
    if (res) {
      if (!res.length) {
        return '<div class="empty"><h2>Pas encore de dessin pour « ' + esc(state.q) + ' »</h2>' +
          '<p>Invente-le. Prends un bonhomme et ajoute <b>le détail qui fait reconnaître</b> : un objet dans la main, un vêtement, un lieu. Puis écris le mot à côté.</p>' +
          grid(['bonhomme', 'bonhomme-etoile', 'content', 'cadre'].map(function (id) { return BY[id]; }), '#grands', 'Pour inventer') + '</div>';
      }
      return '<h2 class="count">' + res.length + ' dessin' + (res.length > 1 ? 's' : '') + ' pour « ' + esc(state.q) + ' »</h2>' + grid(res, '#grands', 'Recherche');
    }
    h += '<nav class="seg" aria-label="Façon de ranger les dessins">' + [['grands', 'fam', 'Familles'], ['bible', 'bible', 'Livres de la Bible'], ['favoris', 'fav', 'Préférés']].map(function (t) {
      return '<a href="#' + t[0] + '"' + (t[1] === LIBTAB ? ' aria-current="page"' : '') + '>' + t[2] + '</a>';
    }).join('') + '</nav>';
    if (LIBTAB === 'fam') {
      h += '<div class="rows">' + CATS.map(familyRow).join('') + '</div>';
      h += '<p class="try"><span>Ou cherche un mot :</span>' + TRY.map(function (w) { return '<button type="button" data-try="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</p>';
    } else if (LIBTAB === 'bible') {
      h += '<p class="lead left">Choisis un livre de la Bible : tu verras les dessins qui vont avec, dans l’ordre des chapitres.</p>' +
        '<section class="block"><h2>Écritures hébraïques et araméennes</h2>' + bookGrid(0, GREEK) + '</section>' +
        '<section class="block"><h2>Écritures grecques chrétiennes</h2>' + bookGrid(GREEK, BOOKS.length) + '</section>';
    } else {
      var favs = state.favs.map(function (id) { return BY[id]; }).filter(Boolean);
      h += favs.length ? grid(favs, '#favoris', 'Mes préférés') :
        '<div class="empty"><h2>Pas encore de préféré</h2><p>Ouvre un dessin, puis appuie sur l’étoile ' + icon('star') + ' en haut de l’écran. Il viendra se ranger ici.</p></div>';
    }
    return h;
  }
  function viewLibrary(tab) {
    LIBTAB = tab || 'fam';
    app.className = 'v-big';
    app.innerHTML = topbar('Dessins') +
      '<form class="find" id="find" role="search"><label for="q">' + icon('search') + '</label>' +
      '<input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Un mot : Moïse, courir, la paix…" value="' + esc(state.q) + '">' +
      '<button type="button" class="clr" id="clr" aria-label="Effacer la recherche"' + (state.q ? '' : ' hidden') + '>' + icon('close') + '</button></form>' +
      '<div id="results">' + libraryBody() + '</div>' + tabbar('grands');
    if (FOCUSQ) { FOCUSQ = false; var q = document.getElementById('q'); if (q) q.focus(); }
  }
  var FOCUSQ = false;
  function refreshResults() {
    var r = document.getElementById('results'); if (r) r.innerHTML = libraryBody();
    var c = document.getElementById('clr'); if (c) c.hidden = !state.q;
  }
  function viewFamily(id) {
    var k = CAT[id]; if (!k) { location.hash = '#grands'; return; }
    var list = visible(id);
    app.className = 'v-big';
    app.innerHTML = topbar(esc(k.n), { back: '#grands', style: 1 }) + '<p class="crumb">Dessins · Par famille · ' + list.length + ' dessins</p><p class="lead left">' + esc(k.d) + '</p>' +
      '<section class="band" style="--tint:' + k.tint + '">' + grid(list, '#f-' + id, k.n) + '</section>' + tabbar('grands');
  }
  function viewBook(i) {
    var bk = BOOKS[i]; if (!bk || !SHELF[i].length) { location.hash = '#bible'; return; }
    app.className = 'v-big';
    var list = SHELF[i].map(function (x) { return x[1]; });
    app.innerHTML = topbar(esc(bk[0]), { back: '#bible', style: 1 }) + '<p class="crumb">Dessins · Par livre de la Bible · ' + list.length + ' dessin' + (list.length > 1 ? 's' : '') + '</p>' +
      '<section class="band" style="--tint:#e4dcf7">' + grid(list, '#b-' + i, bk[0]) + '</section>' + tabbar('grands');
  }

  /* ---------- Onglet Accueil ---------- */
  function viewHome() {
    app.className = 'v-big';
    var next = -1; LESSONS.forEach(function (l, i) { if (next < 0 && !lessonDone(l)) next = i; });
    var pool = CARDS.filter(function (c) { return !c.hide && /^(idee|recit|perso|objet)$/.test(c.cat); });
    var dayN = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), day = pool[dayN % pool.length];
    var h = topbar('Dessine ta foi') +
      '<a class="find fake" href="#grands" id="goFind">' + icon('search') + '<span>Que veux-tu dessiner ?</span></a>';
    if (next >= 0) {
      var l = LESSONS[next], n = l.ids.filter(function (id) { return state.seen.indexOf(id) >= 0; }).length, fresh = !state.seen.length;
      h += '<section class="hello" style="--tint:#fff1b8"><div><small>' + (fresh ? 'Pour bien commencer' : 'Tu en es là') + '</small><h2>Leçon ' + (next + 1) + ' · ' + esc(l.n) + '</h2><p>' + esc(l.d) + '</p>' +
        '<div class="meter" aria-hidden="true"><i style="width:' + Math.round(100 * n / l.ids.length) + '%"></i></div><p class="tiny">' + n + ' sur ' + l.ids.length + ' dessins faits · leçon ' + (next + 1) + ' sur ' + LESSONS.length + '</p>' +
        '<a class="btn go big" href="#l-' + (next + 1) + '">' + icon('next') + (fresh ? ' Commencer' : ' Continuer') + '</a></div>' +
        '<div class="pics">' + l.ids.slice(0, 2).map(function (id) { return thumb(BY[id]); }).join('') + '</div></section>';
    } else {
      h += '<section class="hello" style="--tint:#b8e6c9"><div><small>Bravo</small><h2>Tu as fait toutes les leçons</h2><p>Continue avec les familles de dessins, ou refais une leçon sans regarder le modèle.</p><a class="btn go big" href="#grands">' + icon('grid') + ' Voir les dessins</a></div></section>';
    }
    h += '<section class="block"><h2>Le dessin du jour</h2><a class="today" href="#c-' + day.id + '" style="--tint:' + tintOf(day) + '">' + thumb(day) +
      '<div><h3>' + esc(day.n) + '</h3><p>' + esc(day.m || day.tip || '') + '</p>' + (day.r ? '<small>' + esc(day.r) + '</small>' : '') + '</div>' + icon('chev') + '</a></section>';
    var last = BY[state.last];
    if (last && last !== day && last.cat !== 'histoire') h += '<section class="block"><h2>Reprendre</h2><a class="today" href="#c-' + last.id + '" style="--tint:' + tintOf(last) + '">' + thumb(last) +
      '<div><h3>' + esc(last.n) + '</h3><p>Le dernier dessin que tu as ouvert.</p></div>' + icon('chev') + '</a></section>';
    var favs = state.favs.map(function (id) { return BY[id]; }).filter(Boolean);
    if (favs.length) h += '<section class="block"><h2>Mes préférés</h2>' + grid(favs.slice(0, 6), '#favoris', 'Mes préférés') +
      (favs.length > 6 ? '<p><a class="btn" href="#favoris">Voir mes ' + favs.length + ' préférés ' + icon('next') + '</a></p>' : '') + '</section>';
    h += '<section class="block"><h2>Les familles de dessins</h2><div class="famchips">' + CATS.map(function (k) {
      return '<a class="fchip" href="#f-' + k.id + '" style="--tint:' + k.tint + '">' + thumb(BY[k.icon]) + '<span>' + esc(k.n) + '</span><em>' + visible(k.id).length + '</em></a>';
    }).join('') + '</div></section>';
    h += '<section class="block"><h2>Le style des dessins</h2>' + stylePicker(true) + '</section>';
    var g = GAMES[dayN % GAMES.length];
    h += '<section class="block"><h2>Le jeu du jour</h2><a class="gcard" href="#' + g[0] + '" style="--tint:' + g[2] + '"><i>' + icon(g[1]) + '</i><div><h3>' + g[3] + '</h3><p>' + g[4] + '</p><small>' + g[5] + '</small></div>' + icon('next') + '</a></section>' +
      '<p class="foot" id="installSlot"></p>';
    app.innerHTML = h + tabbar('accueil');
    installSlot();
  }

  /* ---------- Onglet Apprendre : le parcours ---------- */
  function lessonDone(l) { return l.ids.every(function (id) { return state.seen.indexOf(id) >= 0; }); }
  function viewLearn() {
    app.className = 'v-big';
    var next = -1; LESSONS.forEach(function (l, i) { if (next < 0 && !lessonDone(l)) next = i; });
    var h = topbar('Apprendre pas à pas') +
      '<p class="lead left">' + LESSONS.length + ' petites leçons, dans l’ordre. Chacune prend environ dix minutes. Prends une feuille et un feutre noir, et dessine en même temps que le crayon.</p><ol class="trail">';
    LESSONS.forEach(function (l, i) {
      var done = lessonDone(l), n = l.ids.filter(function (id) { return state.seen.indexOf(id) >= 0; }).length;
      h += '<li class="' + (done ? 'done' : i === next ? 'here' : '') + '"><a href="#l-' + (i + 1) + '">' +
        '<b class="num">' + (done ? icon('check') : i + 1) + '</b>' +
        '<div class="txt"><h3>' + esc(l.n) + '</h3><p>' + esc(l.d) + '</p>' +
        '<small>' + (done ? 'Déjà fait. Tu peux la refaire.' : n ? n + ' sur ' + l.ids.length + ' dessins déjà faits' : l.ids.length + ' dessins') + (i === next ? ' <i>Tu en es là</i>' : '') + '</small></div>' +
        '<div class="pics">' + l.ids.slice(0, 2).map(function (id) { return thumb(BY[id]); }).join('') + '</div></a></li>';
    });
    app.innerHTML = h + '</ol>' + tabbar('apprendre');
  }
  function viewLesson(n) {
    var l = LESSONS[n - 1]; if (!l) { location.hash = '#apprendre'; return; }
    app.className = 'v-big';
    var list = l.ids.map(function (id) { return BY[id]; });
    var first = l.ids.filter(function (id) { return state.seen.indexOf(id) < 0; })[0] || l.ids[0];
    var vary = l.ids.some(function (id) { return VARY[id]; });
    app.innerHTML = topbar('Leçon ' + n, { back: '#apprendre', style: vary }) +
      '<div class="lessonHead"><h2>' + esc(l.n) + '</h2><p>' + esc(l.d) + '</p>' +
      '<a class="btn go big" id="startLesson" href="#c-' + first + '" data-id="' + first + '">' + icon('finger') + (first === l.ids[0] ? ' Commencer' : ' Continuer') + '</a></div>' +
      (l.link ? '<p class="stLink"><a href="' + l.link[0] + '">' + icon(l.link[2] || 'brush') + ' ' + esc(l.link[1]) + '</a></p>' : '') +
      (vary ? '' : '<p class="stLink"><span>' + icon('brush') + ' Ces dessins sont les mêmes dans tous les styles.</span></p>') +
      '<section class="band" style="--tint:#e9eef7"><h2><span>Les dessins de cette leçon</span></h2>' +
      grid(list, '#l-' + n, 'Leçon ' + n, { seen: 1, id: 'lessonGrid' }) + '</section>' +
      (l.go ? '<p class="note"><b>À toi, sans modèle</b>' + esc(l.go) + '</p>' : '') +
      (n < LESSONS.length ? '<p class="foot"><a class="btn" href="#l-' + (n + 1) + '">Leçon suivante : ' + esc(LESSONS[n].n) + ' ' + icon('next') + '</a></p>' : '') + tabbar('apprendre');
  }

  /* ---------- Onglet Jouer ---------- */
  var GAMES = [
    ['mystere', 'help', '#dccbff', 'Dessin mystère', 'Le crayon dessine lentement. Devine ce que c’est avant la fin !', 'Seul ou à plusieurs, dès 4 ans'],
    ['defi', 'clock', '#ffe27a', 'Chrono', 'Un mot s’affiche. Tu as vingt secondes pour le dessiner, sans modèle.', 'Pour apprendre à aller à l’essentiel'],
    ['visage', 'people', '#ffd0e4', 'Visage surprise', 'Des yeux, des sourcils et une bouche tirés au hasard. À toi de dire ce qu’il ressent.', 'Aucune mauvaise réponse'],
    ['forme', 'dice', '#b8e6c9', 'Forme mystère', 'Une forme au hasard. À toi de la transformer en dessin.', 'Aucune mauvaise réponse'],
    ['histoire', 'path', '#ffc9b5', 'Une histoire en 4 cases', 'Noé, Joseph, Ruth, David, Esther, Zachée… Dix-sept histoires, case après case, comme une petite bande dessinée.', 'Plie ta feuille en quatre']
  ];
  function viewPlay() {
    app.className = 'v-big';
    app.innerHTML = topbar('Jouer') + '<p class="lead left">Cinq jeux pour s’entraîner sans y penser. Ici, pas de points et pas de perdant.</p><div class="plays">' +
      GAMES.map(function (g) {
        return '<a class="gcard" href="#' + g[0] + '" style="--tint:' + g[2] + '"><i>' + icon(g[1]) + '</i><div><h3>' + g[3] + '</h3><p>' + g[4] + '</p><small>' + g[5] + '</small></div>' + icon('next') + '</a>';
      }).join('') + '</div>' + tabbar('jouer');
  }

  /* ---------- Onglet Conseils ---------- */
  function viewTips() {
    app.className = 'v-big v-rules';
    var li = function (r) {
      var c = typeof r[2] === 'string' ? BY[r[2]] : null;
      var pic = c ? '<a class="rpic" href="#c-' + c.id + '" aria-label="Voir le dessin : ' + esc(c.n) + '">' + thumb(c) + '</a>' : r[2] ? '<span class="rpic">' + thumb({ steps: [{ p: r[2] }] }) + '</span>' : '';
      return '<li>' + pic + '<div><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p></div></li>';
    };
    var sec = function (tint, title, sub, body, open) {
      return '<details class="band fold" style="--tint:' + tint + '"' + (open ? ' open' : '') + '><summary><h2><span>' + title + '</span></h2><p>' + sub + '</p></summary>' + body + '</details>';
    };
    app.innerHTML = topbar('Conseils') +
      '<p class="lead left">Un sketchnote, ce sont des notes faites de petits dessins et de mots. Le but n’est pas de faire beau : c’est de comprendre et de se souvenir.</p>' +
      sec('#ffe27a', 'Les règles d’or', 'Les idées simples à garder en tête, tirées des livres de sketchnote.', '<ol class="rules">' + DTF.RULES.map(li).join('') + '</ol>', 1) +
      sec('#bcdcff', 'Pendant un discours', 'Comment dessiner pendant qu’on écoute, sans se perdre.', '<ol class="rules">' + DTF.LIVE.map(li).join('') + '</ol>') +
      sec('#b8e6c9', 'Le matériel', 'Presque rien.', '<ol class="rules">' + DTF.GEAR.map(li).join('') + '</ol>') +
      sec('#ffd0e4', 'Avec un jeune enfant', 'Pour les parents et les grands frères et sœurs.', '<ol class="rules">' + DTF.PARENTS.map(li).join('') + '</ol>') +
      sec('#dccbff', 'Où s’en servir', 'Sept occasions de sortir ton feutre.', '<ol class="rules">' + DTF.WHERE.map(li).join('') + '</ol>') +
      sec('#fff1b8', 'Quand ça coince', 'Ce qu’on se dit tous un jour, et quoi répondre.', '<ol class="rules">' + DTF.STUCK.map(li).join('') + '</ol>') +
      sec('#ffc9b5', 'Jeux sans écran', 'À deux ou à plusieurs, avec juste du papier. Tirés du livre de Sylvia Duckworth.', '<ol class="rules">' + DTF.OFFLINE.map(li).join('') + '</ol>') +
      sec('#d9e2ef', 'Garder l’app sur son appareil', 'Pour l’ouvrir sans Internet.',
        offlineHelp()) +
      '<p class="stLink center"><a href="#apropos">' + icon('info') + ' À propos de l’app · Partager</a></p>' +
      tabbar('conseils');
    installSlot();
  }

  /* ---------- Écran : une carte, trait après trait ---------- */
  var P = null; /* la carte ouverte */
  function viewCard(id) {
    var c = BY[id]; if (!c) { location.hash = homeHash(); return; }
    var kid = isKid(), story = c.cat === 'histoire';
    if (SEQ && SEQ.ids.indexOf(id) < 0) SEQ = null;
    var ST = story ? storyOf(id) : null;
    if (!SEQ && ST) SEQ = { ids: ST.ids, back: '#h-' + ST.id, label: ST.n };
    var pos = SEQ ? SEQ.ids.indexOf(id) : -1;
    P = { c: c, i: 0, done: false, ink: false, pos: pos, strokes: [] };
    if (state.last !== c.id) { state.last = c.id; save(); }
    app.className = 'v-card' + (kid ? ' kid' : '');
    var fav = state.favs.indexOf(c.id) >= 0, back = SEQ ? SEQ.back : homeHash();
    var crumb = SEQ ? esc(SEQ.label) + ' · ' + (pos + 1) + ' sur ' + SEQ.ids.length : (CAT[c.cat] ? esc(CAT[c.cat].n) : '');
    app.innerHTML = topbar(esc(ST ? ST.n : c.n), { back: back,
      extra: (!kid && !story ? '<button class="rb" id="fav" type="button" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Retirer de mes préférés' : 'Ajouter à mes préférés') + '">' + icon('star') + '</button>' : '') }) +
      (kid ? '' : '<p class="crumb">' + crumb + '</p>') +
      '<div class="stage">' +
        '<div class="paper" style="--tint:' + tintOf(c) + '"><svg class="draw live" id="cv" viewBox="0 0 200 200" role="img" aria-label="' + esc(c.n) + '"></svg><canvas id="ink" hidden></canvas>' +
          '<div class="tools"><button class="rb sm" id="inkBtn" type="button" aria-pressed="false" aria-label="Dessiner avec le doigt sur l’écran">' + icon('finger') + '</button>' +
          '<button class="rb sm" id="undo" type="button" hidden aria-label="Annuler mon dernier trait">' + icon('undo') + '</button>' +
          '<button class="rb sm" id="wipe" type="button" hidden aria-label="Effacer tout mon dessin">' + icon('erase') + '</button></div></div>' +
        '<div class="side">' +
          '<div class="prog"><span id="count"></span><div class="dots" id="dots" aria-hidden="true"></div></div>' +
          '<p class="say" id="say" aria-live="polite"></p>' +
          '<div class="ctl">' +
            '<button class="cb" id="prev" type="button" aria-label="Trait d’avant"><i class="rb xl">' + icon('prev') + '</i><span>Avant</span></button>' +
            '<button class="cb" id="again" type="button" aria-label="Revoir et réécouter"><i class="rb xl">' + icon(CAN_SPEAK ? 'sound' : 'replay') + '</i><span>' + (CAN_SPEAK ? 'Écouter' : 'Revoir') + '</span></button>' +
            '<button class="cb" id="next" type="button" aria-label="Trait suivant"><i class="rb xl go">' + icon('next') + '</i><span id="nextLbl">Suivant</span></button>' +
          '</div>' +
          '<div class="hint" id="hint"><b>Comment lire le modèle</b><span><i class="sw red"></i>En rouge : le trait à faire maintenant. Il se redessine tout seul.</span><span><i class="sw ink"></i>En noir : ce que tu as déjà fait.</span><span><i class="sw gh"></i>En gris clair : ce qui viendra après.</span>' +
            (c.base ? '<span><i class="sw sheet"></i>En jaune clair : ta feuille. Tu ne la dessines pas, tu dessines dessus.</span>' : '') + '</div>' +
          '<div id="more"></div>' +
          (VARY[id] ? '<p class="stLink"><a href="#style">' + icon('brush') + ' Style : ' + esc(styleName()) + ' · changer</a></p>'
            : '<p class="stLink"><span>' + icon('brush') + ' Ce dessin est le même dans tous les styles.</span></p>') +
        '</div>' +
      '</div>';
    P.d = mount(document.getElementById('cv'), c.steps, { slow: kid, ghost: true, base: baseSVG(c) });
    stepTo(0, true);
  }
  function stepTo(i, first) {
    var c = P.c, n = c.steps.length, kid = isKid();
    P.done = i >= n; P.i = Math.max(0, Math.min(i, n - 1));
    var dots = ''; for (var k = 0; k < n; k++) dots += '<i class="' + (P.done || k < P.i ? 'on' : k === P.i ? 'cur' : '') + '"></i>';
    document.getElementById('dots').innerHTML = dots;
    document.getElementById('count').textContent = P.done ? 'Terminé' : 'Étape ' + (P.i + 1) + ' sur ' + n;
    document.getElementById('prev').disabled = !P.done && P.i === 0;
    var say = document.getElementById('say'), more = document.getElementById('more'), next = document.getElementById('next'), hint = document.getElementById('hint');
    hint.hidden = kid || P.done || !(first || P.i === 0);
    document.querySelector('.side .ctl').hidden = kid && P.done;
    if (!P.done) {
      say.textContent = nb(c.steps[P.i].t); next.hidden = false;
      more.innerHTML = !kid && P.i === 0 && /^(page|outil)$/.test(c.cat) && (c.m || c.tip) ? '<p class="note"><b>À quoi ça sert</b>' + esc(c.m || c.tip) + '</p>' : '';
      document.getElementById('nextLbl').textContent = P.i === n - 1 ? 'J’ai fini' : 'Suivant';
      next.setAttribute('aria-label', P.i === n - 1 ? 'J’ai fini' : 'Trait suivant');
      P.d.show(P.i, true);
      speak((first ? c.n + '. ' : '') + c.steps[P.i].t);
      return;
    }
    P.d.showAll(); next.hidden = true;
    if (state.seen.indexOf(c.id) < 0) { state.seen.push(c.id); save(); }
    var story = c.cat === 'histoire', h = '';
    var nextId = SEQ && P.pos >= 0 && P.pos < SEQ.ids.length - 1 ? SEQ.ids[P.pos + 1] : '';
    say.textContent = nb(story ? c.m : kid ? 'Bravo ! Tu peux le colorier.' : 'Voilà. Refais-le deux fois sans regarder : au troisième essai, il sera à toi.');
    if (kid) {
      h = '<div class="ctl2 center kidEnd"><button class="rb xl" id="redo" type="button" aria-label="Recommencer le dessin au début">' + icon('replay') + '</button>' +
        (nextId ? '<a class="rb xl go" href="#c-' + nextId + '" aria-label="Dessin suivant">' + icon('next') + '</a>' : '') +
        '<a class="rb xl' + (nextId ? '' : ' go') + '" href="' + (SEQ ? SEQ.back : '#petits') + '" aria-label="Choisir un autre dessin">' + icon('home') + '</a></div>';
    } else {
      if (c.w) h += '<p class="note"><b>Écris le mot à côté</b><span class="word">' + esc(c.w) + '</span></p>';
      if (c.m && !story) h += '<p class="note"><b>Ce que ça veut dire</b>' + esc(c.m) + '</p>';
      if (c.tip && !(c.cat === 'outil' && !c.m)) h += '<p class="note"><b>L’astuce</b>' + esc(c.tip) + '</p>';
      if (c.r) h += '<p class="note"><b>À lire dans ta Bible</b>' + esc(c.r) + '</p>';
      h = '<div class="ctl2">' + (nextId ? '<a class="btn go" href="#c-' + nextId + '">' + (story ? 'Case suivante' : 'Suivant : ' + esc(BY[nextId].n)) + ' ' + icon('next') + '</a>' : '') +
        '<a class="btn" href="' + (SEQ ? SEQ.back : homeHash()) + '">' + (SEQ ? 'Retour : ' + esc(SEQ.label) : 'Retour aux dessins') + '</a></div>' + h;
    }
    more.innerHTML = h;
    confetti(document.querySelector('.paper'));
    speak(say.textContent);
  }

  /* Dessiner avec le doigt, par-dessus le modèle */
  function inkToggle() {
    var cv = document.getElementById('ink'), on = !P.ink, paper = cv.parentNode;
    P.ink = on; cv.hidden = !on; paper.classList.toggle('inking', on);
    document.getElementById('inkBtn').setAttribute('aria-pressed', String(on));
    document.getElementById('wipe').hidden = !on; document.getElementById('undo').hidden = !on;
    if (!on) return;
    inkFit();
    var cur = null;
    var at = function (e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    cv.onpointerdown = function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} cur = [at(e)]; P.strokes.push(cur); inkDraw(); e.preventDefault(); };
    cv.onpointermove = function (e) { if (!cur) return; cur.push(at(e)); inkSeg(cur, cur.length - 2); };
    cv.onpointerup = cv.onpointercancel = function () { cur = null; };
  }
  /* Les traits sont gardés en proportions de la feuille : ils survivent à un changement de taille. */
  function inkCtx() {
    var cv = document.getElementById('ink'); if (!cv) return null;
    var dpr = window.devicePixelRatio || 1, w = cv.width / dpr, ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle = '#2a6fdb'; ctx.lineWidth = Math.max(4, w / 60);
    return { ctx: ctx, w: w, h: cv.height / dpr };
  }
  function inkSeg(st, k, c) {
    c = c || inkCtx(); if (!c) return;
    var a = st[k], b = st[k + 1] || a;
    if (st.length === 1) { c.ctx.beginPath(); c.ctx.arc(a[0] * c.w, a[1] * c.h, c.ctx.lineWidth / 2, 0, 7); c.ctx.fill(); return; }
    c.ctx.beginPath(); c.ctx.moveTo(a[0] * c.w, a[1] * c.h); c.ctx.lineTo(b[0] * c.w, b[1] * c.h); c.ctx.stroke();
  }
  function inkDraw() {
    var c = inkCtx(); if (!c) return;
    c.ctx.clearRect(0, 0, c.w, c.h);
    P.strokes.forEach(function (st) { if (st.length === 1) inkSeg(st, 0, c); for (var k = 0; k < st.length - 1; k++) inkSeg(st, k, c); });
  }
  function inkFit() {
    var cv = document.getElementById('ink'); if (!cv || cv.hidden) return;
    var r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    inkDraw();
  }
  window.addEventListener('resize', function () { if (P && P.ink) inkFit(); });
  function inkWipe() { P.strokes = []; inkDraw(); }
  function inkUndo() { P.strokes.pop(); inkDraw(); }

  /* ---------- Jeu : le dessin mystère ---------- */
  var M = null;
  function gameBack() { return isKid() ? '#petits' : '#jouer'; }
  function viewMystery() {
    var kid = isKid();
    var pool = CARDS.filter(function (c) { return !c.hide && !c.ex && (c.cat === 'objet' || c.cat === 'perso' || c.cat === 'action') && (!kid || c.kid); });
    var c = bag('mystere' + (kid ? 'K' : ''), pool); M = { c: c, open: false };
    app.className = 'v-card play' + (kid ? ' kid' : '');
    app.innerHTML = topbar('Dessin mystère', { back: gameBack() }) +
      '<div class="stage"><div class="paper" style="--tint:#dccbff"><svg class="draw live" id="cv" viewBox="0 0 200 200" role="img" aria-label="Un dessin mystère"></svg></div>' +
      '<div class="side"><p class="say" id="say">Regarde bien. Qu’est-ce que c’est ?</p>' +
      (kid ? '' : '<p class="hint">Dis ta réponse à voix haute, puis vérifie.</p>') +
      '<div class="ctl"><button class="btn go big" id="reveal" type="button">' + icon('eye') + ' J’ai trouvé !</button></div><div id="more"></div></div></div>';
    M.d = mount(document.getElementById('cv'), c.steps, { slow: true });
    M.d.playAll();
    speak('Regarde bien. Qu’est-ce que c’est ?');
  }
  function mysteryReveal() {
    if (M.open) return; M.open = true;
    M.d.showAll();
    document.getElementById('say').innerHTML = 'C’était : <b class="word">' + esc(M.c.n) + '</b>';
    document.getElementById('reveal').hidden = true;
    var hi = document.querySelector('.side .hint'); if (hi) hi.hidden = true;
    SEQ = null;
    document.getElementById('more').innerHTML = '<div class="ctl2"><button class="btn go" id="another" type="button">' + icon('dice') + ' Encore un</button><a class="btn" href="#c-' + M.c.id + '">' + icon('finger') + ' Apprendre à le dessiner</a></div>';
    confetti(document.querySelector('.paper'));
    speak('C’était : ' + M.c.n + ' !');
  }

  /* ---------- Jeu : la forme mystère ---------- */
  var F = null;
  function viewSeed() {
    var s = bag('forme', DTF.SEEDS); F = s;
    app.className = 'v-card play' + (isKid() ? ' kid' : '');
    app.innerHTML = topbar('Forme mystère', { back: gameBack() }) +
      '<div class="stage"><div class="paper" style="--tint:#b8e6c9"><svg class="draw live" id="cv" viewBox="0 0 200 200" role="img" aria-label="' + esc(s.n) + '"></svg></div>' +
      '<div class="side"><p class="say" id="say">Voici ' + esc(s.n) + '. Recopie cette forme, puis transforme-la en dessin.</p>' +
      '<p class="note"><b>Aucune mauvaise réponse</b>Un animal, un objet, un visage : ce que tu veux. Puis montre-le à quelqu’un et laisse-le deviner.</p>' +
      '<div class="ctl2"><button class="btn go" id="another" type="button">' + icon('dice') + ' Une autre forme</button></div></div></div>';
    mount(document.getElementById('cv'), [{ p: s.p }], { slow: true }).show(0, true);
    speak('Voici ' + s.n + '. Recopie cette forme, puis transforme-la en dessin.');
  }

  /* ---------- Jeu : le visage surprise ---------- */
  function viewFace() {
    var F2 = DTF.FACE, n = 0, k = function (o) { return o[bag('visage' + (n++), Object.keys(o))]; };
    var steps = [{ p: [DTF.draw.C(100, 100, 62)] }, { p: k(F2.EYES) }, { p: k(F2.BROW) }, { p: k(F2.MOUTH) }];
    var ex = k(F2.EXTRA); if (ex.length) steps.push({ p: ex });
    app.className = 'v-card play' + (isKid() ? ' kid' : '');
    app.innerHTML = topbar('Visage surprise', { back: gameBack() }) +
      '<div class="stage"><div class="paper" style="--tint:#ffd0e4"><svg class="draw live" id="cv" viewBox="0 0 200 200" role="img" aria-label="Un visage tiré au hasard"></svg></div>' +
      '<div class="side"><p class="say" id="say">Comment se sent-il ? Donne un nom à son émotion.</p>' +
      (isKid() ? '' : '<p class="note"><b>Aucune mauvaise réponse</b>Recopie ce visage, écris le mot à côté, puis raconte : que lui est-il arrivé ? À quel personnage de la Bible te fait-il penser ?</p>') +
      '<div class="ctl2"><button class="btn go" id="another" type="button">' + icon('dice') + ' Un autre visage</button></div></div></div>';
    mount(document.getElementById('cv'), steps, { slow: true }).playAll();
    speak('Comment se sent-il ?');
  }

  /* ---------- Jeu : le chrono ---------- */
  var T = null;
  function viewTimer() {
    var pool = CARDS.filter(function (c) { return !c.hide && !c.ex && ['perso', 'idee', 'action', 'emo', 'objet'].indexOf(c.cat) >= 0; });
    if (T && T.timer) clearInterval(T.timer);
    var c = bag('defi', pool); T = { c: c, timer: 0 };
    app.className = 'v-card play';
    app.innerHTML = topbar('Chrono', { back: '#jouer' }) +
      '<div class="stage"><div class="paper" style="--tint:#ffe27a"><div class="ring" id="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="arc" pathLength="1"/></svg><b id="secs">' + state.secs + '</b></div>' +
      '<svg class="draw live" id="cv" viewBox="0 0 200 200" hidden></svg></div>' +
      '<div class="side"><p class="say">Dessine vite, sans modèle :</p><p class="bigword" id="word">' + esc(c.n) + '</p>' +
      '<div class="chips" id="durs"><span>Durée :</span>' + [20, 40, 60].map(function (s) { return '<button type="button" data-secs="' + s + '" aria-pressed="' + (state.secs === s) + '">' + s + ' secondes</button>'; }).join('') + '</div>' +
      '<div class="ctl"><button class="btn go big" id="start" type="button">C’est parti</button></div>' +
      '<p class="note" id="tnote"><b>Pourquoi si vite ?</b>Pour ne pas chercher à faire beau. En vingt secondes, tu ne gardes que l’essentiel.</p><div id="more"></div></div></div>';
  }
  function timerStart() {
    var left = state.secs, total = state.secs, arc = document.getElementById('arc'), secs = document.getElementById('secs');
    document.getElementById('start').hidden = true; document.getElementById('durs').hidden = true;
    arc.style.transition = 'stroke-dashoffset ' + total + 's linear'; arc.getBoundingClientRect(); arc.style.strokeDashoffset = '1';
    speak(T.c.n);
    T.timer = setInterval(function () {
      left--; if (secs) secs.textContent = Math.max(0, left);
      if (left > 0) return;
      clearInterval(T.timer); T.timer = 0;
      if (!document.getElementById('ring')) return;
      document.getElementById('ring').hidden = true;
      var cv = document.getElementById('cv'); cv.hidden = false;
      mount(cv, T.c.steps, {}).playAll();
      SEQ = null;
      document.getElementById('tnote').innerHTML = '<b>Pose ton feutre</b>Voici une façon de le dessiner. Ce n’est pas la seule : compare, et garde ce qui te plaît dans le tien.';
      document.getElementById('more').innerHTML = '<div class="ctl2"><button class="btn go" id="another" type="button">' + icon('dice') + ' Un autre mot</button><a class="btn" href="#c-' + T.c.id + '">Voir les étapes</a></div>';
      speak('Pose ton feutre.');
    }, 1000);
  }

  /* ---------- Les histoires en quatre cases ---------- */
  function storyOf(cardId) { return DTF.STORIES.filter(function (s) { return s.ids.indexOf(cardId) >= 0; })[0] || null; }
  function viewStories() {
    var kid = isKid();
    app.className = 'v-story' + (kid ? ' kid' : '');
    SEQ = null;
    app.innerHTML = topbar('Les histoires', { back: gameBack(), style: 1 }) +
      (kid ? '' : '<p class="lead left">Une histoire en quatre cases, comme une petite bande dessinée. Choisis-en une.</p>') +
      '<div class="games stories">' + DTF.STORIES.map(function (s) {
        return '<a class="game" href="#h-' + s.id + '" style="--tint:' + s.tint + '">' + thumb(BY[s.ids[s.ids.length - 1]]) + '<span>' + esc(s.n) + '</span></a>';
      }).join('') + '</div>';
    if (kid) speak('Choisis une histoire.');
  }
  function viewStory(sid) {
    var st = DTF.STORIES.filter(function (s) { return s.id === sid; })[0];
    if (!st) { location.hash = '#histoire'; return; }
    var kid = isKid(), cases = st.ids.map(function (id) { return BY[id]; });
    app.className = 'v-story' + (kid ? ' kid' : '');
    SEQ = null;
    app.innerHTML = topbar(esc(st.n), { back: '#histoire', style: 1 }) +
      (kid ? '' : '<p class="lead left">Une histoire en quatre cases. Plie ta feuille en quatre, puis dessine une case après l’autre. Le récit est dans ' + esc(st.r) + '.</p>') +
      '<div class="strip">' + cases.map(function (c, i) { return '<a class="case" href="#c-' + c.id + '"><b>' + (i + 1) + '</b>' + thumb(c) + '<p>' + esc(c.m) + '</p></a>'; }).join('') + '</div>' +
      '<div class="ctl2 center"><a class="btn go big" href="#c-' + st.ids[0] + '">' + icon('finger') + ' Commencer</a></div>' +
      (kid ? '' : '<p class="note"><b>Pour aller plus loin</b>' + esc(st.more) + '</p>');
    if (kid) speak(st.n + '. Appuie sur le bouton bleu pour commencer.');
  }

  /* ---------- Installation ---------- */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; installSlot(); });
  function installSlot() {
    var s = document.getElementById('installSlot'); if (!s) return;
    s.innerHTML = deferred ? '<button class="btn" id="install" type="button">' + icon('install') + ' Installer sur cet appareil</button>' : '';
  }

  /* ---------- Les clics ---------- */
  document.addEventListener('click', function (ev) {
    /* Un dessin ouvert depuis une liste : on retient la liste, pour passer au suivant. */
    if (ev.target.closest('#goFind')) FOCUSQ = true;
    var a = ev.target.closest('a[data-id]');
    if (a) {
      var host = a.closest('[data-seq-back]') || (a.id === 'startLesson' ? document.getElementById('lessonGrid') : null);
      SEQ = host ? { ids: [].map.call(host.querySelectorAll('a[data-id]'), function (x) { return x.dataset.id; }), back: host.dataset.seqBack, label: host.dataset.seqLabel } : null;
      return;
    }
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.mode) {
      state.mode = b.dataset.mode; save();
      var go = WANT; WANT = '';
      if (go && /^(c-|l-|f-|b-|h-|p-)|^(mystere|forme|visage|histoire)$/.test(go) && !(isKid() && /^(l-|f-|b-)/.test(go))) { if (location.hash === '#' + go) route(); else location.hash = '#' + go; }
      else { location.hash = isKid() ? '#petits' : '#accueil'; speak(isKid() ? 'Choisis un dessin.' : ''); }
      return;
    }
    if (b.dataset.style) { applyStyle(b.dataset.style); save(); route(true); speak(styleName()); return; }
    if (b.dataset.shade) { state.shadow = b.dataset.shade === '1'; applyStyle(state.style); save(); route(true); return; }
    if (b.dataset.try) { window.scrollTo(0, 0); state.q = b.dataset.try; var q0 = document.getElementById('q'); if (q0) q0.value = state.q; refreshResults(); return; }
    if (b.dataset.secs) { state.secs = +b.dataset.secs; save(); document.getElementById('secs').textContent = state.secs; [].forEach.call(b.parentNode.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); return; }
    switch (b.id) {
      case 'snd': state.sound = !soundOn(); save(); if (!state.sound) hush(); b.setAttribute('aria-pressed', String(state.sound)); b.innerHTML = icon(state.sound ? 'sound' : 'mute'); if (state.sound) speak('La voix est allumée.'); break;
      case 'clr': state.q = ''; document.getElementById('q').value = ''; refreshResults(); document.getElementById('q').focus(); break;
      case 'next': stepTo(P.i + 1); break;
      case 'prev': stepTo(P.done ? P.c.steps.length - 1 : P.i - 1); break;
      case 'again': if (P.done) { P.d.playAll(); speak(P.c.n, true); } else { P.d.show(P.i, true); speak(P.c.steps[P.i].t, true); } break;
      case 'redo': stepTo(0, true); break;
      case 'wNext': if (WI >= welcomeSlides().length - 1) welcomeDone(); else { WI++; viewWelcome(); window.scrollTo(0, 0); } break;
      case 'wPrev': WI--; viewWelcome(); break;
      case 'wSkip': welcomeDone(); break;
      case 'share':
        var url = location.href.split('#')[0], txt = 'Une app pour apprendre à dessiner les idées de la Bible, un trait après l’autre.';
        if (navigator.share) navigator.share({ title: 'Dessine ta foi', text: txt, url: url }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { b.querySelector('span').textContent = 'Lien copié'; });
        break;
      case 'fav': var k = state.favs.indexOf(P.c.id); if (k >= 0) state.favs.splice(k, 1); else state.favs.unshift(P.c.id); save(); b.setAttribute('aria-pressed', String(k < 0)); break;
      case 'inkBtn': inkToggle(); break;
      case 'wipe': inkWipe(); break;
      case 'undo': inkUndo(); break;
      case 'reveal': mysteryReveal(); break;
      case 'another': route(true); break;
      case 'start': timerStart(); break;
      case 'install': if (deferred) { deferred.prompt(); deferred = null; installSlot(); } break;
    }
  });
  document.addEventListener('input', function (ev) {
    if (ev.target.id !== 'q') return;
    state.q = ev.target.value; refreshResults();
  });
  document.addEventListener('submit', function (ev) { ev.preventDefault(); var q = document.getElementById('q'); if (q) q.blur(); });
  document.addEventListener('keydown', function (ev) {
    if (!P || !/^#c-/.test(location.hash) || /input|textarea/i.test(ev.target.tagName)) return;
    if (ev.key === 'ArrowRight' && !P.done) stepTo(P.i + 1);
    if (ev.key === 'ArrowLeft') stepTo(P.done ? P.c.steps.length - 1 : P.i - 1);
  });

  /* ---------- Quel écran montrer ---------- */
  var WANT = '', SCROLL = {}, HERE = '';
  var TITLES = { bienvenue: '', choix: '', petits: '', accueil: '', style: 'Le style des dessins', grands: 'Dessins', bible: 'Par livre de la Bible', favoris: 'Mes préférés', apprendre: 'Apprendre', jouer: 'Jouer', conseils: 'Conseils' };
  window.addEventListener('scroll', function () { if (HERE) SCROLL[HERE] = window.scrollY; }, { passive: true });
  function route(same) {
    var from = HERE; HERE = '';
    if (live) live.stop();
    if (T && T.timer) { clearInterval(T.timer); T.timer = 0; }
    hush();
    var h = location.hash.replace(/^#/, '');
    if (!state.mode && h !== 'apropos' && h !== 'bienvenue') {
      if (h !== 'choix') WANT = h;
      h = state.intro ? 'choix' : 'bienvenue';
    }
    if (h === '') h = isKid() ? 'petits' : 'accueil';
    if (h === 'choix') viewChoice();
    else if (h === 'bienvenue') viewWelcome();
    else if (h === 'apropos') viewAbout();
    else if (h === 'petits') { state.mode = 'kid'; viewKids(); }
    else if (h === 'accueil') { state.mode = 'big'; viewHome(); }
    else if (h === 'grands') { state.mode = 'big'; viewLibrary('fam'); }
    else if (h === 'bible') viewLibrary('bible');
    else if (h === 'favoris') viewLibrary('fav');
    else if (h.indexOf('b-') === 0) viewBook(+h.slice(2));
    else if (h.indexOf('f-') === 0) viewFamily(h.slice(2));
    else if (h.indexOf('p-') === 0) viewKidFamily(h.slice(2));
    else if (h === 'apprendre') viewLearn();
    else if (h.indexOf('l-') === 0) viewLesson(+h.slice(2));
    else if (h === 'jouer') viewPlay();
    else if (h === 'conseils' || h === 'regles') viewTips();
    else if (h === 'mystere') viewMystery();
    else if (h === 'forme') viewSeed();
    else if (h === 'visage') viewFace();
    else if (h === 'defi') viewTimer();
    else if (h === 'histoire') viewStories();
    else if (h.indexOf('h-') === 0) viewStory(h.slice(2));
    else if (h === 'style') { if (from && from !== 'style') STYLEBACK = '#' + from; viewStyle(); }
    else if (h.indexOf('c-') === 0) viewCard(h.slice(2));
    else viewChoice();
    HERE = h;
    var h1 = app.querySelector('h1'), t = TITLES[h] != null ? TITLES[h] : (h1 ? h1.textContent : '');
    document.title = t ? t + ' · Dessine ta foi' : 'Dessine ta foi';
    if (same) return;
    var backToList = /^c-/.test(from) && !/^c-/.test(h) && SCROLL[h] > 0;
    window.scrollTo(0, backToList ? SCROLL[h] : 0);
    if (from && h1) { h1.setAttribute('tabindex', '-1'); try { h1.focus({ preventScroll: true }); } catch (e) {} }
  }
  window.addEventListener('hashchange', function () { route(); });

  /* ---------- Démarrage ---------- */
  function start(data) {
    load();
    if (data && data.mode) { state.mode = data.mode; state.q = data.q || ''; }
    initStyles();
    route();
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(function () { return { mode: state.mode, q: state.q }; });
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

  /* Hors ligne : on garde une copie de l'outil sur l'appareil */
  try {
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.search.indexOf('sw') < 0;
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !local) navigator.serviceWorker.register('sw.js').catch(function () {});
  } catch (e) {}
})();
