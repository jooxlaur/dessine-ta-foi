/* Dessine ta foi — le catalogue des dessins.
   Une carte : { id, n: nom, cat: famille, k: mots pour la recherche, kid: 1 si elle convient aux petits,
                 w: mot à écrire à côté, m: ce que ça veut dire, r: où lire dans la Bible, tip: l'astuce,
                 steps: [ { t: consigne, p: [traits] } ] }
   Les dessins sont originaux, faits pour cet outil.
   Tout le catalogue est dans DTF.build() : on le reconstruit quand le style change (voir styles.js). */
window.DTF.build = function () {
  'use strict';
  var d = window.DTF.draw, L = d.L, Z = d.Z, E = d.E, C = d.C, R = d.R, D = d.D, Q = d.Q,
    heart = d.heart, star = d.star, rays = d.rays, arrow = d.arrow, cloud = d.cloud,
    fig = d.fig, face = d.face, nose = d.nose, beard = d.beard, hair = d.hair, crownOn = d.crownOn, figSteps = d.figSteps;

  var COL = { r: '#e5384f', b: '#2a6fdb', g: '#2e9e5b', y: '#eaa800', o: '#f08a24', v: '#8a4fd3', gris: '#9aa5bd' };
  function K(p, c) {
    return flat([p]).map(function (x) {
      if (typeof x === 'string') return { d: x, c: COL[c] };
      if (x.then) return x;
      if (x.paint || x.fill) return x; /* une forme à colorier garde sa couleur */
      if (x.txt) return { txt: x.txt, x: x.x, y: x.y, s: x.s, w: x.w, c: COL[c] };
      return { d: x.d, f: x.f, sw: x.sw, o: x.o, c: COL[c], g: x.g };
    });
  }
  /* Épaisseur du trait : W(traits, 9) = feutre épais, W(traits, 2.5) = feutre fin. */
  function W(p, w) {
    return flat([p]).map(function (x) {
      if (typeof x === 'string') return { d: x, sw: w };
      if (x.txt || x.paint || x.fill || x.then) return x;
      return { d: x.d, f: x.f, c: x.c, o: x.o, sw: w, g: x.g };
    });
  }
  /* Surligneur : un trait très large et transparent, comme un fluo. */
  function HL(p, c) {
    return flat([p]).map(function (x) { return { d: typeof x === 'string' ? x : x.d, c: c || '#ffe600', sw: 17, o: 0.6 }; });
  }
  /* Feutre gris pour les ombres : large, clair. */
  function SH(p) {
    return flat([p]).map(function (x) { return { d: typeof x === 'string' ? x : x.d, c: '#b9c2d3', sw: 8 }; });
  }
  /* Couronne de pointes (crinière, éclat) */
  function burst(cx, cy, ro, ri, n) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? ri : ro;
      pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    return Z.apply(null, pts);
  }
  /* Texte écrit à la main. w = largeur à ne pas dépasser (pour tenir dans un cadre). */
  function T(x, y, s, txt, w) { return { txt: txt, x: x, y: y, s: s, w: w }; }
  /* Rond festonné (crinière, laine) */
  function scallop(cx, cy, r, n) {
    var p = '', ar = r * Math.sin(Math.PI / n) * 1.08;
    for (var i = 0; i <= n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = (cx + r * Math.cos(a)).toFixed(1), y = (cy + r * Math.sin(a)).toFixed(1);
      p += i ? ' A' + ar.toFixed(1) + ' ' + ar.toFixed(1) + ' 0 0 1 ' + x + ' ' + y : 'M' + x + ' ' + y;
    }
    return p;
  }
  /* Tête de lion : crinière festonnée, oreilles rondes, museau. */
  function lionHead(cx, cy, r, mood) {
    var e = r * 0.38;
    var eyes = mood === 'dort' ? [Q(cx - e - 5, cy - r * 0.2, cx - e, cy - r * 0.2 + 5, cx - e + 5, cy - r * 0.2), Q(cx + e - 5, cy - r * 0.2, cx + e, cy - r * 0.2 + 5, cx + e + 5, cy - r * 0.2)]
      : [D(cx - e, cy - r * 0.2, r * 0.1), D(cx + e, cy - r * 0.2, r * 0.1)];
    var brows = mood === 'decide' ? [L(cx - e - r * 0.25, cy - r * 0.55, cx - e + r * 0.22, cy - r * 0.4), L(cx + e + r * 0.25, cy - r * 0.55, cx + e - r * 0.22, cy - r * 0.4)] : [];
    /* Un petit lion se dessine avec un feutre plus fin, sinon sa tête se bouche. */
    var big = Math.max(3, Math.min(5, r * 0.2)), small = Math.max(2, Math.min(5, r * 0.15));
    var thick = function (p, w) { return w >= 5 ? p : W(p, w); };
    return {
      mane: thick(K(scallop(cx, cy, r * 1.5, 10), 'o'), big),
      head: thick([C(cx, cy, r), C(cx - r * 0.72, cy - r * 0.82, r * 0.26), C(cx + r * 0.72, cy - r * 0.82, r * 0.26)], big),
      eyes: mood === 'dort' ? thick(eyes, small) : eyes.concat(thick(brows, small)),
      nose: thick([Z(cx - r * 0.2, cy + r * 0.1, cx + r * 0.2, cy + r * 0.1, cx, cy + r * 0.34),
        Q(cx, cy + r * 0.34, cx - r * 0.25, cy + r * 0.7, cx - r * 0.5, cy + r * 0.45), Q(cx, cy + r * 0.34, cx + r * 0.25, cy + r * 0.7, cx + r * 0.5, cy + r * 0.45)], small),
      whisk: thick([L(cx - r * 0.6, cy + r * 0.2, cx - r * 1.1, cy + r * 0.1), L(cx - r * 0.6, cy + r * 0.38, cx - r * 1.1, cy + r * 0.5), L(cx + r * 0.6, cy + r * 0.2, cx + r * 1.1, cy + r * 0.1), L(cx + r * 0.6, cy + r * 0.38, cx + r * 1.1, cy + r * 0.5)], small)
    };
  }
  function flat(a) { var o = []; (function go(v) { if (Array.isArray(v)) v.forEach(go); else if (v) o.push(v); })(a); return o; }
  function S(t) { return { t: t, p: flat([].slice.call(arguments, 1)) }; }
  /* N('phrase') : glissé entre deux traits d'une étape, il la coupe en deux. La suite devient une nouvelle étape, avec cette phrase. */
  function N(t) { return { then: t }; }
  /* Les continents d'un globe de rayon r : deux formes irrégulières. */
  function lands(cx, cy, r) {
    var k = r / 62;
    function P(a) {
      var o = 'M' + (cx + (a[0] - 100) * k).toFixed(1) + ' ' + (cy + (a[1] - 100) * k).toFixed(1);
      for (var i = 2; i < a.length; i += 4) o += ' Q' + [cx + (a[i] - 100) * k, cy + (a[i + 1] - 100) * k, cx + (a[i + 2] - 100) * k, cy + (a[i + 3] - 100) * k].map(function (v) { return v.toFixed(1); }).join(' ');
      return o + ' Z';
    }
    return [P([62, 66, 84, 50, 98, 66, 96, 82, 80, 86, 90, 98, 96, 114, 92, 136, 78, 142, 70, 124, 74, 106, 56, 92, 62, 66]),
      P([116, 72, 138, 60, 150, 80, 152, 96, 138, 102, 146, 118, 134, 132, 120, 124, 122, 104, 110, 92, 116, 72])];
  }
  /* Le nom écrit sous un personnage : un dessin et un mot, toujours ensemble. */
  function NAME(n, y, many) {
    var t = n.toUpperCase();
    return S((many ? 'Écris leurs noms' : 'Écris son nom') + '. Un dessin et un mot, toujours ensemble.', T(100, y || 195, 19, t, Math.min(176, t.length * 12)));
  }
  var WAVES = 'M10 162 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0';
  var GROUND = L(15, 165, 185, 165);

  var CATS = [
    { id: 'base', n: 'Les cinq formes', d: 'Le point, le trait, le rond, le carré, le triangle. Tout part de là.', tint: '#ffe9a8', icon: 'cinq-formes' },
    { id: 'perso', n: 'Personnages', d: 'Les hommes et les femmes de la Bible, et le détail qui les fait reconnaître.', tint: '#ffc9b5', icon: 'david' },
    { id: 'recit', n: 'Récits', d: 'Les grands moments de la Bible, en un seul dessin.', tint: '#c9ecf2', icon: 'mer-rouge' },
    { id: 'idee', n: 'Idées', d: 'Ce qu’on ne peut pas voir : l’amour, la foi, la paix, le Royaume.', tint: '#ffe27a', icon: 'amour' },
    { id: 'action', n: 'Actions', d: 'Ce que fait un bonhomme : marcher, prier, lire, aider.', tint: '#b8e6c9', icon: 'courir' },
    { id: 'emo', n: 'Émotions', d: 'Ce qu’il ressent : des yeux, des sourcils, une bouche.', tint: '#ffd0e4', icon: 'content' },
    { id: 'objet', n: 'Objets, animaux et lieux', d: 'L’arche, le Temple, un mouton, une lampe, le soleil.', tint: '#bcdcff', icon: 'arche' },
    { id: 'outil', n: 'Flèches, cadres et lettres', d: 'Tout ce qui relie et met en valeur tes idées.', tint: '#dccbff', icon: 'fleche' },
    { id: 'page', n: 'Modèles de page', d: 'Des façons de ranger ses idées sur la feuille, avant de commencer.', tint: '#d9e2ef', icon: 'page-etoile' }
  ];
  var CARDS = [];
  /* Une étape = un seul geste. Quand une étape contient un bonhomme entier, on la découpe :
     le corps, puis la tête, puis les jambes, puis les bras. Les traits d'un bonhomme portent une étiquette g (voir styles.js). */
  var PART = { body: 'le corps', head: 'la tête', legs: 'les jambes', arms: 'les bras', face: 'le visage', nose: 'le nez', beard: 'la barbe', hair: 'les cheveux', crownOn: 'la couronne' };
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function split(s) {
    var seen = {}, big = false;
    s.p.forEach(function (x) {
      if (!x || !x.g || !/^(body|head|legs|arms)$/.test(x.g[1])) return;
      var m = seen[x.g[0]] = seen[x.g[0]] || {}; m[x.g[1]] = 1;
      if (Object.keys(m).length > 1) big = true;
    });
    if (!big) return [s];
    var runs = [], cur = null, last = -1;
    s.p.forEach(function (x, i) { if (x && x.g) last = i; });
    s.p.forEach(function (x, i) {
      var key = x && x.g ? x.g[0] + '/' + x.g[1] : (i > last ? 'end' : null);
      if (cur && (key === null || key === cur.key)) { cur.p.push(x); return; }
      cur = { key: key || 'start', g: x && x.g, p: [x] }; runs.push(cur);
    });
    if (runs.length > 1 && runs[0].key === 'start') { runs[1].p = runs[0].p.concat(runs[1].p); runs.shift(); }
    var fid = null, nth = 0;
    return runs.map(function (r, i) {
      var t;
      if (r.key === 'end') {
        var words = r.p.every(function (x) { return x.txt; });
        t = words ? 'Écris : « ' + r.p.map(function (x) { return x.txt; }).join(' ') + ' ».' : s.t;
      } else {
        var what = r.g[1] === 'legs' && r.g[2] ? 'les pieds, sous la robe' : PART[r.g[1]];
        var other = fid !== null && r.g[0] !== fid;
        if (r.g[0] !== fid) { fid = r.g[0]; nth++; }
        t = i === 0 ? s.t + ' D’abord ' + what + '.' : (other ? 'Un autre bonhomme : ' + what + '.' : cap(what) + '.');
      }
      var o = {}; for (var k in s) o[k] = s[k];
      o.t = t; o.p = r.p; return o;
    });
  }
  function cut(s) {
    var out = [], cur = { p: [] }, k;
    for (k in s) if (k !== 'p') cur[k] = s[k];
    s.p.forEach(function (x) {
      if (!x.then) { cur.p.push(x); return; }
      out.push(cur); var o = { p: [] }; for (k in s) if (k !== 'p') o[k] = s[k]; o.t = x.then; cur = o;
    });
    out.push(cur);
    return out.filter(function (o) { return o.p.length; });
  }
  function add(c) {
    var out = [];
    flat(c.steps).forEach(function (s) { s.p = flat(s.p); cut(s).forEach(function (q) { out = out.concat(split(q)); }); });
    c.steps = out;
    CARDS.push(c);
  }

  /* ================= LES CINQ FORMES ================= */
  function base(id, n, k, tip, steps) { add({ id: id, n: n, cat: 'base', kid: 1, k: 'forme de base ' + k, tip: tip, steps: steps }); }
  base('point', 'Le point', 'point rond plein', 'Deux points, et déjà quelqu’un te regarde.', [
    S('Pose ton feutre et appuie : un point.', D(100, 44, 8)),
    S('Trois points à la suite : « et ça continue… »', D(64, 84, 6), D(100, 84, 6), D(136, 84, 6)),
    S('Deux points dans un rond : des yeux !', C(100, 142, 34), D(88, 136, 5), D(112, 136, 5)),
    S('Un sourire.', Q(86, 152, 100, 164, 114, 152))]);
  base('trait', 'Le trait', 'ligne trait droit vague zigzag', 'Un trait droit est calme, un zigzag est énervé, une vague est douce.', [
    S('Un trait bien droit.', L(30, 46, 170, 46)),
    S('Un trait en vagues : de l’eau.', K('M30 96 q14 -16 28 0 t28 0 t28 0 t28 0 t28 0', 'b')),
    S('Un trait en zigzag : un éclair, de l’herbe, des montagnes.', K(L(30, 150, 50, 126, 70, 150, 90, 126, 110, 150, 130, 126, 150, 150, 170, 126), 'g'))]);
  base('rond', 'Le rond', 'cercle rond tête soleil', 'Ton rond n’a pas besoin d’être parfait. Ferme-le bien, c’est tout.', [
    S('Un rond. Tourne ton feutre d’un seul geste.', K(C(100, 100, 38), 'y')),
    S('Des traits tout autour : c’est le soleil.', K(rays(100, 100, 48, 70, [0, 45, 90, 135, 180, 225, 270, 315]), 'y')),
    S('Deux points et un sourire.', D(88, 94, 4), D(112, 94, 4), Q(86, 108, 100, 120, 114, 108))]);
  base('carre', 'Le carré', 'carré rectangle boîte cadre fenêtre', 'Un carré allongé s’appelle un rectangle : c’est un livre, une porte, un corps de bonhomme.', [
    S('Un carré : quatre traits.', R(55, 50, 90, 90, 3)),
    S('Un trait debout et un trait couché dedans : c’est une fenêtre.', L(100, 50, 100, 140), L(55, 95, 145, 95)),
    S('Un rebord en bas et deux rideaux.', L(42, 142, 158, 142), K([Q(57, 52, 78, 84, 57, 116), Q(143, 52, 122, 84, 143, 116)], 'r'))]);
  base('triangle', 'Le triangle', 'triangle pointe toit montagne', 'Un triangle montre une direction : il pointe.', [
    S('Un triangle : trois traits.', Z(40, 150, 100, 50, 160, 150)),
    S('Un petit zigzag en haut : de la neige. C’est une montagne.', L(84, 78, 94, 90, 102, 78, 110, 90, 117, 79)),
    S('Un petit triangle à côté : une tente.', K([Z(150, 150, 172, 112, 194, 150), L(172, 112, 172, 150)], 'o'))]);
  base('cinq-formes', 'Tout avec cinq formes', 'maison assembler mélanger formes', 'Avant de dessiner quelque chose, demande-toi : quelles formes je vois dedans ?', [
    S('Un carré.', R(52, 96, 84, 70, 3)),
    S('Un triangle dessus : un toit. C’est une maison !', Z(40, 96, 94, 46, 148, 96)),
    S('Un rectangle : la porte. Un point : la poignée.', R(82, 126, 24, 40, 2), D(99, 148, 3)),
    S('Un rond : le soleil.', K(C(166, 42, 13), 'y'), N('Ses rayons, tout autour.'), K(rays(166, 42, 19, 29, [0, 60, 120, 180, 240, 300]), 'y')),
    S('Un trait : le sol. Tu as utilisé les cinq formes.', L(15, 166, 185, 166))]);

  base('voir-formes', 'Voir les formes', 'tasse objet observer décomposer formes cachées', 'Avant de dessiner un objet, cherche les formes cachées dedans. C’est le secret pour tout dessiner.', [
    S('Regarde une tasse. Tu vois d’abord un carré.', R(52, 80, 80, 78, 10)),
    S('Sur le côté, un demi-rond : l’anse.', 'M132 98 Q166 98 166 120 Q166 142 132 142'),
    S('Dessous, un trait : la soucoupe.', L(34, 168, 152, 168)),
    S('Au-dessus, trois petites vagues : c’est chaud.', K([Q(74, 66, 66, 54, 76, 42), Q(92, 66, 84, 54, 94, 42), Q(110, 66, 102, 54, 112, 42)], 'gris'))]);

  /* ================= IDÉES ================= */
  add({ id: 'priere', n: 'La prière', cat: 'idee', kid: 1, k: 'prier parler à dieu merci demander écouter', w: 'PRIÈRE',
    m: 'Prier, c’est parler à Jéhovah. Il écoute.', r: 'Philippiens 4:6', steps: [
      S('Un rond pour la tête.', C(85, 100, 32)),
      S('Les yeux fermés et un sourire.', Q(68, 97, 75, 104, 82, 97), Q(90, 97, 97, 104, 104, 97), Q(73, 113, 85, 122, 97, 113)),
      S('Les épaules.', 'M35 192 Q35 146 85 146 Q135 146 135 192'),
      S('Une bulle qui monte vers le ciel.', C(128, 66, 4), C(142, 52, 6), E(162, 28, 30, 20)),
      S('Un cœur dans la bulle.', K(heart(162, 28, 9), 'r'))] });

  add({ id: 'bible', n: 'La Bible', cat: 'idee', kid: 1, k: 'livre parole de dieu écritures lire vérité', w: 'BIBLE',
    m: 'La Bible, c’est le message de Dieu pour nous.', r: 'Psaume 119:105', steps: [
      S('Un grand rectangle : le livre.', R(55, 45, 100, 120, 6)),
      S('Un trait pour le bord du livre.', L(74, 45, 74, 165)),
      S('Un cadre pour le titre.', R(88, 70, 54, 26, 3), L(97, 83, 133, 83)),
      S('Des rayons : la Bible éclaire.', K(rays(105, 100, 66, 84, [0, 42, -42, 76, -76]), 'y')),
      S('Un marque-page.', K('M118 165 v24 l9 -8 l9 8 v-24', 'r'))] });

  (function () {
    var l = lionHead(100, 104, 40, 'decide');
    add({ id: 'courage', n: 'Le courage', cat: 'idee', kid: 1, k: 'courageux fort brave lion ne pas avoir peur hardiesse assurance', w: 'COURAGE',
      m: 'Être courageux, c’est faire ce qui est bien, même quand on a peur. La Bible dit que les justes sont sûrs d’eux comme le lion.', r: 'Proverbes 28:1 ; Josué 1:9', steps: [
        S('Un rond : la tête du lion.', l.head[0]),
        S('Deux petites oreilles rondes.', l.head[1], l.head[2]),
        S('La crinière : des bosses tout autour.', l.mane),
        S('Deux yeux et des sourcils décidés.', l.eyes),
        S('Le nez en triangle et la bouche.', l.nose)] });
  })();

  add({ id: 'amour', n: 'L’amour', cat: 'idee', kid: 1, k: 'aimer ami amitié gentil bonté cœur affection', w: 'AMOUR',
    m: 'Aimer, c’est faire du bien aux autres. Jéhovah nous aime.', r: '1 Jean 4:8', steps: [
      S('Un rond : une tête.', C(62, 125, 30)),
      S('Un autre rond : un ami.', C(138, 125, 30)),
      S('Un cœur entre les deux.', K(heart(100, 55, 22), 'r')),
      S('Des yeux et des sourires.', D(52, 120, 3.5), D(72, 120, 3.5), Q(52, 134, 62, 142, 72, 134), D(128, 120, 3.5), D(148, 120, 3.5), Q(128, 134, 138, 142, 148, 134)),
      S('Ils se donnent la main.', Q(80, 149, 100, 172, 120, 149))] });

  add({ id: 'royaume', n: 'Le Royaume', cat: 'idee', kid: 1, k: 'royaume de dieu roi couronne gouvernement règne jésus roi', w: 'ROYAUME',
    m: 'Le royaume de Dieu est un gouvernement au ciel. Jésus est le Roi. Il rendra la terre belle.', r: 'Matthieu 6:10', steps: [
      S('Un rectangle couché : le bas d’une couronne.', K(R(55, 74, 90, 20, 3), 'y')),
      S('Trois pointes : des triangles.', K(L(55, 74, 55, 34, 78, 60, 100, 26, 122, 60, 145, 34, 145, 74), 'y')),
      S('Un rond sur chaque pointe.', K([C(55, 27, 6), C(100, 19, 6), C(145, 27, 6)], 'y')),
      S('Un grand rond dessous : la terre.', K(C(100, 152, 36), 'b'), K(lands(100, 152, 36), 'g')),
      S('Des petits traits : le Royaume s’occupe de la terre.', L(100, 100, 100, 110), L(74, 101, 69, 110), L(126, 101, 131, 110))] });

  (function () {
    var f = fig({ x: 148, y: 118, s: 0.8, aL: [-150, -160], aR: [150, 160], lL: [-10, -4], lR: [10, 4] });
    add({ id: 'resurrection', n: 'La résurrection', cat: 'idee', k: 'ressusciter revivre mort vie revenir à la vie se réveiller sommeil espoir lazare', w: 'RÉSURRECTION',
      m: 'La mort ressemble à un sommeil profond. Jéhovah réveillera ceux qui sont morts : ils revivront.', r: 'Jean 11:11 ; Jean 5:28, 29',
      tip: 'Deux moments dans un seul dessin : avant (gris, couché) et après (debout, bras levés). La flèche fait le lien.', steps: [
        S('Le sol.', L(15, 164, 185, 164)),
        S('Quelqu’un qui dort, couché. Fais-le en gris.', K([C(28, 148, 11), L(42, 150, 88, 150), L(88, 150, 96, 158)], 'gris'), K([T(40, 122, 15, 'z'), T(54, 108, 20, 'z')], 'gris')),
        S('Une flèche : elle se réveille et se relève.', K([Q(62, 128, 88, 96, 116, 118), L(102, 112, 117, 119, 112, 104)], 'r')),
        S('La même personne, debout, les bras en l’air.', f.body, f.head, f.legs, f.arms),
        S('Un sourire.', face(f), N('Des rayons au-dessus d’elle : elle revit !'), K(rays(148, 36, 16, 30, [-60, -30, 0, 30, 60]), 'y'))] });
  })();

  add({ id: 'foi', n: 'La foi', cat: 'idee', kid: 1, k: 'croire confiance bouclier être sûr promesses protéger', w: 'FOI',
    m: 'Avoir la foi, c’est être sûr que Jéhovah tient ses promesses. La foi nous protège comme un grand bouclier.', r: 'Hébreux 11:1 ; Éphésiens 6:16', steps: [
      S('Un bouclier : un carré avec une pointe en bas.', K('M58 40 H142 V102 Q142 150 100 174 Q58 150 58 102 Z', 'b')),
      S('Une coche dedans : j’en suis sûr.', K(L(78, 102, 94, 120, 124, 76), 'g')),
      S('Une flèche qui arrive sur le bouclier.', K(arrow(4, 52, 46, 78, 11), 'r')),
      S('Elle rebondit : des petits éclats.', K([L(40, 96, 28, 104), L(46, 60, 36, 50), L(34, 84, 20, 86)], 'y')),
      S('Une autre flèche, de l’autre côté.', K(arrow(196, 52, 154, 78, 11), 'r'), K([L(160, 96, 172, 104), L(154, 60, 164, 50)], 'y'))] });

  add({ id: 'pardon', n: 'Le pardon', cat: 'idee', k: 'pardonner effacer excuse faute péché oublier gomme ardoise', w: 'PARDON',
    m: 'Quand Jéhovah pardonne, il efface la faute, comme on efface une ardoise. Nous aussi, nous pardonnons.', r: 'Actes 3:19 ; Colossiens 3:13', steps: [
      S('Une ardoise : un grand rectangle.', R(16, 54, 168, 96, 6)),
      S('Dessus, le début du mot FAUTE. La fin est déjà effacée !', T(60, 118, 34, 'FAU', 62)),
      S('La gomme : un rectangle penché, bien rempli.', K({ d: Z(100, 84, 150, 96, 142, 128, 92, 116), f: 1 }, 'b')),
      S('Des petits traits : elle frotte.', L(96, 74, 104, 66), L(112, 76, 118, 68), L(128, 80, 134, 72)),
      S('Là où elle est passée, c’est tout propre.', K([L(164, 80, 164, 94), L(157, 87, 171, 87), L(160, 126, 160, 136), L(155, 131, 165, 131)], 'y'))] });

  add({ id: 'paix', n: 'La paix', cat: 'idee', kid: 1, k: 'paisible calme colombe oiseau tranquille pas de guerre', w: 'PAIX',
    m: 'La paix, c’est quand personne ne se dispute ni ne se bat. Jéhovah donnera la paix à toute la terre.', r: 'Psaume 37:11', steps: [
      S('Le corps de la colombe : une grosse goutte couchée.', 'M34 108 Q70 150 118 132 Q146 120 150 96 Q134 80 116 92 Q84 86 34 108 Z'),
      S('Une grande aile, levée vers le haut.', 'M74 100 Q70 44 116 30 Q122 70 104 96'),
      S('Le bec et l’œil.', K(L(150, 92, 168, 98, 149, 102), 'o'), D(136, 96, 3)),
      S('Trois traits pour la queue.', L(40, 104, 18, 90), L(36, 110, 12, 108), L(40, 116, 18, 126)),
      S('Une petite branche dans le bec.', K([L(166, 98, 190, 86), E(178, 84, 7, 4), E(188, 96, 7, 4)], 'g'))] });

  add({ id: 'paradis', n: 'Le paradis', cat: 'idee', kid: 1, k: 'terre nouvelle monde nouveau jardin avenir espoir vivre pour toujours', w: 'PARADIS',
    m: 'Bientôt, toute la terre sera un beau jardin où l’on vivra pour toujours.', r: 'Psaume 37:29', steps: [
      S('Une colline.', K(Q(10, 152, 100, 108, 190, 152), 'g')),
      S('Un arbre : un trait et un rond.', L(58, 130, 58, 98), K(C(58, 78, 20), 'g')),
      S('Un soleil : un rond.', K(C(150, 42, 15), 'y'), N('Ses rayons, tout autour.'), K(rays(150, 42, 22, 32, [0, 60, 120, 180, 240, 300]), 'y')),
      S('Une maison.', R(112, 104, 38, 30, 2), L(106, 106, 131, 84, 156, 106)),
      S('Des fleurs.', K([L(92, 128, 92, 114), L(178, 142, 178, 130)], 'g'), K([C(92, 108, 6), C(178, 124, 6)], 'r')),
      S('Des gens heureux : des ronds et des épaules.', C(22, 122, 6), 'M13 142 Q13 131 22 131 Q31 131 31 142', C(40, 118, 6), 'M31 138 Q31 127 40 127 Q49 127 49 138')] });

  (function () {
    var a = fig({ x: 40, y: 122, s: 0.72, aR: [150, 200], aL: [-20, -8] });
    var b = fig({ x: 152, y: 122, s: 0.72, lean: 6, lL: [-22, -34], lR: [24, 8], aL: [-28, -12], aR: [34, 60] });
    var h = a.pts.h;
    add({ id: 'obeir', n: 'Obéir', cat: 'idee', kid: 1, k: 'obéissance écouter faire appliquer mettre en pratique oreille', w: 'J’ÉCOUTE, PUIS JE FAIS',
      m: 'Obéir à Jéhovah, c’est écouter ce qu’il dit, puis le faire.', r: 'Jacques 1:22',
      tip: 'Deux bonshommes pour une seule idée : d’abord il écoute, ensuite il fait. La flèche entre les deux veut dire « puis ».', steps: [
        S('Un bonhomme, la main près de l’oreille : il écoute.', a.body, a.head, a.legs, a.arms, face(a)),
        S('Des vagues : la parole arrive jusqu’à lui.', K([Q(h[0] + 19, h[1] - 9, h[0] + 26, h[1], h[0] + 19, h[1] + 9), Q(h[0] + 28, h[1] - 15, h[0] + 39, h[1], h[0] + 28, h[1] + 15)], 'b')),
        S('Une grosse flèche : « puis ».', K(arrow(88, 112, 118, 112, 9), 'r')),
        S('Le même bonhomme, qui marche : il le fait.', b.body, b.head, b.legs, b.arms, face(b)),
        S('Une coche verte au-dessus de lui : c’est fait !', K(L(140, 50, 150, 62, 168, 36), 'g')),
        S('Le sol.', L(10, 160, 190, 160))] });
  })();

  add({ id: 'bonne-nouvelle', n: 'La bonne nouvelle', cat: 'idee', k: 'prêcher prédication annoncer parler aux autres témoigner message porte-voix', w: 'BONNE NOUVELLE',
    m: 'La bonne nouvelle, c’est que le royaume de Dieu va tout arranger. On l’annonce à tout le monde.', r: 'Matthieu 24:14', steps: [
      S('Un cône : le porte-voix.', Z(52, 90, 52, 114, 120, 138, 120, 66)),
      S('Une poignée.', R(34, 91, 18, 22, 3), L(72, 121, 76, 146, 90, 146, 88, 127)),
      S('Des vagues : le son part loin.', Q(134, 82, 150, 102, 134, 122), Q(150, 68, 174, 102, 150, 136)),
      S('Un cœur : c’est une bonne nouvelle.', K(heart(178, 52, 10), 'r'))] });

  add({ id: 'bapteme', n: 'Le baptême', cat: 'idee', k: 'baptiser eau se vouer disciple plonger immersion', w: 'BAPTÊME',
    m: 'Se faire baptiser, c’est montrer à tous qu’on s’est voué à Jéhovah. On est plongé entièrement dans l’eau.', r: 'Matthieu 28:19 ; Matthieu 3:16', steps: [
      S('L’eau : une ligne de vagues.', K('M15 130 q15 -14 30 0 t30 0 t30 0 t30 0 t30 0 t30 0', 'b')),
      S('Un frère debout dans l’eau : une tête et des épaules.', C(60, 66, 18), L(36, 124, 42, 92, 78, 92, 84, 124)),
      S('Celui qui se fait baptiser ressort de l’eau, tout sourire.', C(132, 82, 18), L(110, 124, 114, 106, 150, 106, 154, 124), D(126, 79, 2.5), D(138, 79, 2.5), Q(124, 88, 132, 97, 140, 88)),
      S('Le frère le soutient : un bras dans son dos.', L(78, 98, 108, 114)),
      S('Des gouttes qui sautent : il sort de l’eau !', K(rays(132, 82, 26, 38, [-50, -15, 20, 55]), 'b'))] });

  add({ id: 'creation', n: 'La création', cat: 'idee', kid: 1, k: 'créateur créer terre ciel étoiles nature dieu a tout fait soleil lune', w: 'CRÉATION',
    m: 'Jéhovah a créé le ciel, la terre et tout ce qui vit.', r: 'Genèse 1:1 ; Révélation 4:11',
    tip: 'Trois choses suffisent pour dire « tout » : le ciel (soleil, lune), la terre, et quelque chose de vivant (un oiseau).', steps: [
      S('Un grand rond bleu : la terre.', K(C(100, 132, 48), 'b')),
      S('Deux formes vertes dessus : les continents.', K(lands(100, 132, 48), 'g')),
      S('Le soleil, en haut à gauche : un rond.', K(C(38, 44, 15), 'y'), N('Ses rayons, tout autour.'), K(rays(38, 44, 22, 32, [0, 45, 90, 135, 180, 225, 270, 315]), 'y')),
      S('La lune et une étoile, en haut à droite.', K(['M158 20 A20 20 0 1 0 178 56 A16 16 0 1 1 158 20 Z', star(134, 40, 8)], 'y')),
      S('Deux oiseaux dans le ciel.', Q(78, 62, 86, 50, 94, 62), Q(94, 62, 102, 50, 110, 62), Q(100, 34, 106, 25, 112, 34), Q(112, 34, 118, 25, 124, 34))] });

  add({ id: 'nom-de-dieu', n: 'Le nom de Dieu', cat: 'idee', k: 'jéhovah nom dieu yahvé qui est dieu', w: '',
    m: 'Dieu a un nom : Jéhovah. On ne dessine pas Dieu, on écrit son nom.', r: 'Psaume 83:18',
    tip: 'Règle d’or du sketchnote : pour une bannière ou un cadre, écris d’abord le mot, dessine le tour ensuite. Sinon le mot ne rentre pas.', steps: [
      S('Écris le nom en grandes lettres.', T(100, 114, 30, 'JÉHOVAH', 124)),
      S('Un rectangle autour : la bannière.', R(28, 82, 144, 44, 4)),
      S('Les deux bouts de la bannière.', L(28, 92, 8, 92, 18, 108, 8, 124, 28, 124), L(172, 92, 192, 92, 182, 108, 192, 124, 172, 124)),
      S('Des rayons au-dessus.', K(rays(100, 104, 34, 54, [0, -30, 30, -60, 60]), 'y'))] });

  add({ id: 'merci', n: 'Merci', cat: 'idee', kid: 1, k: 'reconnaissance remercier cadeau don reconnaissant', w: 'MERCI',
    m: 'Tout ce qu’on a de bon est un cadeau de Jéhovah. On lui dit merci.', r: '1 Thessaloniciens 5:18', steps: [
      S('Un carré : la boîte.', R(55, 90, 90, 75, 4)),
      S('Un rectangle dessus : le couvercle.', R(47, 72, 106, 20, 4)),
      S('Le ruban.', K([L(100, 72, 100, 165), L(55, 128, 145, 128)], 'r')),
      S('Le nœud : deux boucles.', K(['M100 72 Q70 40 78 66 Q84 76 100 72', 'M100 72 Q130 40 122 66 Q116 76 100 72'], 'r')),
      S('Un cœur qui s’envole.', K(heart(158, 40, 11), 'r'))] });

  add({ id: 'verite', n: 'La vérité', cat: 'idee', k: 'vrai clé libre libérer mensonge', w: 'VÉRITÉ',
    m: 'La parole de Dieu est la vérité. Elle nous libère, comme une clé ouvre une porte.', r: 'Jean 17:17 ; Jean 8:32', steps: [
      S('Un rond : la tête de la clé.', K(C(58, 100, 24), 'y')),
      S('Un petit rond dedans.', K(C(58, 100, 8), 'y')),
      S('Un long trait.', K(L(82, 100, 168, 100), 'y')),
      S('Deux dents.', K([L(144, 100, 144, 120), L(160, 100, 160, 116)], 'y')),
      S('Des éclats : elle brille.', rays(58, 100, 34, 46, [-30, 0, 30]))] });

  add({ id: 'esperance', n: 'L’espérance', cat: 'idee', k: 'espoir espérer ancre attendre avenir sûr', w: 'ESPÉRANCE',
    m: 'L’espérance nous tient solidement, comme une ancre tient un bateau dans la tempête.', r: 'Hébreux 6:19', steps: [
      S('On dessine une ancre. D’abord un gros anneau en haut.', C(100, 40, 15)),
      S('Un long trait vers le bas.', L(100, 55, 100, 160)),
      S('Une grande courbe en bas, comme un sourire.', 'M44 112 Q56 166 100 160 Q144 166 156 112'),
      S('Deux pointes bien grosses.', L(32, 128, 44, 106, 62, 122), L(168, 128, 156, 106, 138, 122)),
      S('Une chaîne accrochée à l’anneau.', K([E(124, 28, 8, 5), E(140, 20, 8, 5), E(156, 12, 8, 5)], 'gris'))] });

  add({ id: 'endurer', n: 'Endurer', cat: 'idee', kid: 1, k: 'endurance patience patient continuer tenir bon persévérer escargot ne pas abandonner', w: 'JE CONTINUE',
    m: 'Endurer, c’est continuer à servir Jéhovah même quand c’est long ou difficile.', r: 'Jacques 1:12 ; Hébreux 12:1',
    tip: 'L’escargot est lent, mais il ne s’arrête pas : il arrive. La Bible compare aussi l’endurance à une longue course. Tu peux dessiner un coureur à la place.', steps: [
      S('Le corps de l’escargot : une longue limace, avec la tête qui se relève à droite.', 'M22 156 Q14 142 34 142 H128 Q146 142 148 122 Q150 100 166 100 Q184 100 182 122 Q180 156 150 156 Z'),
      S('Sur son dos, un gros rond : la coquille.', K(C(86, 108, 38), 'o')),
      S('Une spirale dedans, comme un tourbillon.', K('M90 112 a7 7 0 1 1 7 -7 a15 15 0 1 1 -22 8 a23 23 0 1 1 38 -14', 'o')),
      S('Deux antennes avec une boule au bout.', L(160, 102, 154, 78), L(172, 102, 180, 80), D(154, 75, 3.5), D(180, 77, 3.5)),
      S('Un œil et un sourire.', D(168, 116, 2.5), Q(160, 128, 167, 135, 175, 128)),
      S('Derrière lui, un long chemin en pointillé : il a déjà bien avancé.', K('M4 172 h8 m8 0 h8 m8 0 h8 m8 0 h8 m8 0 h8 m8 0 h8', 'gris')),
      S('Devant lui, un petit drapeau : l’arrivée.', L(194, 156, 194, 120), K({ d: Z(194, 120, 178, 127, 194, 134), f: 1 }, 'r'))] });

  (function () {
    var a = fig({ x: 50, y: 112, s: 0.9, aL: [-20, -8], aR: [55, 35] });
    var c = fig({ x: 100, y: 130, s: 0.55, aL: [-125, -115], aR: [125, 115], lL: [-8, 0], lR: [8, 0] });
    var b = fig({ x: 150, y: 112, s: 0.9, aL: [-55, -35], aR: [20, 8] });
    add({ id: 'famille', n: 'La famille', cat: 'idee', kid: 1, k: 'parents enfants maison foyer papa maman frère sœur', w: 'FAMILLE',
      m: 'La famille est un cadeau de Jéhovah. On s’aime et on s’aide.', r: 'Éphésiens 3:14, 15', steps: [
        S('Un grand bonhomme : le papa.', a.body, a.head, a.legs, a.arms),
        S('Un autre grand bonhomme : la maman, avec de longs cheveux.', b.body, b.head, b.legs, b.arms, hair(b)),
        S('Au milieu, un petit : l’enfant. Il donne la main aux deux.', c.body, c.head, c.legs, c.arms),
        S('Un sourire pour le premier.', face(a), N('Un sourire pour le deuxième.'), face(b), N('Et un sourire pour le troisième.'), face(c)),
        S('Un cœur au-dessus, et le sol.', K(heart(100, 40, 13), 'r'), GROUND)] });
  })();

  add({ id: 'ensemble', n: 'Les réunions', cat: 'idee', k: 'réunion réunions salle du royaume frères et sœurs ensemble unis unité congrégation', w: 'ENSEMBLE',
    m: 'Aux réunions, on adore Jéhovah ensemble et on s’encourage.', r: 'Hébreux 10:24, 25', steps: [
      S('Trois ronds : trois têtes.', C(55, 108, 17), C(100, 100, 17), C(145, 108, 17)),
      S('Les épaules.', 'M28 165 Q28 132 55 132 Q82 132 82 165', 'M73 160 Q73 124 100 124 Q127 124 127 160', 'M118 165 Q118 132 145 132 Q172 132 172 165'),
      S('Des sourires.', Q(48, 112, 55, 118, 62, 112), Q(93, 104, 100, 110, 107, 104), Q(138, 112, 145, 118, 152, 112)),
      S('Un toit au-dessus d’eux.', L(15, 80, 100, 30, 185, 80)),
      S('Un cœur.', K(heart(100, 60, 9), 'r'))] });

  /* ----- La vie de tous les jours (thèmes pour les plus grands) ----- */
  (function () {
    var a = fig({ x: 50, y: 124, s: 0.9, aR: [90, 180], aL: [-20, -8] });
    var b = fig({ x: 140, y: 133, s: 0.7, dir: -1, aL: [-90, -80], aR: [20, 8] }), c = fig({ x: 172, y: 133, s: 0.7, dir: -1, aL: [-90, -100], aR: [20, 8] });
    add({ id: 'dire-non', n: 'Savoir dire non', cat: 'idee', k: 'non refuser résister pression du groupe influence tentation courage camarades école', w: 'NON !',
      m: 'Quand les autres te poussent à mal agir, tu peux dire non. Il faut du courage, et Jéhovah en donne.', r: 'Proverbes 1:10',
      steps: [
        S('Un bonhomme, bien droit.', a.body, a.head, a.legs),
        S('Un bras tendu, la main levée : stop.', a.arms),
        S('En face, deux autres.', b.body, b.head, b.legs, c.body, c.head, c.legs),
        S('Ils tendent le bras vers lui : « Allez, viens ! »', b.arms, c.arms),
        S('Un visage décidé : deux yeux et une bouche bien droite. Et le sol.', face(a, 'calme'), GROUND),
        S('Sa réponse, en rouge, dans une bulle.', K(T(54, 30, 19, 'NON !', 50), 'r'), E(54, 24, 36, 16), L(46, 40, 48, 52))] });
  })();
  (function () {
    var c = fig({ x: 60, y: 132, s: 0.74, aL: [-20, -8], aR: [20, 8] });
    var g = fig({ x: 132, y: 124, s: 0.9, dir: -1, aL: [-70, -60], aR: [20, 8] });
    add({ id: 'en-parler', n: 'En parler', cat: 'idee', kid: 1, k: 'parler confier moqueries harcèlement harcelé seul solitude problème aide parents adulte confiance école', w: 'J’EN PARLE',
      m: 'Si on se moque de toi ou si on te fait du mal, ne reste pas seul. Parles-en à tes parents ou à un adulte en qui tu as confiance.', r: 'Ecclésiaste 4:9, 10',
      steps: [
        S('Un petit bonhomme, le visage triste : quelque chose ne va pas.', c.body, c.head, c.legs, c.arms, face(c, 'triste')),
        S('À côté, un grand : un parent, ou un adulte de confiance.', g.body, g.head, g.legs),
        S('Le grand tend le bras vers lui, et il sourit.', g.arms, face(g)),
        S('Une bulle au-dessus du petit : il raconte.', E(48, 42, 28, 15), L(52, 57, 56, 70), D(38, 42, 2.5), D(48, 42, 2.5), D(58, 42, 2.5)),
        S('Un cœur, et le sol.', K(heart(98, 30, 10), 'r'), GROUND)] });
  })();
  add({ id: 'garder-calme', n: 'Garder son calme', cat: 'idee', kid: 1, k: 'colère calme se calmer énervé maîtrise de soi respirer compter dispute fâché', w: 'CALME',
    m: 'Quand la colère monte, on s’arrête, on respire, et on répond doucement. Une réponse douce calme tout le monde.', r: 'Proverbes 15:1',
    steps: [
      S('Un rond, des sourcils qui descendent vers le nez, une bouche serrée : la colère monte.', C(48, 84, 30), L(32, 68, 44, 74), L(64, 68, 52, 74), D(40, 80, 3), D(56, 80, 3), K(L(38, 98, 58, 98), 'r')),
      S('Trois petits ronds qui montent : il souffle.', K([C(86, 62, 4), C(97, 52, 6), C(111, 42, 8)], 'gris')),
      S('Une flèche : la colère passe.', K(arrow(86, 86, 112, 86, 9), 'o')),
      S('Un deuxième rond : le même visage, mais calme. Des sourcils plats, un petit sourire.', C(152, 84, 30), L(136, 70, 148, 70), L(156, 70, 168, 70), D(144, 80, 3), D(160, 80, 3), Q(142, 96, 152, 104, 162, 96)),
      S('Dessous, écris 1, 2, 3 : compter aide à se calmer.', T(100, 150, 22, '1 · 2 · 3', 120))] });
  add({ id: 'temps', n: 'Bien utiliser son temps', cat: 'idee', k: 'temps horloge heure organiser devoirs priorités important remettre à plus tard programme', w: 'D’ABORD L’IMPORTANT',
    m: 'Le temps est précieux : on ne peut pas tout faire. On commence par ce qui compte le plus.', r: 'Éphésiens 5:15, 16',
    steps: [
      S('Un grand rond : une horloge.', C(62, 92, 44)),
      S('Quatre petits traits, pour les heures.', L(62, 54, 62, 62), L(62, 122, 62, 130), L(24, 92, 32, 92), L(92, 92, 100, 92), N('Deux aiguilles, et un point au milieu.'), L(62, 92, 62, 68), L(62, 92, 80, 100), D(62, 92, 3)),
      S('À côté, trois cases : trois choses à faire.', R(124, 56, 16, 16, 2), R(124, 86, 16, 16, 2), R(124, 116, 16, 16, 2)),
      S('Un trait après chaque case : c’est là qu’on écrit.', L(148, 64, 188, 64), L(148, 94, 188, 94), L(148, 124, 188, 124)),
      S('Coche la première, en vert : le plus important d’abord.', K(L(126, 63, 131, 69, 142, 52), 'g'))] });
  add({ id: 'ecrans', n: 'Les écrans', cat: 'idee', k: 'écran écrans téléphone portable tablette jeux vidéo réseaux sociaux internet éteindre temps', w: 'C’EST MOI QUI DÉCIDE',
    m: 'Un écran est utile, mais il prend vite toute la place. C’est toi qui décides quand l’éteindre, pas lui.', r: '1 Corinthiens 6:12',
    steps: [
      S('Un rectangle arrondi : le téléphone.', R(70, 30, 60, 112, 10)),
      S('L’écran : un rectangle dedans. Et un point en bas.', R(78, 42, 44, 78, 3), D(100, 131, 3)),
      S('Sur l’écran, le bouton pour éteindre : un rond ouvert en haut, et un trait.', K(['M90 72 A15 15 0 1 0 110 72', L(100, 60, 100, 82)], 'r')),
      S('Zzz : il dort. C’est toi qui l’as décidé.', K(T(152, 42, 18, 'zzz'), 'gris')),
      S('À la place : un livre et un ballon.', K([R(14, 122, 38, 28, 2), L(33, 122, 33, 150)], 'b'), K([C(164, 136, 16), Q(150, 128, 164, 136, 178, 128), Q(150, 144, 164, 136, 178, 144)], 'o'))] });

  /* ================= PERSONNAGES ================= */
  function person(c, o, extra) {
    var f = fig(o);
    c.cat = c.cat || 'perso';
    c.steps = figSteps(f, o.robe, extra ? extra(f, f.pts) : []);
    /* c.say : ce qu'il faut regarder à chaque partie du corps (pourquoi ce dos, ces jambes, ces bras disent ce mouvement). */
    if (c.say) c.steps.forEach(function (s) { var x = flat(s.p)[0], part = x && x.g && x.g[1]; if (part && c.say[part]) s.t = c.say[part]; });
    if (c.cat === 'perso' && !c.noName) c.steps.push(NAME(c.n));
    add(c);
  }

  person({ id: 'bonhomme', n: 'Un bonhomme', noName: 1, kid: 1, k: 'personne quelqu’un homme femme gens humain debout méthode du rectangle dave gray',
    tip: 'C’est la méthode de Dave Gray, expliquée par Mike Rohde : le corps, le cou, la tête, les jambes, les bras, le visage. Rectangle droit : il est calme. Rectangle penché : il bouge.' },
    { x: 100, y: 116, s: 1.35 }, function (f) { return [S('Deux yeux et un sourire.', face(f)), S('Un petit trait pour le nez : il montre de quel côté le bonhomme regarde.', nose(f))]; });

  add({ id: 'bonhomme-etoile', n: 'Un bonhomme étoile', cat: 'perso', kid: 1, k: 'personne quelqu’un gens humain méthode de l’étoile rapide foule',
    tip: 'La méthode de l’étoile : un rond, puis un seul trait qui fait les bras et les jambes. Ceux qui dessinent en direct l’utilisent beaucoup.', steps: [
      S('Un rond pour la tête.', C(100, 48, 17)),
      S('Depuis le cou : une pointe pour le bras, une pointe pour la jambe.', L(92, 68, 46, 86, 84, 98, 64, 162, 100, 124)),
      S('Pareil de l’autre côté, et on revient au cou.', L(100, 124, 136, 162, 116, 98, 154, 86, 108, 68)),
      S('Deux yeux et un sourire.', D(94, 45, 2.5), D(106, 45, 2.5), Q(93, 53, 100, 59, 107, 53))] });

  /* ---------- Choisis ton bonhomme : quatre façons, toujours dessinées pareil quel que soit le style ---------- */
  (function () {
    var F = window.DTF.FIGS || {}, rect = F.rect || fig, stick = F.baton || fig, bean = F.haricot || fig, eyes = F.face || face, nez = F.nose || nose;
    /* Le bonhomme étoile : un rond, puis un seul trait. p = où sont les mains et les pieds. */
    function etoile(cx, cy, s, p) {
      p = p || {};
      var P = function (q) { return [cx + q[0] * s, cy + q[1] * s]; };
      var hl = P(p.hl || [-54, 38]), hr = P(p.hr || [54, 38]), fl = P(p.fl || [-36, 114]), fr = P(p.fr || [36, 114]);
      var a = P([-8, 20]), b = P([-16, 50]), c = P([0, 76]), e = P([16, 50]), g = P([8, 20]);
      /* Petit bonhomme, feutre plus fin : sinon le visage se bouche. */
      var k = Math.max(0.5, Math.min(1, 0.15 + 0.85 * s * 1.13)), pen = function (p) { return k < 1 ? W(p, Math.round(50 * k) / 10)[0] : p; };
      var eye = function (x) { var o = D(x, cy - 3 * s, Math.max(1.1, 2.5 * s)); if (k < 1) o.sw = Math.round(20 * k) / 10; return o; };
      return { head: pen(C(cx, cy, 17 * s)), body: pen(L(a[0], a[1], hl[0], hl[1], b[0], b[1], fl[0], fl[1], c[0], c[1], fr[0], fr[1], e[0], e[1], hr[0], hr[1], g[0], g[1])),
        face: [eye(cx - 6 * s), eye(cx + 6 * s), { d: Q(cx - 7 * s, cy + 5 * s, cx, cy + 11 * s, cx + 7 * s, cy + 5 * s), sw: Math.round(34 * k) / 10 }] };
    }
    var all = function (f) { return [f.body, f.head, f.legs, f.arms, eyes(f)]; };
    var UP = { aL: [-150, -170], aR: [150, 170] }, WALK = { lean: 5, lL: [-22, -34], lR: [24, 8], aL: [-28, -12], aR: [34, 60] },
      RUN = { lean: 20, lL: [-45, -100], lR: [62, 8], aL: [-62, -110], aR: [58, 150] };
    var at = function (x, o) { var r = { x: x, y: 133, s: 0.75 }; for (var k in o) r[k] = o[k]; return r; };
    var speed = [L(128, 96, 140, 96), L(124, 108, 136, 108)];

    (function () {
      var f = stick({ x: 100, y: 116, s: 1.35 });
      add({ id: 'bonhomme-baton', n: 'Un bonhomme-bâton', cat: 'perso', kid: 1, k: 'personne quelqu’un gens humain bâton allumette fil de fer rapide simple',
        tip: 'Le plus rapide de tous : cinq traits et un rond. Parfait pour prendre des notes pendant un discours. Si tu veux que tous les dessins de l’app l’utilisent, choisis le style « Bonhomme-bâton ».', steps: [
          S('Un trait bien droit : le corps.', f.body), S('Un rond posé sur le trait : la tête.', f.head),
          S('Deux jambes qui partent du bas du trait, avec les pieds.', f.legs), S('Deux bras qui partent du haut du trait.', f.arms),
          S('Deux yeux et un sourire.', eyes(f)), S('Un petit trait pour le nez : il montre de quel côté il regarde.', nez(f))] });
    })();

    (function () {
      var f = bean({ x: 100, y: 122, s: 1.35 });
      add({ id: 'bonhomme-haricot', n: 'Un bonhomme haricot', cat: 'perso', kid: 1, k: 'personne quelqu’un gens humain haricot patate goutte rond rigolo simple',
        tip: 'Ici, la tête et le corps ne font qu’une seule forme, comme un haricot. Il est rond et rigolo : les plus jeunes l’aiment beaucoup. Penche le haricot, et il bouge.', steps: [
          S('Un grand haricot debout : c’est la tête et le corps en même temps.', f.body),
          S('Deux yeux et un sourire, tout en haut du haricot.', eyes(f)),
          S('Deux jambes, avec les pieds.', f.legs), S('Deux bras, sur les côtés.', f.arms)] });
    })();

    add({ id: 'quatre-bonshommes', n: 'Quatre bonshommes', cat: 'perso', k: 'choisir bonhomme rectangle bâton étoile haricot méthodes comparer préféré',
      tip: 'Aucun n’est meilleur que les autres. Essaie les quatre, puis garde celui que ta main dessine le plus vite : c’est avec lui que tu prendras tes notes.', steps: (function () {
        var a = rect({ x: 30, y: 122, s: 0.62 }), b = stick({ x: 76, y: 122, s: 0.62 }), c = etoile(124, 91, 0.5), e = bean({ x: 170, y: 122, s: 0.62 });
        return [S('Le bonhomme rectangle : un corps, un cou, une tête, des jambes, des bras.', all(a), T(30, 178, 13, 'rectangle')),
          S('Le bonhomme-bâton : un seul trait pour le corps.', K(all(b), 'b'), K(T(76, 178, 13, 'bâton'), 'b')),
          S('Le bonhomme étoile. D’abord un rond : la tête.', K(c.head, 'o')), S('Puis un seul trait qui fait tout le tour : les bras et les jambes.', K(c.body, 'o')), S('Le visage.', K(c.face, 'o')), S('Écris : « étoile ».', K(T(124, 178, 13, 'étoile'), 'o')),
          S('Le bonhomme haricot : la tête et le corps en une seule forme.', K([e.body, eyes(e), e.legs, e.arms], 'g'), K(T(170, 178, 13, 'haricot'), 'g'))];
      })() });

    add({ id: 'baton-bouge', n: 'Le bonhomme-bâton bouge', cat: 'perso', k: 'bâton bouger mouvement lever les bras marcher courir poses actions',
      tip: 'Le corps reste un trait. Ce sont les bras et les jambes qui racontent : levés, il est content ; pliés, il avance.', steps: (function () {
        var a = stick(at(38, UP)), b = stick(at(98, WALK)), c = stick(at(160, RUN));
        return [S('Les bras levés : il est content.', all(a)), S('Une jambe devant, une jambe derrière : il marche.', all(b)),
          S('Le trait du corps penche, les jambes sont pliées : il court.', all(c), speed), S('Le sol.', GROUND)];
      })() });

    add({ id: 'haricot-bouge', n: 'Le bonhomme haricot bouge', cat: 'perso', k: 'haricot bouger mouvement lever les bras marcher courir poses actions',
      tip: 'Pour le faire bouger, penche le haricot. Plus il penche, plus il va vite.', steps: (function () {
        var a = bean(at(38, UP)), b = bean(at(98, WALK)), c = bean(at(160, RUN));
        var one = function (f) { return [f.body, eyes(f), f.legs, f.arms]; };
        return [S('Les bras levés : il est content.', one(a)), S('Une jambe devant, une jambe derrière : il marche.', one(b)),
          S('Le haricot penche, les jambes sont pliées : il court.', one(c), N('Derrière lui, des traits de vitesse.'), speed), S('Le sol.', GROUND)];
      })() });

    add({ id: 'etoile-bouge', n: 'Le bonhomme étoile bouge', cat: 'perso', k: 'étoile bouger mouvement lever les bras marcher courir poses actions',
      tip: 'Avec l’étoile, on déplace seulement les quatre pointes : les deux mains et les deux pieds.', steps: (function () {
        var a = etoile(36, 108, 0.5, { hl: [-44, -8], hr: [44, -8] }), b = etoile(98, 108, 0.5, { fl: [-40, 110], fr: [34, 114], hl: [-48, 52], hr: [50, 30] }),
          c = etoile(162, 110, 0.5, { fl: [-58, 92], fr: [30, 112], hl: [-52, 14], hr: [50, 56] });
        var one = function (f) { return [f.head, f.body, f.face]; };
        return [S('Les deux pointes des mains vers le haut : il est content.', one(a)), S('Les pointes des pieds écartées, une main devant : il marche.', one(b)),
          S('Un pied loin derrière, les mains qui balancent : il court.', one(c), N('Derrière lui, des traits de vitesse.'), speed), S('Le sol.', GROUND)];
      })() });
  })();

  person({ id: 'moise', n: 'Moïse', kid: 1, k: 'moise bâton tablettes dix commandements loi mer rouge égypte pharaon', r: 'Exode 14:16 ; Exode 31:18',
    tip: 'Le détail qui fait reconnaître Moïse : son bâton et les deux tablettes.' },
    { x: 84, robe: 1, aR: [60, 100], aL: [-35, -70] }, function (f, p) {
      var x = p.hr[0], y = p.hr[1], a = p.hl[0], b = p.hl[1];
      return [S('Deux yeux et une grande barbe.', beard(f)),
        S('Un grand bâton dans sa main.', K([L(x, y - 44, x, 160), Q(x, y - 44, x + 2, y - 62, x + 16, y - 50)], 'o')),
        S('Deux tablettes, avec des lignes.', 'M' + (a - 26) + ' ' + (b + 16) + ' v-26 q10 -14 20 0 v26 Z', 'M' + (a - 6) + ' ' + (b + 16) + ' v-26 q10 -14 20 0 v26 Z',
          L(a - 21, b - 4, a - 11, b - 4), L(a - 21, b + 5, a - 11, b + 5), L(a - 1, b - 4, a + 9, b - 4), L(a - 1, b + 5, a + 9, b + 5))];
    });

  person({ id: 'noe', n: 'Noé', kid: 1, k: 'noe arche déluge animaux pluie arc-en-ciel', r: 'Genèse 6 à 9',
    tip: 'Le détail qui fait reconnaître Noé : l’arche.' },
    { x: 42, y: 152, s: 0.78, robe: 1, aR: [70, 110] }, function (f) {
      return [S('Deux yeux et une barbe.', beard(f)),
        S('L’arche : une immense boîte, avec un toit et une porte.', K([R(92, 112, 100, 40, 3), L(86, 112, 142, 98, 198, 112), R(156, 120, 16, 20, 2)], 'o')),
        S('Un arc-en-ciel.', K('M92 70 A50 50 0 0 1 190 70', 'r'), K('M104 70 A38 38 0 0 1 178 70', 'y'), K('M116 70 A26 26 0 0 1 166 70', 'b'))];
    });

  person({ id: 'abraham', n: 'Abraham', k: 'abraham étoiles promesse ami de dieu sara tente foi', r: 'Genèse 15:5',
    tip: 'Le détail qui fait reconnaître Abraham : il regarde les étoiles.' },
    { x: 70, robe: 1, aR: [150, 165] }, function (f) {
      return [S('Deux yeux et une barbe.', beard(f)),
        S('Des étoiles : sa famille deviendra aussi nombreuse qu’elles.', K([star(140, 34, 12), star(172, 62, 9), star(118, 66, 7), star(168, 20, 6)], 'y')),
        S('Une tente derrière lui.', Z(120, 160, 152, 104, 186, 160), L(152, 104, 152, 160))];
    });

  person({ id: 'joseph', n: 'Joseph', kid: 1, k: 'joseph beau vêtement long frères égypte rêves esclave prison', r: 'Genèse 37',
    tip: 'Le détail qui fait reconnaître Joseph : le beau vêtement long offert par son père. La Bible ne dit pas ses couleurs : décore-le comme tu veux.' },
    { x: 100, robe: 1, aL: [-40, -20], aR: [40, 20] }, function (f) {
      return [S('Décore son beau vêtement long. Change de couleur à chaque trait !', K(L(88, 96, 112, 96), 'r'), K(L(87, 110, 113, 110), 'y'), K(L(86, 124, 114, 124), 'b'), K(L(85, 138, 115, 138), 'g')),
        S('Deux yeux et un sourire.', face(f))];
    });

  person({ id: 'david', n: 'David', kid: 1, k: 'david berger fronde pierre goliath roi harpe psaumes', r: '1 Samuel 17',
    tip: 'Le détail qui fait reconnaître David : sa fronde. C’est une petite poche tenue par deux cordes. On y met une pierre, on fait tourner, et on lâche une corde.' },
    { x: 70, aR: [110, 125], aL: [-30, -10], lL: [-12, -4], lR: [14, 4] }, function (f, p) {
      var x = p.hr[0], y = p.hr[1];
      return [S('La fronde : deux cordes qui pendent de sa main.', K([L(x, y, x - 8, y + 34), L(x, y, x + 8, y + 34)], 'o')),
        S('Au bout, une petite poche, avec une pierre dedans.', K({ d: Q(x - 10, y + 33, x, y + 50, x + 10, y + 33), sw: 7 }, 'o'), D(x, y + 34, 5)),
        S('Deux petits traits courbes de chaque côté : elle se balance, il va la faire tourner.', K([Q(x - 20, y + 26, x - 22, y + 42, x - 12, y + 52), Q(x + 20, y + 26, x + 22, y + 42, x + 12, y + 52), Q(x - 30, y + 30, x - 32, y + 44, x - 24, y + 54), Q(x + 30, y + 30, x + 32, y + 44, x + 24, y + 54)], 'gris')),
        S('Cinq pierres par terre.', D(142, 158, 4), D(153, 158, 4), D(164, 158, 4), D(175, 158, 4), D(186, 158, 4), N('Un sourire.'), face(f))];
    });

  person({ id: 'goliath', n: 'Goliath', kid: 1, k: 'goliath géant philistin lance armure grand ennemi', r: '1 Samuel 17',
    tip: 'Le détail qui fait reconnaître Goliath : il est énorme. Dessine-le jusqu’en haut de la feuille.' },
    { x: 78, y: 112, s: 1.25, aR: [50, 120], aL: [-25, -10] }, function (f, p) {
      var x = p.hr[0], h = p.h, r = p.r, dv = fig({ x: 168, y: 142, s: 0.5 });
      return [S('Une très longue lance.', L(x, 14, x, 162), K(Z(x - 7, 26, x, 6, x + 7, 26), 'gris')),
        S('Un casque.', K(['M' + (h[0] - r) + ' ' + (h[1] - 2) + ' Q' + h[0] + ' ' + (h[1] - r * 2.1) + ' ' + (h[0] + r) + ' ' + (h[1] - 2), L(h[0] - r - 3, h[1] - 2, h[0] + r + 3, h[1] - 2)], 'gris')),
        S('Des sourcils fâchés.', L(h[0] - 9, h[1] + 2, h[0] - 2, h[1] + 6), L(h[0] + 13, h[1] + 2, h[0] + 6, h[1] + 6), D(h[0] - 4, h[1] + 9, 2), D(h[0] + 8, h[1] + 9, 2), L(h[0] - 3, h[1] + 18, h[0] + 9, h[1] + 18)),
        S('À côté, David, tout petit. C’est lui qui montre que Goliath est énorme.', dv.body, dv.head, dv.legs, dv.arms)];
    });

  person({ id: 'samson', n: 'Samson', k: 'samson fort force cheveux colonnes philistins juge', r: 'Juges 16',
    tip: 'Le détail qui fait reconnaître Samson : ses longs cheveux et les deux colonnes.' },
    { x: 100, aL: [-90, -90], aR: [90, 90], lL: [-14, -6], lR: [14, 6] }, function (f) {
      return [S('De très longs cheveux, et un visage qui force.', hair(f), face(f, 'calme')),
        S('Deux colonnes qu’il pousse, avec un chapeau carré en haut.', K([R(34, 30, 22, 132, 3), R(144, 30, 22, 132, 3), R(26, 18, 38, 12, 3), R(136, 18, 38, 12, 3)], 'gris')),
        S('Des fissures : ça craque !', L(40, 60, 50, 70, 42, 82), L(160, 96, 150, 106, 158, 118))];
    });

  person({ id: 'samuel', n: 'Samuel', kid: 1, k: 'samuel enfant garçon écoute jéhovah parle tabernacle héli éli', r: '1 Samuel 3',
    tip: 'Le détail qui fait reconnaître Samuel : c’est un enfant, et une voix l’appelle par son prénom, la nuit.' },
    { x: 84, y: 128, s: 0.8, aR: [150, 200], lL: [-6, 0], lR: [6, 0] }, function (f) {
      return [S('Deux yeux et une bouche ronde : il est étonné.', face(f, 'oh')),
        S('Une bulle qui vient d’en haut.', 'M112 22 H180 Q190 22 190 32 V54 Q190 64 180 64 H140 L122 80 L128 64 H112 Q102 64 102 54 V32 Q102 22 112 22 Z'),
        S('Dans la bulle : son prénom.', K(T(146, 51, 17, 'Samuel !', 68), 'r'))];
    });

  person({ id: 'ruth', n: 'Ruth', k: 'ruth noémi orge épis champ glaner boaz fidèle', r: 'Ruth 1 et 2',
    tip: 'Le détail qui fait reconnaître Ruth : les épis d’orge qu’elle ramasse dans le champ.' },
    { x: 86, robe: 1, aR: [50, 110], aL: [-20, -8] }, function (f, p) {
      var x = p.hr[0], y = p.hr[1];
      return [S('De longs cheveux.', hair(f)),
        S('Un grand épi d’orge dans sa main. D’abord la tige.', K([L(x, y + 12, x + 8, y - 56), N('Des grains des deux côtés, et un tout en haut.'), E(x - 3, y - 12, 4, 8), E(x + 12, y - 16, 4, 8), E(x, y - 32, 4, 8), E(x + 15, y - 36, 4, 8), E(x + 9, y - 62, 4, 8),
          N('Deux petits poils au bout.'), L(x + 9, y - 70, x + 6, y - 84), L(x + 9, y - 70, x + 14, y - 84)], 'y')),
        S('Un sourire.', face(f))];
    });

  person({ id: 'marie', n: 'Marie', kid: 1, k: 'marie mère de jésus bébé naissance bethléem joseph ange gabriel', r: 'Luc 1:30-38 ; 2:7',
    tip: 'Le détail qui fait reconnaître Marie : le bébé Jésus dans ses bras.' },
    { x: 100, robe: 1, aL: [35, 95], aR: [-35, -95] }, function (f, p) {
      var y = (p.hl[1] + p.hr[1]) / 2 - 4;
      return [S('De longs cheveux, deux yeux et un sourire.', hair(f), face(f)),
        S('Dans ses bras, un bébé bien enveloppé : un ovale couché.', K(E(102, y, 19, 9), 'b')),
        S('La tête du bébé : un petit rond, au bout.', C(78, y - 3, 7))];
    });
  person({ id: 'miriam', n: 'Miriam', k: 'miriam sœur de moïse aaron tambourin chanter danser mer rouge', r: 'Exode 15:20, 21',
    tip: 'Le détail qui fait reconnaître Miriam : son tambourin. Après la traversée de la mer Rouge, elle a chanté pour Jéhovah.' },
    { x: 92, robe: 1, aL: [-30, -10], aR: [110, 150] }, function (f, p) {
      var x = p.hr[0] + 12, y = p.hr[1] - 12;
      return [S('De longs cheveux, deux yeux et un grand sourire.', hair(f), face(f)),
        S('Dans sa main levée, un tambourin : un rond.', K(C(x, y, 15), 'o')),
        S('Des petits ronds sur le bord : ils tintent.', K([C(x - 15, y, 3), C(x + 15, y, 3), C(x, y - 15, 3), C(x, y + 15, 3)], 'y')),
        S('Des notes de musique : elle chante.', L(x + 30, y - 34, x + 30, y - 16), D(x + 26, y - 15, 4), L(x - 14, y - 44, x - 14, y - 28), D(x - 18, y - 27, 4))];
    });
  person({ id: 'esther', n: 'Esther', k: 'esther reine couronne mardochée roi courage sauver son peuple', r: 'Esther 2:17 ; 4:14-16',
    tip: 'Le détail qui fait reconnaître Esther : sa coiffure de reine. La Bible dit que le roi lui a mis le « turban royal » sur la tête.' },
    { x: 100, robe: 1, aL: [-30, -10], aR: [30, 10] }, function (f) {
      return [S('De longs cheveux.', hair(f)),
        S('Sa coiffure de reine : une couronne.', K(crownOn(f), 'y')),
        S('Un sourire, et une ceinture.', face(f), K(L(86, 108, 114, 108), 'v'))];
    });

  person({ id: 'elie', n: 'Élie', k: 'elie élie prophète feu autel carmel baal corbeaux', r: '1 Rois 18',
    tip: 'Le détail qui fait reconnaître Élie : le feu qui tombe du ciel sur l’autel.' },
    { x: 56, robe: 1, aL: [-150, -165], aR: [150, 165] }, function (f) {
      return [S('Deux yeux et une barbe.', beard(f)),
        S('Un autel : de grosses pierres empilées.', K([R(108, 142, 26, 20, 6), R(136, 142, 26, 20, 6), R(164, 142, 24, 20, 6), R(120, 120, 28, 20, 6), R(150, 120, 28, 20, 6)], 'gris')),
        S('Le feu de Jéhovah descend du ciel sur l’autel.', K('M149 118 Q122 94 144 66 Q146 86 156 76 Q176 100 149 118 Z', 'o'), K([L(134, 10, 143, 52), L(152, 6, 152, 50), L(170, 10, 161, 54)], 'r'))];
    });

  person({ id: 'daniel', n: 'Daniel', kid: 1, k: 'daniel lions fosse prier babylone fidèle ange', r: 'Daniel 6',
    tip: 'Le détail qui fait reconnaître Daniel : les lions ne lui font rien. L’ange de Jéhovah a fermé leur gueule.' },
    { x: 62, robe: 1, aL: [40, 150], aR: [20, 150] }, function (f) {
      var l = lionHead(146, 124, 22, 'dort');
      return [S('Deux yeux et une barbe : Daniel prie, bien calme.', beard(f, 1)),
        S('Un lion : un rond pour la tête, deux oreilles.', l.head),
        S('La crinière : des bosses tout autour.', l.mane),
        S('Le lion dort : deux yeux fermés, un nez, une bouche.', l.eyes, l.nose, K(T(182, 76, 18, 'zzz'), 'gris'))];
    });

  (function () {
    var f = fig({ x: 104, y: 112, s: 0.5, aL: [40, 150], aR: [20, 150], lL: [-8, 0], lR: [8, 0] });
    add({ id: 'jonas', n: 'Jonas', cat: 'perso', kid: 1, k: 'jonas poisson baleine ninive mer prière ventre', r: 'Jonas 1 et 2',
      tip: 'Le détail qui fait reconnaître Jonas : il est tout petit dans un énorme poisson.', steps: [
        S('Un énorme poisson : un grand ovale.', K(E(96, 100, 78, 50), 'b')),
        S('La queue : un triangle.', K(Z(172, 100, 196, 70, 196, 130), 'b')),
        S('Un œil et une bouche.', D(46, 84, 5), K(Q(22, 108, 44, 124, 66, 112), 'b')),
        S('Jonas, tout petit, dans le ventre du poisson.', f.body, f.head, f.legs),
        S('Il prie : les mains jointes.', f.arms),
        S('Des vagues.', K('M10 166 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0', 'b')), NAME('Jonas', 196)] });
  })();

  person({ id: 'josue', n: 'Josué', k: 'josué jéricho muraille murailles trompette cor prêtres mur tomber crier', r: 'Josué 6',
    tip: 'Le détail qui fait reconnaître Josué : la muraille de Jéricho qui tombe. Ce sont les prêtres qui sonnent du cor ; Josué, lui, donne l’ordre de crier.' },
    { x: 46, y: 124, aR: [125, 165], aL: [-20, -8] }, function (f, p) {
      return [S('Le bras levé et la bouche ouverte : il donne l’ordre de crier.', face(f, 'oh')),
        S('Une bulle : « CRIEZ ! »', 'M88 14 H170 Q180 14 180 24 V44 Q180 54 170 54 H104 L84 68 L90 54 H88 Q78 54 78 44 V24 Q78 14 88 14 Z', K(T(129, 42, 20, 'CRIEZ !', 76), 'r')),
        S('La muraille de Jéricho : un grand rectangle.', K([R(128, 70, 56, 92, 2), N('Des traits couchés, puis des petits traits debout : de grosses pierres.'), L(128, 93, 184, 93), L(128, 116, 184, 116), L(128, 139, 184, 139), L(156, 70, 156, 93), L(142, 93, 142, 116), L(170, 93, 170, 116), L(156, 116, 156, 139)], 'gris')),
        S('Une grosse fissure : la muraille tombe !', K(L(150, 62, 160, 84, 146, 104, 162, 128, 150, 150), 'r'))];
    });

  (function () {
    var f = fig({ x: 80, robe: 1, aL: [-60, -70], aR: [60, 70] });
    var c = fig({ x: 152, y: 132, s: 0.6, aL: [-150, -160], aR: [150, 160], lL: [-8, 0], lR: [8, 0] });
    add({ id: 'jesus', n: 'Jésus', cat: 'perso', kid: 1, k: 'jésus christ fils de dieu messie enseignant enfants roi', r: 'Marc 10:13-16',
      tip: 'Jésus aimait que les enfants viennent le voir. Dessine-le les bras ouverts.',
      steps: figSteps(f, 1, [
        S('Deux yeux et une barbe courte.', beard(f, 1)),
        S('Un enfant qui court vers lui, les bras en l’air.', c.body, c.head, c.legs, c.arms),
        S('Un cœur entre les deux.', K(heart(124, 54, 9), 'r')), NAME('Jésus')]) });
  })();

  (function () {
    var f = fig({ x: 92, y: 120, s: 0.9, aL: [-30, -60], aR: [70, 110] });
    add({ id: 'pierre', n: 'Pierre', cat: 'perso', k: 'pierre apôtre pêcheur bateau filet poissons simon', r: 'Luc 5:1-11',
      tip: 'Le détail qui fait reconnaître Pierre : le bateau et le filet de pêche.', steps: [
        S('Un rectangle : le corps.', f.body),
        S('Un petit cou et un rond : la tête.', f.head),
        S('Deux bras.', f.arms),
        S('Le bateau, devant ses jambes.', K('M30 118 H170 Q160 156 132 156 H68 Q40 156 30 118 Z', 'o')),
        S('Un filet qui pend du bateau : un quadrillage.', Z(128, 118, 182, 118, 174, 160, 136, 160), L(146, 118, 149, 160), L(164, 118, 161, 160), L(131, 132, 179, 132), L(134, 146, 176, 146)),
        S('Des vagues et un poisson.', K(WAVES, 'b'), K(['M150 180 q12 -10 24 0 q-12 10 -24 0 Z', L(174, 180, 184, 174, 184, 186, 174, 180)], 'b')), NAME('Pierre', 24)] });
  })();

  person({ id: 'paul', n: 'Paul', k: 'paul apôtre saul lettres écrire voyages missionnaire rouleau', r: 'Actes 9 ; 2 Thessaloniciens 3:17',
    tip: 'Le détail qui fait reconnaître Paul : il écrit des lettres aux assemblées.' },
    { x: 70, robe: 1, aR: [60, 110], aL: [-20, -8] }, function (f, p) {
      var x = p.hr[0], y = p.hr[1];
      return [S('Deux yeux et une barbe.', beard(f)),
        S('Une grande feuille devant lui.', R(x + 6, y - 6, 52, 66, 3)),
        S('Des lignes : sa lettre.', L(x + 16, y + 10, x + 48, y + 10), L(x + 16, y + 24, x + 48, y + 24), L(x + 16, y + 38, x + 38, y + 38)),
        S('Un roseau taillé dans sa main, pour écrire.', K(L(x + 2, y + 6, x + 14, y - 30), 'o'))];
    });

  (function () {
    var a = fig({ x: 44, y: 126, s: 0.72, aR: [60, 100], lL: [-5, 0], lR: [5, 0] }), e = fig({ x: 158, y: 126, s: 0.72, aL: [-60, -100], lL: [-5, 0], lR: [5, 0] });
    add({ id: 'adam-eve', n: 'Adam et Ève', cat: 'perso', k: 'adam ève eve jardin éden arbre fruit désobéir premier homme', r: 'Genèse 2 et 3',
      tip: 'Le détail qui fait reconnaître Adam et Ève : l’arbre et son fruit.', steps: [
        S('Un arbre au milieu : un tronc.', K([L(94, 160, 96, 96), L(108, 160, 106, 96)], 'o')),
        S('Le feuillage : un gros nuage.', K(cloud(101, 62, 96, 70), 'g')),
        S('Des fruits.', K([D(84, 62, 5), D(112, 50, 5), D(118, 76, 5)], 'r')),
        S('Adam, à gauche.', a.body, a.head, a.legs, a.arms),
        S('Ève, à droite, avec de longs cheveux.', e.body, e.head, e.legs, e.arms, hair(e)),
        S('Le sol.', GROUND), NAME('Adam et Ève', 0, 1)] });
  })();

  person({ id: 'ange', noName: 1, n: 'Un ange', kid: 1, k: 'ange anges messager gabriel ciel protéger', r: 'Psaume 34:7',
    tip: 'Un ange vient du ciel : dessine de la lumière autour de lui et un nuage sous ses pieds.' },
    { x: 100, y: 142, robe: 1, aL: [-70, -60], aR: [70, 60] }, function (f) {
      return [S('De la lumière tout autour.', K(rays(100, 62, 22, 36, [0, 45, -45, 90, -90]), 'y'), K([L(62, 110, 48, 114), L(138, 110, 152, 114)], 'y')),
        S('Un sourire.', face(f)),
        S('Un nuage sous ses pieds.', K(cloud(100, 168, 110, 30), 'b'))];
    });

  (function () {
    add({ id: 'rahab', n: 'Rahab', cat: 'perso', k: 'rahab jéricho fenêtre cordon corde rouge écarlate espions sauvée', r: 'Josué 2',
      tip: 'Le détail qui fait reconnaître Rahab : le cordon rouge attaché à sa fenêtre. Sa maison était sur la muraille.', steps: [
        S('Un mur en briques.', K([R(30, 14, 140, 162, 2), L(30, 60, 62, 60), L(138, 60, 170, 60), L(30, 100, 62, 100), L(138, 100, 170, 100), L(30, 140, 170, 140)], 'gris')),
        S('Une fenêtre.', R(64, 40, 72, 66, 4)),
        S('Rahab regarde par la fenêtre.', C(100, 74, 15), 'M76 106 Q76 92 100 92 Q124 92 124 106'),
        S('De longs cheveux et un sourire.', Q(88, 64, 78, 80, 84, 96), Q(112, 64, 122, 80, 116, 96), D(95, 72, 2.5), D(105, 72, 2.5), Q(94, 80, 100, 85, 106, 80)),
        S('Un cordon qui pend. Fais-le en rouge !', K('M112 106 q10 14 0 28 t0 28', 'r')), NAME('Rahab', 199)] });
  })();

  /* ================= ACTIONS ================= */
  function action(c, o, extra) { c.cat = 'action'; person(c, o, extra); }

  action({ id: 'marcher', n: 'Marcher', kid: 1, k: 'marche avancer aller se promener chemin marcher avec dieu',
    tip: 'À réutiliser partout : dos un peu penché vers l’avant + une jambe devant, une jambe derrière = quelqu’un qui avance. Les bras font l’inverse des jambes.',
    say: { body: 'Le corps, un tout petit peu penché vers l’avant : il va quelque part.', legs: 'Une jambe devant, une jambe derrière : c’est ça qui dit « il marche ».', arms: 'Les bras font l’inverse des jambes : un devant, un derrière.' } },
    { x: 100, lean: 5, lL: [-22, -34], lR: [24, 8], aL: [-28, -12], aR: [34, 60] },
    function () { return [S('Le sol, et des petits traits derrière lui : il avance.', GROUND, L(40, 100, 54, 100), L(34, 116, 48, 116))]; });

  action({ id: 'courir', n: 'Courir', kid: 1, k: 'course vite rapide se dépêcher fuir courir vers but',
    tip: 'À réutiliser partout : plus le dos est penché, plus il va vite. Ajoute des genoux et des coudes pliés, et un pied qui ne touche plus le sol.',
    say: { body: 'Le corps, bien penché vers l’avant : plus il penche, plus il va vite.', legs: 'Les jambes très écartées, les genoux pliés. Un pied ne touche plus le sol.', arms: 'Les coudes pliés, un bras devant, un bras derrière.' } },
    { x: 104, y: 114, lean: 20, lL: [-45, -100], lR: [62, 8], aL: [-62, -110], aR: [58, 150] },
    function () { return [S('Des traits derrière lui : il va vite !', L(26, 84, 52, 84), L(18, 102, 46, 102), L(28, 120, 52, 120)), S('Le sol.', GROUND)]; });

  action({ id: 'prier', n: 'Prier à genoux', kid: 1, k: 'prière genoux s’agenouiller supplier demander parler à dieu',
    tip: 'À réutiliser partout : à genoux, le bas des jambes est couché sur le sol, vers l’arrière. Le bonhomme est donc plus bas que les autres.',
    say: { body: 'Le corps, droit, mais dessiné plus bas : à genoux, on est plus petit.', legs: 'Le bas des jambes est couché sur le sol, vers l’arrière.', arms: 'Les deux bras se rejoignent devant lui : les mains sont jointes.' } },
    { x: 104, y: 137, lL: [0, -90], lR: [10, -90], aL: [70, 165], aR: [62, 158] },
    function (f, p) {
      var h = p.h, r = p.r;
      return [S('Il est à genoux, les jambes posées par terre. Ses mains sont jointes devant lui.', GROUND),
        S('Les yeux fermés.', { d: Q(h[0] - r * 0.5, h[1], h[0] - r * 0.3, h[1] + r * 0.22, h[0] - r * 0.1, h[1]), sw: 3.4 }, { d: Q(h[0] + r * 0.2, h[1], h[0] + r * 0.4, h[1] + r * 0.22, h[0] + r * 0.6, h[1]), sw: 3.4 }),
        S('Une bulle qui monte, avec un cœur.', C(h[0] + 30, h[1] - 16, 4), C(h[0] + 44, h[1] - 30, 6), K(heart(h[0] + 64, h[1] - 44, 9), 'r'))];
    });

  action({ id: 'lire', n: 'Lire', kid: 1, k: 'lecture livre bible étudier étude lire la bible' },
    { x: 84, aL: [-10, 80], aR: [30, 80] },
    function (f, p) { var x = p.hr[0] + 20, y = p.hr[1] - 2; return [S('Un livre ouvert dans ses mains : deux pages bombées et un trait au milieu.', K(['M' + (x - 22) + ' ' + (y - 10) + ' Q' + (x - 11) + ' ' + (y - 18) + ' ' + x + ' ' + (y - 10) + ' Q' + (x + 11) + ' ' + (y - 18) + ' ' + (x + 22) + ' ' + (y - 10) + ' V' + (y + 13) + ' Q' + (x + 11) + ' ' + (y + 5) + ' ' + x + ' ' + (y + 13) + ' Q' + (x - 11) + ' ' + (y + 5) + ' ' + (x - 22) + ' ' + (y + 13) + ' Z', L(x, y - 10, x, y + 13)], 'b')), S('Deux yeux qui regardent le livre.', face(f))]; });

  action({ id: 'ecouter', n: 'Écouter', kid: 1, k: 'écoute attentif oreille entendre attention discours' },
    { x: 96, aR: [150, 200], aL: [-20, -8] },
    function (f, p) { return [S('Sa main est levée près de son oreille. Des vagues : un son arrive.', K([Q(p.h[0] + 26, p.h[1] - 12, p.h[0] + 36, p.h[1], p.h[0] + 26, p.h[1] + 12), Q(p.h[0] + 38, p.h[1] - 20, p.h[0] + 54, p.h[1], p.h[0] + 38, p.h[1] + 20)], 'b')), S('Deux yeux et un sourire.', face(f))]; });

  action({ id: 'parler', n: 'Parler', k: 'dire discours orateur enseigner expliquer prêcher bulle parole' },
    { x: 66, aR: [70, 130], aL: [-20, -8] },
    function (f) { return [S('Une bulle : ce qu’il dit.', 'M112 34 H178 Q188 34 188 44 V72 Q188 82 178 82 H136 L114 98 L122 82 H112 Q102 82 102 72 V44 Q102 34 112 34 Z'), S('Dans la bulle, un mot ou un dessin.', K(heart(145, 58, 11), 'r')), S('Une bouche ouverte.', face(f, 'oh'))]; });

  action({ id: 'chanter', n: 'Chanter', kid: 1, k: 'chant cantique louer louange musique joie notes' },
    { x: 90, aL: [-130, -150], aR: [130, 150] },
    function (f, p) { return [S('Une bouche ronde : il chante.', face(f, 'oh')), S('Des notes de musique.', K([L(142, 60, 142, 30, 160, 26, 160, 54), D(136, 60, 6), D(154, 54, 6), L(170, 96, 170, 72), D(165, 97, 5), Q(170, 72, 180, 74, 180, 84)], 'v'))]; });

  action({ id: 'donner', n: 'Donner', kid: 1, k: 'offrir cadeau généreux partager aider don générosité' },
    { x: 70, aL: [50, 100], aR: [40, 100] },
    function (f, p) { var x = p.hr[0], y = p.hr[1]; return [S('Un cadeau dans ses mains.', K([R(x + 2, y - 20, 34, 30, 3), L(x + 19, y - 20, x + 19, y + 10), 'M' + (x + 19) + ' ' + (y - 20) + ' q-12 -16 -8 -4 q4 6 8 4 q12 -16 8 -4 q-4 6 -8 4'], 'r')), S('Un sourire, et des petits traits : c’est une joie.', face(f), rays(x + 19, y - 30, 12, 22, [-35, 0, 35]))]; });

  (function () {
    var a = fig({ x: 62, y: 118, aR: [80, 100], aL: [-20, -8], lL: [-10, 0], lR: [12, 0] });
    var b = fig({ x: 138, y: 138, s: 0.85, lean: -22, lL: [0, 90], lR: [-30, 100], dir: -1, aL: [-80, -100], aR: [30, 20] });
    add({ id: 'aider', n: 'Aider', cat: 'action', kid: 1, k: 'aide relever soutenir secourir bonté consoler encourager', steps: [
      S('Un premier bonhomme, debout, le bras tendu.', a.body, a.head, a.legs, a.arms),
      S('Un deuxième, tombé par terre.', b.body, b.head, b.legs),
      S('Il tend la main : les deux mains se touchent.', b.arms),
      S('Un cœur au-dessus d’eux.', K(heart(104, 50, 11), 'r')),
      S('Le sol.', GROUND)] });
  })();

  action({ id: 'sauter', n: 'Sauter de joie', kid: 1, k: 'joie joyeux heureux content bonheur fête se réjouir danser',
    tip: 'À réutiliser partout : pour montrer que quelqu’un est en l’air, laisse un vide sous ses pieds et ajoute des petits traits. Tout ce qui s’ouvre vers le haut dit la joie.',
    say: { body: 'Le corps, bien droit, mais dessiné plus haut que d’habitude : il a quitté le sol.', legs: 'Les deux jambes écartées et pliées : aucun pied ne touche le sol.', arms: 'Les deux bras grands ouverts vers le haut : la joie.' } },
    { x: 100, y: 104, aL: [-140, -160], aR: [140, 160], lL: [-40, -80], lR: [40, 80] },
    function (f) { return [S('Un grand sourire.', face(f)), S('Des traits sous ses pieds : il est en l’air.', L(84, 150, 84, 162), L(100, 154, 100, 166), L(116, 150, 116, 162)), S('Des étoiles : quelle joie !', K([star(40, 50, 11), star(164, 46, 9)], 'y'))]; });

  action({ id: 'avoir-peur', n: 'Avoir peur', kid: 1, k: 'peur effrayé inquiet trembler angoisse crainte danger' },
    { x: 100, y: 122, lL: [-18, 14], lR: [18, -14], aL: [-20, -170], aR: [20, 170] },
    function (f, p) { return [S('Une bouche ronde et des yeux.', face(f, 'oh')), S('Des zigzags de chaque côté : il tremble.', L(52, 70, 60, 82, 52, 94, 60, 106), L(148, 70, 140, 82, 148, 94, 140, 106)), S('Une goutte de sueur.', K('M' + (p.h[0] + 18) + ' ' + (p.h[1] - 22) + ' q-7 12 0 14 q7 -2 0 -14 Z', 'b'))]; });

  action({ id: 'reflechir', n: 'Réfléchir', k: 'penser méditer méditation se demander question idée réflexion' },
    { x: 86, aR: [40, 175], aL: [-20, -8] },
    function (f, p) { return [S('Des petits ronds qui montent.', C(p.h[0] + 22, p.h[1] - 20, 4), C(p.h[0] + 34, p.h[1] - 32, 6)), S('Un nuage : sa pensée.', cloud(p.h[0] + 62, p.h[1] - 54, 66, 40)), S('Un point d’interrogation dans le nuage.', K(['M' + (p.h[0] + 54) + ' ' + (p.h[1] - 62) + ' q8 -12 16 -2 q2 8 -8 12 v5', D(p.h[0] + 62, p.h[1] - 38, 2.5)], 'r'))]; });

  add({ id: 'dormir', n: 'Dormir', cat: 'action', kid: 1, k: 'sommeil repos nuit se reposer lit la mort est comme un sommeil', steps: [
    S('Un lit : un long trait, deux pieds, et la tête du lit.', K([L(18, 150, 184, 150), L(26, 150, 26, 168), L(176, 150, 176, 168), L(18, 150, 18, 96)], 'o')),
    S('Un oreiller.', R(24, 128, 46, 20, 9)),
    S('La tête posée dessus, les yeux fermés.', C(52, 114, 15), Q(44, 112, 48, 117, 52, 112), Q(56, 112, 60, 117, 64, 112)),
    S('Une couverture : une grande bosse.', K('M74 150 V124 Q124 100 178 126 V150', 'b')),
    S('Des z qui montent : il dort.', K([T(84, 92, 16, 'z'), T(102, 74, 22, 'z'), T(124, 52, 28, 'z')], 'b'))] });

  action({ id: 's-asseoir', n: 'S’asseoir', k: 'assis chaise réunion auditoire attendre patient',
    tip: 'À réutiliser partout : assis, c’est un escalier. Le dos monte tout droit, les cuisses partent à l’horizontale, puis les jambes redescendent.',
    say: { body: 'Le corps, bien droit : le dos ne penche pas.', legs: 'Les cuisses partent à l’horizontale, puis les jambes redescendent : comme une marche d’escalier.', arms: 'Les mains posées sur les genoux : il est tranquille.' } },
    { x: 92, y: 124, lL: [84, 0], lR: [92, 0], aL: [20, 70], aR: [24, 74] },
    function (f) { return [S('Une chaise.', K([L(74, 70, 74, 166), L(74, 128, 112, 128), L(112, 128, 112, 166)], 'o')), S('Un sourire.', face(f))]; });

  action({ id: 'porter', n: 'Porter', k: 'porter charge fardeau lourd aider travail effort' },
    { x: 100, lean: 4, aL: [-150, -170], aR: [150, 170], lL: [-10, -4], lR: [14, 4] },
    function (f, p) { return [S('Une grosse boîte au-dessus de sa tête.', K(R(58, p.hl[1] - 44, 84, 42, 4), 'o')), S('Des gouttes : c’est lourd.', K([L(60, 70, 54, 80), L(142, 70, 148, 80)], 'b')), S('Le sol.', GROUND)]; });

  (function () {
    var a = fig({ x: 54, y: 120, aR: [70, 100], aL: [-20, -8] }), b = fig({ x: 152, y: 120, dir: -1, aL: [-20, -8], aR: [20, 8] });
    add({ id: 'precher', n: 'Prêcher', cat: 'action', k: 'prédication prêcher témoignage public présentoir cours biblique royaume parler de dieu porte en porte bonne nouvelle enseigner', steps: [
      S('Un bonhomme qui tend la main.', a.body, a.head, a.legs, a.arms),
      S('Un autre bonhomme, en face.', b.body, b.head, b.legs, b.arms),
      S('Une bulle entre les deux.', 'M84 20 H130 Q138 20 138 28 V46 Q138 54 130 54 H104 L88 66 L92 54 H84 Q76 54 76 46 V28 Q76 20 84 20 Z'),
      S('Dans la bulle, une couronne : il parle du Royaume.', K(Z(92, 47, 92, 29, 100, 39, 107, 26, 114, 39, 122, 29, 122, 47), 'y')),
      S('Deux sourires.', face(a), face(b))] });
  })();

  /* ================= ÉMOTIONS ================= */
  var BROW = {
    plat: [L(66, 74, 90, 74), L(110, 74, 134, 74)],
    haut: [Q(64, 76, 78, 62, 92, 72), Q(108, 72, 122, 62, 136, 76)],
    fache: [L(64, 64, 92, 78), L(136, 64, 108, 78)],
    perplexe: [Q(64, 72, 78, 58, 92, 68), L(108, 78, 134, 74)],
    triste: [L(64, 80, 92, 68), L(136, 80, 108, 68)]
  };
  var MOUTH = {
    sourire: [Q(74, 122, 100, 146, 126, 122)],
    grand: ['M70 118 Q100 162 130 118 Z'],
    triste: [Q(76, 140, 100, 118, 124, 140)],
    plat: [L(80, 132, 120, 132)],
    rond: [E(100, 134, 10, 13)],
    dents: ['M74 124 H126 V142 H74 Z', L(74, 133, 126, 133), L(91, 124, 91, 142), L(109, 124, 109, 142)],
    ouverte: [E(100, 136, 15, 18)],
    petit: [L(86, 136, 112, 130)],
    dodo: [C(104, 136, 6)],
    vague: ['M72 132 q7 -8 14 0 t14 0 t14 0 t14 0']
  };
  var EYES = { ouverts: [D(78, 94, 5), D(122, 94, 5)], fermes: [Q(68, 92, 78, 101, 88, 92), Q(112, 92, 122, 101, 132, 92)], grands: [C(78, 94, 8), C(122, 94, 8), D(78, 94, 3), D(122, 94, 3)] };
  var BROWT = {
    plat: 'Les sourcils : deux traits bien plats.',
    haut: 'Les sourcils : deux petits ponts, bien hauts.',
    fache: 'Les sourcils : deux traits qui descendent vers le nez.',
    perplexe: 'Les sourcils : un levé, un baissé.',
    triste: 'Les sourcils : deux traits qui montent vers le milieu.'
  };
  var MOUTHT = {
    sourire: 'La bouche : un sourire.',
    grand: 'La bouche : un grand sourire, tout ouvert.',
    triste: 'La bouche : un sourire à l’envers.',
    plat: 'La bouche : un trait plat.',
    rond: 'La bouche : un petit rond. Oh !',
    dents: 'La bouche : un rectangle, les dents serrées.',
    ouverte: 'La bouche : grande ouverte.',
    petit: 'La bouche : un petit trait de travers.',
    dodo: 'La bouche : un tout petit rond.',
    vague: 'La bouche : une vague.'
  };
  var MIX = 'Ce sont les sourcils et la bouche qui disent l’émotion. Garde le même rond et les mêmes yeux, change seulement ces deux-là.';
  function emo(id, n, k, eyes, brow, mouth, extra) {
    var st = [S('Un grand rond : le visage.', C(100, 100, 62)), S(eyes === 'fermes' ? 'Deux yeux fermés.' : 'Deux yeux.', EYES[eyes]),
      S(BROWT[brow], BROW[brow]), S(MOUTHT[mouth], MOUTH[mouth])];
    if (extra) st.push(extra);
    add({ id: id, n: n, cat: 'emo', kid: 1, k: k, tip: MIX, steps: st });
  }
  emo('content', 'Content', 'heureux joie joyeux sourire bien', 'ouverts', 'haut', 'sourire');
  emo('tres-joyeux', 'Très joyeux', 'joie rire heureux bonheur ravi', 'fermes', 'haut', 'grand');
  emo('triste', 'Triste', 'tristesse chagrin pleurer peine deuil malheureux', 'ouverts', 'triste', 'triste', S('Une larme.', K('M70 108 q-8 14 0 17 q8 -3 0 -17 Z', 'b')));
  emo('fache', 'Fâché', 'colère en colère énervé furieux irrité', 'ouverts', 'fache', 'plat');
  emo('surpris', 'Surpris', 'surprise étonné oh waouh émerveillé', 'grands', 'haut', 'rond');
  emo('inquiet', 'Inquiet', 'peur inquiétude soucis anxieux stress effrayé', 'ouverts', 'triste', 'vague', S('Une goutte de sueur.', K('M150 56 q-8 14 0 17 q8 -3 0 -17 Z', 'b')));
  emo('decide', 'Décidé', 'courageux déterminé résolu ferme fort confiant', 'ouverts', 'fache', 'sourire');
  emo('paisible', 'Paisible', 'calme paix tranquille serein repos confiance', 'fermes', 'plat', 'sourire');
  emo('tres-triste', 'Très triste', 'pleurer larmes chagrin deuil désespoir sanglots', 'fermes', 'triste', 'triste', S('Des larmes qui coulent des deux côtés.', K(['M74 104 q-10 24 0 44', 'M126 104 q10 24 0 44'], 'b')));
  emo('furieux', 'Très fâché', 'furieux colère rage énervé crier', 'ouverts', 'fache', 'dents', S('Des éclairs de colère au-dessus de sa tête.', K([L(34, 34, 48, 50), L(166, 34, 152, 50), L(84, 26, 92, 14, 100, 26, 108, 14, 116, 26)], 'r')));
  emo('perdu', 'Perdu', 'perdu perplexe hésiter ne pas comprendre doute question incertain', 'ouverts', 'perplexe', 'petit', S('Des points d’interrogation.', K(T(168, 40, 30, '??', 40), 'r')));
  emo('effraye', 'Effrayé', 'peur effrayé terrifié panique crier trembler', 'grands', 'haut', 'ouverte', S('Des zigzags de chaque côté : il tremble.', K([L(18, 78, 28, 90, 18, 102, 28, 114), L(182, 78, 172, 90, 182, 102, 172, 114)], 'b')));
  emo('endormi', 'Endormi', 'sommeil fatigué dormir épuisé bâiller', 'fermes', 'plat', 'dodo', S('Des z qui s’envolent.', K([T(150, 44, 18, 'z'), T(166, 28, 24, 'z'), T(184, 10, 28, 'z')], 'b')));
  emo('malade', 'Malade', 'malade mal au ventre dégoûté fièvre souffrir', 'ouverts', 'triste', 'vague', S('Des joues vertes : il ne se sent pas bien.', K([Q(52, 112, 62, 124, 72, 112), Q(128, 112, 138, 124, 148, 112), L(56, 118, 68, 118), L(132, 118, 144, 118)], 'g')));
  emo('rieur', 'Il rit', 'rire rigoler drôle humour éclat de rire joie', 'fermes', 'haut', 'grand', S('Écris : HA HA !', K(T(160, 26, 22, 'HA HA', 64), 'r')));
  /* Le jeu « Visage surprise » pioche dans une réserve plus large que les fiches : plus de 4 000 visages possibles. */
  function more(o, x) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in x) r[k] = flat(x[k]); return r; }
  window.DTF.FACE = {
    EYES: more(EYES, {
      petits: [D(78, 94, 3), D(122, 94, 3)],
      cote: [C(78, 94, 8), C(122, 94, 8), D(82, 95, 3), D(126, 95, 3)],
      enHaut: [C(78, 94, 8), C(122, 94, 8), D(78, 90, 3), D(122, 90, 3)],
      rieurs: [Q(68, 99, 78, 86, 88, 99), Q(112, 99, 122, 86, 132, 99)],
      traits: [L(69, 95, 87, 95), L(113, 95, 131, 95)],
      clin: [D(78, 94, 5), Q(112, 92, 122, 101, 132, 92)],
      ovales: [E(78, 95, 5, 9), E(122, 95, 5, 9)]
    }),
    BROW: more(BROW, {
      bas: [L(66, 79, 90, 79), L(110, 79, 134, 79)],
      tresHaut: [Q(68, 64, 78, 55, 88, 64), Q(112, 64, 122, 55, 132, 64)],
      doux: [Q(64, 75, 80, 66, 92, 71), Q(108, 71, 120, 66, 136, 75)],
      unSeul: [L(64, 72, 92, 72), Q(108, 70, 122, 56, 136, 66)]
    }),
    MOUTH: more(MOUTH, {
      coin: [Q(80, 131, 106, 142, 124, 123)],
      zigzag: [L(76, 133, 86, 126, 96, 134, 106, 126, 116, 134, 124, 128)],
      langue: [Q(74, 122, 100, 146, 126, 122), K('M93 137 Q100 156 109 135', 'r')],
      large: [E(100, 134, 17, 8)],
      mini: [Q(88, 130, 100, 139, 112, 130)],
      moue: [Q(86, 139, 100, 127, 114, 139)]
    }),
    EXTRA: {
      rien: [], rien2: [],
      joues: K([C(58, 116, 7), C(142, 116, 7)], 'r'),
      nez: [Q(96, 108, 100, 116, 106, 110)],
      rousseur: [D(60, 112, 2), D(68, 118, 2), D(54, 120, 2), D(140, 112, 2), D(132, 118, 2), D(146, 120, 2)]
    }
  };

  /* ================= OBJETS ET LIEUX ================= */
  function obj(id, n, k, kid, steps) { add({ id: id, n: n, cat: 'objet', k: k, kid: kid, steps: steps }); }

  obj('arche', 'L’arche', 'noé boîte coffre déluge animaux sauvés', 1, [
    S('Une immense boîte, bien plus longue que haute : un long rectangle.', K(R(20, 96, 160, 50, 4), 'o')),
    S('Un toit, juste un peu pointu.', K(L(12, 96, 100, 78, 188, 96), 'o')),
    S('Une porte sur le côté, et des fenêtres tout en haut.', R(128, 108, 20, 26, 2), L(34, 108, 54, 108), L(64, 108, 84, 108), L(94, 108, 114, 108)),
    S('Des vagues : l’arche flotte.', K(['M10 154 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0', 'M10 174 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0'], 'b'))]);
  obj('arc-en-ciel', 'L’arc-en-ciel', 'promesse couleurs pluie noé alliance', 1, [
    S('Un grand pont rouge.', K('M30 150 A70 70 0 0 1 170 150', 'r')),
    S('Un pont jaune en dessous.', K('M48 150 A52 52 0 0 1 152 150', 'y')),
    S('Un pont bleu en dessous.', K('M66 150 A34 34 0 0 1 134 150', 'b')),
    S('Un nuage à chaque bout.', cloud(34, 152, 50, 28), cloud(166, 152, 50, 28))]);
  obj('trone', 'Un trône', 'roi royauté jéhovah souverain règne ciel jugement', 0, [
    S('Le siège : un rectangle couché.', K(R(60, 108, 80, 20, 3), 'y')),
    S('Un grand dossier pointu.', K(L(68, 108, 68, 46, 100, 26, 132, 46, 132, 108), 'y')),
    S('Deux accoudoirs.', K([R(46, 88, 14, 40, 3), R(140, 88, 14, 40, 3)], 'y')),
    S('Les pieds et une marche.', L(66, 128, 66, 158), L(134, 128, 134, 158), L(34, 158, 166, 158)),
    S('Des rayons : c’est le trône de Dieu.', K(rays(100, 60, 50, 66, [-50, -25, 0, 25, 50]), 'o'))]);
  obj('temple', 'Le Temple', 'temple jérusalem culte adoration salomon colonnes or', 0, [
    S('Deux marches : deux rectangles couchés, le plus large en bas.', R(26, 160, 148, 10, 2), R(40, 150, 120, 10, 2)),
    S('Le bâtiment : un grand rectangle debout.', R(56, 54, 88, 96, 2)),
    S('Un toit plat et épais, qui dépasse des deux côtés.', R(46, 40, 108, 14, 2)),
    S('Une très grande porte à deux battants, en or.', K([R(84, 88, 32, 62, 2), L(100, 88, 100, 150)], 'y')),
    S('De chaque côté de la porte, une colonne : un long rectangle fin.', K([R(62, 80, 10, 70, 1), R(128, 80, 10, 70, 1)], 'o')),
    S('Un chapeau sur chaque colonne. Ces deux colonnes, c’est ce qui fait reconnaître le Temple.', K([R(58, 70, 18, 10, 3), R(124, 70, 18, 10, 3)], 'o')),
    S('Des éclats : il brille.', K(rays(100, 30, 6, 18, [-60, 0, 60]), 'y'))]);
  obj('salle', 'La salle du Royaume', 'salle du royaume réunion assemblée lieu de culte', 1, [
    S('Un grand rectangle.', R(40, 86, 120, 72, 3)),
    S('Un toit.', L(28, 88, 100, 48, 172, 88)),
    S('Une porte et deux fenêtres.', R(88, 118, 24, 40, 2), R(54, 102, 20, 20, 2), R(126, 102, 20, 20, 2)),
    S('Des gens qui arrivent : des ronds avec des épaules.', C(22, 150, 7), 'M12 170 Q12 160 22 160 Q32 160 32 170', C(180, 150, 7), 'M170 170 Q170 160 180 160 Q190 160 190 170'),
    S('Un panneau sous le toit, avec son nom.', R(70, 64, 60, 16, 2), K(T(100, 76, 9, 'SALLE DU ROYAUME', 52), 'b'))]);
  obj('terre', 'La terre', 'planète monde globe terre entière humanité', 1, [
    S('Un grand rond bleu.', K(C(100, 100, 62), 'b')),
    S('À gauche, une forme verte toute biscornue : un continent.', K(lands(100, 100, 62)[0], 'g')),
    S('À droite, un autre continent.', K(lands(100, 100, 62)[1], 'g')),
    S('Deux petits nuages : on la voit de très loin.', Q(30, 52, 40, 42, 52, 50), Q(150, 160, 162, 150, 174, 158))]);
  obj('soleil', 'Le soleil', 'lumière jour chaleur matin', 1, [
    S('Un rond.', K(C(100, 100, 36), 'y')),
    S('Des rayons tout autour.', K(rays(100, 100, 46, 68, [0, 45, 90, 135, 180, 225, 270, 315]), 'y')),
    S('Un sourire.', D(88, 94, 4), D(112, 94, 4), Q(86, 108, 100, 120, 114, 108))]);
  obj('nuit', 'La nuit', 'lune étoiles ciel soir dormir création', 1, [
    S('Une lune : deux courbes.', K('M92 40 A46 46 0 1 0 140 128 A36 36 0 1 1 92 40 Z', 'y')),
    S('Une grande étoile.', K(star(150, 56, 16), 'y')),
    S('Deux petites étoiles.', K([star(46, 70, 9), star(160, 150, 9)], 'y'))]);
  obj('pluie', 'La pluie', 'nuage orage déluge eau gouttes tempête', 1, [
    S('Un gros nuage.', cloud(100, 72, 130, 66)),
    S('Des gouttes : des petits traits penchés.', K([L(60, 118, 52, 138), L(86, 118, 78, 138), L(112, 118, 104, 138), L(138, 118, 130, 138), L(72, 150, 64, 170), L(98, 150, 90, 170), L(124, 150, 116, 170)], 'b'))]);
  obj('arbre', 'Un arbre', 'nature fruit jardin éden vie racines', 1, [
    S('Le tronc : deux traits.', K([L(92, 166, 94, 104), L(108, 166, 106, 104)], 'o')),
    S('Le feuillage : un gros nuage.', K(cloud(100, 66, 116, 84), 'g')),
    S('Des fruits.', K([D(78, 66, 5), D(112, 50, 5), D(124, 80, 5)], 'r')),
    S('Le sol.', GROUND)]);
  obj('fleur', 'Une fleur', 'nature beauté création pousser grandir', 1, [
    S('Un rond au milieu.', K(C(100, 72, 13), 'y')),
    S('Cinq ronds autour : les pétales.', K([C(100, 46, 13), C(125, 64, 13), C(116, 93, 13), C(84, 93, 13), C(75, 64, 13)], 'r')),
    S('La tige.', K(L(100, 106, 100, 172), 'g')),
    S('Deux feuilles.', K([Q(100, 150, 70, 144, 66, 124), Q(100, 138, 130, 132, 134, 112)], 'g'))]);
  obj('mouton', 'Un mouton', 'brebis agneau berger troupeau animal', 1, [
    S('Le corps : un nuage.', cloud(108, 98, 104, 62)),
    S('La tête : un ovale.', E(48, 98, 16, 20)),
    S('Quatre pattes.', L(78, 128, 78, 156), L(96, 130, 96, 156), L(122, 130, 122, 156), L(140, 128, 140, 156)),
    S('Un œil, une oreille et un sourire.', D(44, 94, 3), Q(60, 84, 72, 84, 66, 96), Q(40, 106, 46, 111, 52, 106))]);
  (function () {
    var l = lionHead(62, 88, 24);
    obj('lion', 'Un lion', 'lion animal force daniel fosse courage roi des animaux', 1, [
      S('La tête : un rond et deux oreilles.', l.head),
      S('La crinière : des bosses tout autour.', l.mane),
      S('Les yeux, le nez et la bouche.', l.eyes, l.nose),
      S('Le corps : un grand ovale couché.', K('M96 96 Q150 78 172 110 Q176 140 150 142 H92', 'o')),
      S('Quatre pattes.', L(84, 124, 84, 164), L(104, 142, 104, 164), L(142, 142, 142, 164), L(160, 138, 160, 164)),
      S('La queue, avec une touffe au bout.', K(Q(172, 110, 196, 104, 188, 76), 'o'), D(187, 72, 6))]);
  })();
  obj('poisson', 'Un poisson', 'pêche mer jonas pain et poissons animal eau', 1, [
    S('Le corps : deux courbes qui se rejoignent.', K('M36 100 Q94 52 152 100 Q94 148 36 100 Z', 'b')),
    S('La queue : un triangle.', K(Z(152, 100, 184, 76, 184, 124), 'b')),
    S('Un œil et un sourire.', D(66, 94, 4), Q(48, 108, 58, 114, 66, 108)),
    S('Une nageoire et des bulles.', Q(96, 100, 112, 112, 120, 98), C(24, 76, 5), C(16, 58, 4))]);
  obj('pain', 'Du pain', 'nourriture manger repas partager miracle', 1, [
    S('Une grosse bosse : le pain.', K('M36 136 Q26 84 100 80 Q174 84 164 136 Z', 'o')),
    S('Trois traits dessus.', L(70, 96, 80, 114), L(96, 92, 104, 112), L(122, 96, 130, 114)),
    S('De la fumée : il est chaud.', Q(84, 68, 76, 56, 86, 44), Q(116, 68, 108, 56, 118, 44))]);
  obj('harpe', 'Une harpe', 'musique david chanter louange instrument psaume lyre', 0, [
    S('Une caisse en bas : un rectangle arrondi.', K(R(62, 126, 76, 40, 12), 'o')),
    S('Deux bras qui montent en s’écartant, comme des cornes.', K([Q(72, 126, 62, 86, 46, 44), Q(128, 126, 138, 86, 154, 44)], 'o')),
    S('Une barre en haut, d’un bras à l’autre.', K(L(40, 52, 160, 52), 'o')),
    S('Quatre cordes, de la barre jusqu’à la caisse.', L(76, 52, 82, 126), L(92, 52, 94, 126), L(108, 52, 106, 126), L(124, 52, 118, 126)),
    S('Des notes : elle joue.', K([L(178, 108, 178, 84), D(173, 109, 5), Q(178, 84, 188, 86, 188, 96)], 'v'))]);
  obj('tente', 'Une tente', 'camp désert abraham habiter voyage', 1, [
    S('Un grand triangle.', Z(28, 152, 100, 52, 172, 152)),
    S('L’entrée : deux traits depuis le sommet.', L(100, 52, 84, 152), L(100, 52, 116, 152)),
    S('Un piquet en haut et des cordes.', L(100, 52, 100, 36), L(28, 152, 14, 162), L(172, 152, 186, 162))]);
  obj('montagne', 'Une montagne', 'mont sinaï colline hauteur obstacle difficulté', 1, [
    S('Deux triangles collés.', L(18, 154, 78, 50, 122, 122, 148, 86, 186, 154, 18, 154)),
    S('De la neige au sommet.', L(64, 74, 76, 86, 86, 72, 94, 78)),
    S('Un soleil derrière.', K(C(156, 44, 14), 'y'), N('Ses rayons, tout autour.'), K(rays(156, 44, 20, 30, [0, 60, 120, 240, 300]), 'y'))]);
  obj('feu', 'Le feu', 'flamme buisson ardent brûler lumière chaleur sacrifice', 1, [
    S('Une grande flamme.', K('M100 36 Q152 94 132 136 Q120 164 100 164 Q80 164 68 136 Q48 94 100 36 Z', 'o')),
    S('Une petite flamme dedans.', K('M100 94 Q124 124 112 148 Q100 160 88 148 Q76 124 100 94 Z', 'y')),
    S('Deux bûches dessous, l’une posée sur l’autre.', L(58, 176, 142, 162), L(58, 162, 142, 176))]);
  obj('rouleau', 'Un rouleau', 'écritures parchemin livre ancien prophétie lettre', 0, [
    S('Un rouleau en haut : un rectangle arrondi.', K(R(34, 44, 132, 20, 10), 'o')),
    S('La feuille qui descend.', L(46, 64, 46, 146), L(154, 64, 154, 146)),
    S('Un rouleau en bas.', K(R(34, 146, 132, 20, 10), 'o')),
    S('Des lignes d’écriture.', L(64, 84, 136, 84), L(64, 104, 136, 104), L(64, 124, 112, 124))]);
  obj('lampe', 'Une lampe', 'lumière éclairer guide chemin huile parole de dieu', 0, [
    S('Un bol allongé, avec un bec pointu à droite.', K('M40 112 H138 L170 98 L176 108 Q150 150 100 150 Q52 150 40 112 Z', 'o')),
    S('Une anse ronde à gauche.', K(C(28, 122, 12), 'o')),
    S('Une flamme au bout du bec.', K('M172 96 Q156 76 174 52 Q190 78 172 96 Z', 'y')),
    S('Des rayons : elle éclaire.', K(rays(174, 72, 30, 42, [-60, -20, 20, 60]), 'y')),
    S('Un pied dessous.', K([L(100, 150, 100, 162), L(78, 164, 122, 164)], 'o'))]);
  obj('bateau', 'Un bateau', 'barque mer tempête pêche voyage voile', 1, [
    S('La coque.', K('M30 122 H170 Q160 156 134 156 H66 Q40 156 30 122 Z', 'o')),
    S('Un mât.', L(100, 122, 100, 38)),
    S('Une voile : un triangle.', Z(100, 44, 152, 110, 100, 110)),
    S('Des vagues.', K('M10 176 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0', 'b'))]);
  obj('chemin', 'Un chemin', 'route voie direction marcher vie choisir étroit', 0, [
    S('Une ligne qui serpente.', 'M40 176 Q120 144 76 106 Q46 82 100 44'),
    S('Une deuxième ligne, à côté.', 'M106 176 Q176 136 124 100 Q98 80 124 44'),
    S('Un soleil au bout.', K(C(112, 28, 11), 'y'), N('Ses rayons, tout autour.'), K(rays(112, 28, 16, 24, [-60, 0, 60]), 'y')),
    S('Une flèche : on avance.', K(arrow(74, 164, 96, 148, 8), 'r'))]);
  obj('porte', 'Une porte', 'entrer ouvrir frapper accueil maison occasion', 0, [
    S('Une porte arrondie en haut.', K('M60 166 V72 Q60 30 100 30 Q140 30 140 72 V166 Z', 'o')),
    S('Un trait au milieu et une poignée.', L(100, 30, 100, 166), D(110, 104, 4)),
    S('Des rayons : la lumière passe.', K(rays(100, 100, 82, 96, [-70, -45, 45, 70]), 'y'))]);
  obj('epee', 'Une épée', 'parole de dieu armure esprit combat défendre', 0, [
    S('La lame, penchée : large, avec une pointe.', K(Z(77, 120, 136, 48, 158, 36, 150, 60, 91, 132), 'gris')),
    S('Une petite garde, en travers.', K(L(70, 114, 98, 138), 'o')),
    S('La poignée, et un rond au bout.', K([L(84, 126, 66, 148), C(60, 155, 8)], 'o')),
    S('Un éclat : elle brille.', K([L(160, 70, 160, 84), L(153, 77, 167, 77)], 'y'))]);
  obj('coeur', 'Un cœur', 'amour aimer sentiment cœur symbolique motivation', 1, [
    S('Un cœur : deux bosses en haut, une pointe en bas.', K(heart(100, 100, 52), 'r')),
    S('Un petit trait : il brille.', Q(70, 82, 72, 68, 86, 66))]);
  obj('main', 'Une main', 'aider donner toucher protéger', 0, [
    S('La paume : un carré arrondi.', R(68, 92, 62, 70, 16)),
    S('Quatre doigts.', 'M76 96 V58 q6 -10 12 0 V92', 'M90 92 V46 q6 -10 12 0 V92', 'M104 92 V50 q6 -10 12 0 V92', 'M118 96 V64 q6 -10 12 0 V104'),
    S('Le pouce, sur le côté.', 'M68 126 Q44 112 50 94 Q60 88 68 104')]);
  obj('ble', 'Un épi de blé', 'moisson champ récolte ruth graine pain', 0, [
    S('La tige.', K(L(100, 172, 100, 60), 'y')),
    S('Des grains de chaque côté.', K([E(88, 74, 6, 11), E(112, 74, 6, 11), E(88, 98, 6, 11), E(112, 98, 6, 11), E(88, 122, 6, 11), E(112, 122, 6, 11), E(100, 50, 6, 11)], 'y')),
    S('Deux feuilles.', K([Q(100, 156, 72, 150, 66, 132), Q(100, 146, 128, 140, 134, 122)], 'g'))]);
  obj('raisin', 'Une grappe de raisin', 'vigne fruit terre promise récolte', 1, [
    S('Trois ronds en haut.', K([C(78, 78, 13), C(104, 78, 13), C(130, 78, 13)], 'v')),
    S('Deux ronds, puis un rond.', K([C(91, 102, 13), C(117, 102, 13), C(104, 126, 13)], 'v')),
    S('La queue et une feuille.', K([L(104, 64, 104, 40), 'M104 44 Q136 22 150 50 Q128 60 104 44 Z'], 'g'))]);
  obj('ampoule', 'Une idée', 'ampoule idée comprendre eurêka lumière j’ai compris', 0, [
    S('Un rond : l’ampoule.', K(C(100, 86, 38), 'y')),
    S('Un petit carré dessous.', R(86, 122, 28, 24, 4), L(86, 134, 114, 134)),
    S('Un zigzag dedans.', L(86, 92, 94, 78, 100, 92, 106, 78, 114, 92)),
    S('Des rayons.', K(rays(100, 86, 48, 64, [-70, -35, 0, 35, 70]), 'y'))]);

  /* ================= BOÎTE À OUTILS ================= */
  function tool(id, n, k, tip, steps) { add({ id: id, n: n, cat: 'outil', k: k, tip: tip, steps: steps }); }

  tool('fleche', 'Les flèches', 'flèche lien relier direction ensuite donc', 'Les flèches sont les verbes de ta page : elles disent « donc », « ensuite », « va vers ».', [
    S('Une flèche toute droite.', arrow(30, 48, 170, 48, 14)),
    S('Une flèche qui fait un pont.', Q(30, 112, 100, 64, 166, 106), L(150, 98, 168, 108, 158, 122)),
    S('Une grosse flèche, pour ce qui est important.', K(Z(30, 150, 128, 150, 128, 138, 172, 162, 128, 186, 128, 174, 30, 174), 'r'))]);
  tool('cadre', 'Un cadre', 'encadrer boîte rectangle mettre en valeur conteneur', 'Écris toujours le mot d’abord, et le cadre ensuite. Sinon le mot ne rentre pas.', [
    S('D’abord le mot.', T(100, 110, 30, 'IDÉE', 84)),
    S('Ensuite le cadre, autour.', R(38, 72, 124, 56, 6)),
    S('Une ombre en bas et à droite : le cadre ressort.', K(L(46, 136, 170, 136, 170, 82), 'gris'))]);
  tool('bulle', 'Une bulle', 'parole citation dire parler dialogue', 'Une bulle montre ce que quelqu’un a dit. Garde-la pour les phrases importantes.', [
    S('D’abord les mots.', T(100, 100, 24, 'BONJOUR', 120)),
    S('Ensuite la bulle, avec sa petite pointe.', 'M40 58 H160 Q176 58 176 74 V112 Q176 128 160 128 H96 L66 156 L76 128 H40 Q24 128 24 112 V74 Q24 58 40 58 Z')]);
  tool('pensee', 'Un nuage de pensée', 'penser réfléchir idée imagination rêve', 'Le nuage montre ce que quelqu’un pense, sans le dire.', [
    S('Un nuage.', cloud(104, 84, 140, 80)),
    S('Trois ronds de plus en plus petits.', C(60, 142, 9), C(44, 160, 6), C(34, 174, 4)),
    S('Dans le nuage, un dessin ou un mot.', K(star(104, 80, 18), 'y'))]);
  tool('banniere', 'Une bannière', 'titre ruban bandeau en-tête', 'La bannière sert pour le titre de la page. Le texte d’abord, la bannière ensuite.', [
    S('D’abord le titre.', T(100, 111, 28, 'TITRE', 84)),
    S('Un rectangle autour.', K(R(44, 80, 112, 44, 3), 'r')),
    S('Deux bouts de ruban, un peu plus bas.', K([L(44, 92, 20, 92, 32, 110, 20, 130, 56, 130, 56, 124), L(156, 92, 180, 92, 168, 110, 180, 130, 144, 130, 144, 124)], 'r'))]);
  tool('puces', 'Les puces', 'liste points énumérer étapes', 'Une puce devant chaque idée d’une liste. Change de forme pour varier.', [
    S('Un gros point, puis un trait pour la phrase.', D(40, 52, 7), L(62, 52, 164, 52)),
    S('Une étoile, puis un trait.', K(star(40, 100, 12), 'y'), L(62, 100, 164, 100)),
    S('Une case cochée, puis un trait.', R(30, 138, 20, 20, 3), K(L(34, 148, 39, 154, 48, 141), 'g'), L(62, 148, 164, 148))]);
  tool('separateur', 'Les séparateurs', 'séparer ligne trait partie diviser sections', 'Un séparateur dit : « on change de sujet ». Si tu es perdu, trace-en un et repars.', [
    S('Un trait avec un losange au milieu.', L(20, 50, 88, 50), Z(100, 40, 110, 50, 100, 60, 90, 50), L(112, 50, 180, 50)),
    S('Une vague.', K('M20 104 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0', 'b')),
    S('Des points.', D(30, 154, 4), D(58, 154, 4), D(86, 154, 4), D(114, 154, 4), D(142, 154, 4), D(170, 154, 4))]);
  tool('frise', 'La frise du temps', 'frise ligne du temps chronologie ordre avant après histoire étapes dates', 'Une frise range les choses dans l’ordre : ce qui vient avant est à gauche, ce qui vient après est à droite. Quatre ou cinq étapes suffisent, sinon on ne lit plus rien.', [
    S('Une longue flèche : c’est le temps qui passe.', arrow(14, 104, 186, 104, 12)),
    S('Un petit trait pour chaque étape.', L(40, 94, 40, 114), L(82, 94, 82, 114), L(124, 94, 124, 114), L(162, 94, 162, 114)),
    S('Un mot pour chaque étape : une fois en haut, une fois en bas, pour avoir de la place.', K([T(40, 80, 17, 'Noé'), T(124, 80, 17, 'Moïse')], 'b'), K([T(82, 138, 17, 'Abraham'), T(160, 138, 17, 'David')], 'o')),
    S('Un tout petit dessin au-dessus d’un mot, si tu as le temps.', K(['M22 42 h36 l-7 12 h-22 Z', L(40, 42, 40, 24, 52, 38, 40, 38)], 'b'))]);
  tool('toile', 'La toile d’idées', 'toile araignée soleil idées autour centre thème relier carte liste', 'Quand tu ne sais pas dans quel ordre les idées vont arriver, écris le thème au milieu et accroche chaque idée autour. Ça remplace très bien une liste.', [
    S('Au milieu : le thème, dans une bulle.', K([E(100, 100, 38, 22), T(100, 107, 19, 'thème')], 'r')),
    S('Une bulle pour chaque idée, tout autour.', E(40, 44, 28, 17), E(162, 46, 28, 17), E(38, 158, 28, 17), E(162, 158, 28, 17)),
    S('Un trait relie chaque bulle au milieu.', L(60, 58, 76, 82), L(142, 60, 126, 83), L(58, 146, 76, 118), L(142, 146, 125, 117)),
    S('Une nouvelle idée arrive ? Ajoute une bulle.', K([E(100, 22, 24, 14), L(100, 36, 100, 78)], 'gris'))]);
  tool('tailles', 'Trois tailles de lettres', 'titre hiérarchie important écriture lettrage gros petit', 'Ce qui compte se voit en premier. Trois tailles suffisent : gros, moyen, petit.', [
    S('En très gros : le titre.', K(T(100, 62, 44, 'GROS'), 'r')),
    S('En moyen : les idées.', T(100, 112, 28, 'moyen')),
    S('En petit : les détails.', T(100, 150, 16, 'petit petit petit', 130))]);
  tool('important', 'C’est important !', 'attention retenir étoile point d’exclamation important', 'Garde ce signe pour une seule chose par page : l’idée à retenir.', [
    S('Une grande étoile.', K(star(76, 100, 46), 'y')),
    S('Un point d’exclamation.', K([L(150, 50, 150, 122), D(150, 146, 6)], 'r'))]);
  tool('numeros', 'Les numéros', 'ordre étapes chemin suite un deux trois', 'Des numéros reliés par des flèches montrent dans quel ordre lire.', [
    S('Trois ronds.', C(40, 100, 22), C(100, 100, 22), C(160, 100, 22)),
    S('Un chiffre dans chaque rond.', T(40, 110, 26, '1'), T(100, 110, 26, '2'), T(160, 110, 26, '3')),
    S('Des flèches entre les ronds.', K([L(64, 100, 76, 100), L(70, 94, 76, 100, 70, 106), L(124, 100, 136, 100), L(130, 94, 136, 100, 130, 106)], 'r'))]);

  /* ================= MODÈLES DE PAGE ================= */
  /* La feuille est un fond déjà posé (jaune clair, coin plié) : on ne la trace pas, on dessine dessus. */
  var SHEET = [{ d: 'M44 14 H144 L162 32 V180 Q162 186 156 186 H44 Q38 186 38 180 V20 Q38 14 44 14 Z', bg: 1 }, { d: 'M144 14 V26 Q144 32 150 32 H162', bg: 2 }];
  var TITLE = K(R(54, 30, 82, 16, 3), 'r');
  function page(id, n, k, m, steps) {
    add({ id: id, n: n, cat: 'page', k: 'page modèle organisation mise en page structure ' + k, m: m, base: SHEET,
      tip: 'Le rectangle jaune clair, c’est ta feuille vue de loin. Les petites formes montrent où placer tes idées.',
      steps: [S('Voici ta feuille. Commence par le titre, tout en haut.', TITLE)].concat(steps) });
  }

  page('page-ligne', 'En ligne', 'linéaire livre haut en bas', 'On lit comme un livre : de gauche à droite, de haut en bas. C’est le modèle le plus utilisé.', [
    S('Les idées, les unes après les autres.', R(52, 56, 26, 22, 3), R(88, 56, 26, 22, 3), R(124, 56, 26, 22, 3), R(52, 100, 26, 22, 3), R(88, 100, 26, 22, 3), R(124, 100, 26, 22, 3)),
    S('Le chemin de lecture.', K(['M60 88 H148 L52 132 H140', L(132, 126, 142, 132, 132, 138)], 'b'))]);
  page('page-etoile', 'En étoile', 'radial soleil centre carte mentale thème', 'L’idée principale est au milieu, les autres autour. Parfait quand tout tourne autour d’un seul sujet.', [
    S('L’idée principale, au milieu.', K(C(100, 110, 18), 'y')),
    S('Des branches.', rays(100, 110, 22, 40, [0, 60, 120, 180, 240, 300])),
    S('Une idée au bout de chaque branche.', C(100, 60, 9), C(143, 85, 9), C(143, 135, 9), C(100, 160, 9), C(57, 135, 9), C(57, 85, 9))]);
  page('page-colonne', 'En colonne', 'vertical haut bas liste', 'Une seule colonne, de haut en bas. Bien pour une liste ou une suite d’étapes.', [
    S('Les idées, empilées.', R(70, 54, 60, 22, 3), R(70, 88, 60, 22, 3), R(70, 122, 60, 22, 3), R(70, 156, 60, 20, 3)),
    S('Une flèche vers le bas.', K(arrow(150, 56, 150, 172, 9), 'b'))]);
  page('page-chemin', 'En chemin', 'parcours route histoire étapes récit serpent', 'Les idées suivent une route qui serpente. Idéal pour raconter une histoire dans l’ordre.', [
    S('Une route qui serpente.', K('M58 60 H132 Q150 60 150 82 Q150 104 132 104 H70 Q52 104 52 126 Q52 148 70 148 H144', 'b')),
    S('Des étapes le long de la route.', D(66, 60, 6), D(118, 60, 6), D(128, 104, 6), D(78, 104, 6), D(76, 148, 6), D(124, 148, 6)),
    S('Une arrivée.', K(star(148, 162, 10), 'y'))]);
  page('page-cases', 'En cases', 'modulaire grille cadres blocs bande dessinée', 'La feuille est découpée en cases, une idée par case. Très propre, facile à préparer à l’avance.', [
    S('Un trait debout et deux traits couchés.', L(100, 52, 100, 176), L(48, 94, 152, 94), L(48, 136, 152, 136)),
    S('Un petit dessin dans chaque case.', C(74, 72, 9), K(star(126, 72, 10), 'y'), R(64, 106, 20, 18, 2), K(heart(126, 114, 8), 'r'), Z(64, 166, 74, 146, 84, 166), D(126, 156, 6))]);
  page('page-tours', 'En tours', 'gratte-ciel colonnes côte à côte comparer plusieurs orateurs', 'Plusieurs grandes colonnes côte à côte, comme des tours. Bien pour comparer ou quand plusieurs personnes parlent.', [
    S('Trois grandes tours.', R(48, 52, 30, 124, 3), R(85, 52, 30, 124, 3), R(122, 52, 30, 124, 3)),
    S('Un titre en haut de chaque tour.', K([L(54, 64, 72, 64), L(91, 64, 109, 64), L(128, 64, 146, 64)], 'r')),
    S('Des idées dans chaque tour.', L(54, 86, 72, 86), L(54, 104, 72, 104), L(91, 86, 109, 86), L(91, 104, 109, 104), L(91, 122, 109, 122), L(128, 86, 146, 86))]);
  page('page-popcorn', 'En popcorn', 'libre éparpillé au hasard sans ordre', 'Les idées se posent là où il y a de la place, comme du popcorn qui saute. Libre, mais plus dur à relire.', [
    S('Des bulles un peu partout.', cloud(74, 70, 40, 26), cloud(128, 92, 40, 26), cloud(70, 124, 40, 26), cloud(124, 152, 40, 26)),
    S('Quelques flèches pour relier.', K([arrow(96, 74, 108, 84, 6), arrow(108, 104, 94, 116, 6), arrow(92, 136, 104, 146, 6)], 'b'))]);

  /* ================= NOUVEAUX DESSINS (lettres, visages, corps) ================= */
  (function () {
    var st = [[], [], [], []], xs = [40, 100, 160], ys = [38, 100, 162];
    ys.forEach(function (cy, row) {
      xs.forEach(function (cx, col) {
        st[0].push(C(cx, cy, 25));
        st[1].push(D(cx - 8, cy - 4, 2), D(cx + 8, cy - 4, 2), L(cx, cy - 1, cx + 3, cy + 5));
        if (col === 0) st[2].push(Q(cx - 15, cy - 11, cx - 9, cy - 17, cx - 4, cy - 12), Q(cx + 4, cy - 12, cx + 9, cy - 17, cx + 15, cy - 11));
        else if (col === 1) st[2].push(L(cx - 14, cy - 13, cx - 4, cy - 13), L(cx + 4, cy - 13, cx + 14, cy - 13));
        else st[2].push(L(cx - 15, cy - 16, cx - 4, cy - 10), L(cx + 15, cy - 16, cx + 4, cy - 10));
        st[3].push(row === 0 ? Q(cx - 10, cy + 9, cx, cy + 18, cx + 10, cy + 9) : row === 1 ? L(cx - 9, cy + 12, cx + 9, cy + 12) : Q(cx - 10, cy + 16, cx, cy + 7, cx + 10, cy + 16));
      });
    });
    var thin = function (a) { return a.map(function (x) { return typeof x === 'string' ? { d: x, sw: 3 } : x; }); };
    var col = function (c) { return W(st[2].filter(function (x, i) { return Math.floor(i / 2) % 3 === c; }), 3); };
    add({ id: 'grille-visages', n: 'Neuf visages', cat: 'emo', k: 'grille visages émotions sourcils bouches mélanger austin kleon',
      tip: 'C’est la grille d’Austin Kleon, dans le livre de Mike Rohde. Trois sortes de sourcils, trois sortes de bouches : neuf visages différents.', steps: [
        { t: 'Neuf ronds, rangés comme un jeu de morpion.', p: W(st[0], 4) },
        S('Ligne du haut : deux yeux et un petit nez, trois fois.', thin(st[1].slice(0, 9))),
        S('Ligne du milieu : pareil.', thin(st[1].slice(9, 18))),
        S('Ligne du bas : pareil.', thin(st[1].slice(18))),
        S('Les sourcils. Colonne de gauche : levés.', col(0)),
        S('Colonne du milieu : tout plats.', col(1)),
        S('Colonne de droite : froncés.', col(2)),
        S('Les bouches. Ligne du haut : des sourires.', W(st[3].slice(0, 3), 3)),
        S('Ligne du milieu : des traits plats.', W(st[3].slice(3, 6), 3)),
        S('Ligne du bas : des bouches à l’envers. Neuf visages différents !', W(st[3].slice(6), 3))] });
  })();

  tool('lettres-bloc', 'Des lettres épaisses', 'lettrage titre gras bloc épaisse écrire gros', 'Écris d’abord la lettre toute simple, comme un squelette. Épaissis-la ensuite. Et ne te presse jamais pour les lettres.', [
    S('Un T en un seul trait.', L(20, 60, 58, 60), L(39, 60, 39, 140)),
    S('Un T en deux traits : on double la barre qui descend.', L(80, 60, 120, 60), L(96, 60, 96, 140), L(105, 60, 105, 140)),
    S('Un T en bloc : on dessine le tour de la lettre.', Z(138, 54, 182, 54, 182, 70, 168, 70, 168, 140, 152, 140, 152, 70, 138, 70)),
    S('Une ombre grise d’un seul côté : la lettre ressort.', K(L(187, 60, 187, 75, 173, 75, 173, 145, 157, 145), 'gris'))]);
  tool('lettres-vivantes', 'Des mots qui se voient', 'lettrage mot vivant chaud froid lettres dessinées', 'Un mot peut ressembler à ce qu’il dit. Essaie avec LUMIÈRE, FORT, PAIX.', [
    S('Écris CHAUD en rouge.', K(T(100, 84, 38, 'CHAUD', 124), 'r')),
    S('Des flammes au-dessus des lettres.', K(['M54 48 q-8 -12 4 -24 q2 10 8 8 q8 10 -2 16', 'M98 46 q-8 -12 4 -24 q2 10 8 8 q8 10 -2 16', 'M142 48 q-8 -12 4 -24 q2 10 8 8 q8 10 -2 16'], 'o')),
    S('Écris FROID en bleu.', K(T(100, 150, 38, 'FROID', 124), 'b')),
    S('Des glaçons qui pendent sous les lettres.', K([L(50, 158, 54, 176, 58, 158), L(82, 158, 86, 184, 90, 158), L(114, 158, 118, 174, 122, 158), L(142, 158, 146, 182, 150, 158)], 'b'))]);

  /* ---------- Le secret du mouvement : la ligne du dos, et d'autres mouvements ---------- */
  (function () {
    var mk = function (x, lean, o) { o = o || {}; o.x = x; o.y = 112; o.s = 0.72; o.lean = lean; return fig(o); };
    var a = mk(32, 0, { lL: [-4, 0], lR: [4, 0] }), b = mk(90, 12, { lL: [-22, -30], lR: [24, 8], aL: [-28, -12], aR: [34, 60] }),
      e = mk(152, 28, { lL: [-45, -95], lR: [60, 8], aL: [-62, -110], aR: [58, 150] });
    var spine = function (f, x) { return K({ d: L(x, 112, f.pts.h[0], f.pts.h[1]), sw: 3 }, 'r'); };
    var one = function (f, x, word, t1, t2, t3, t4) {
      return [S(t1, f.body), S('La tête, posée au bout du corps.', f.head),
        S(t2, spine(f, x), K(T(x + 4, 178, 13, word), 'r')),
        S(t3, f.legs), S(t4, f.arms)];
    };
    add({ id: 'ligne-dos', n: 'Le secret du mouvement', cat: 'action', k: 'mouvement ligne du dos penché droit courbé pose secret règle bouger action vitesse',
      tip: 'Avant de dessiner quelqu’un qui bouge, pose-toi trois questions. 1. Son dos : droit ou penché, et de quel côté ? 2. Ses jambes : serrées, écartées, pliées ? 3. Ses bras : en bas, devant, en haut ? Le dos répond déjà à la moitié de la question.',
      steps: [].concat(
        one(a, 32, 'calme', 'Un corps bien droit.', 'En rouge, la ligne du dos : toute droite. Il est calme, il ne bouge pas.', 'Les jambes serrées : il reste sur place.', 'Les bras le long du corps.'),
        one(b, 90, 'il avance', 'Le même corps, un peu penché.', 'La ligne du dos penche vers l’avant : il avance.', 'Les jambes s’écartent : une devant, une derrière.', 'Les bras se balancent.'),
        one(e, 152, 'il court', 'Le même corps, très penché.', 'La ligne du dos penche beaucoup : il court. Plus elle penche, plus il va vite.', 'Les jambes très écartées, les genoux pliés.', 'Les coudes pliés.')) });
  })();

  action({ id: 'se-pencher', n: 'Se pencher', k: 'se pencher se baisser ramasser cueillir regarder par terre penché saluer s’incliner',
    tip: 'À réutiliser partout : pour se baisser, seul le dos bascule. Les jambes restent droites et les bras tombent vers le sol, parce qu’ils sont lourds.',
    say: { body: 'Le corps bascule vers l’avant, presque couché. Le bas du corps ne bouge pas.', legs: 'Les jambes restent bien droites : c’est le dos qui se plie, pas les jambes.', arms: 'Les bras tombent tout droit vers le sol.' } },
    { x: 74, y: 122, lean: 62, aL: [0, 0], aR: [10, 4], lL: [-5, 0], lR: [5, 0] },
    function (f, p) { return [S('Par terre, ce qu’il ramasse : une fleur.', K([L(p.hr[0] + 22, 162, p.hr[0] + 22, 146), C(p.hr[0] + 22, 140, 6)], 'r')), S('Le sol.', GROUND)]; });

  action({ id: 'courbe', n: 'Courbé par l’âge', k: 'courbé vieux âgé personne âgée fatigué canne lent dos rond grand-père grand-mère',
    tip: 'À réutiliser partout : un dos penché ne dit pas toujours « il avance ». Regarde les jambes. Des petits pas et des genoux un peu pliés disent « il est lent ». Un objet aide aussi : ici, la canne.',
    say: { body: 'Le corps, penché vers l’avant, comme pour marcher.', legs: 'Mais les jambes sont presque serrées, les genoux un peu pliés : il fait de tout petits pas.', arms: 'Un bras tendu devant lui : il va tenir une canne.' } },
    { x: 86, y: 120, lean: 24, aL: [6, 0], aR: [50, 20], lL: [10, -10], lR: [16, -8] },
    function (f, p) { return [S('La canne : un trait de sa main jusqu’au sol, avec une petite poignée.', K(L(p.hr[0] - 8, p.hr[1], p.hr[0] + 2, p.hr[1], p.hr[0] + 6, 162), 'o')), S('Le sol.', GROUND)]; });

  action({ id: 'reculer', n: 'Reculer', k: 'reculer surprise surpris étonné peur en arrière se protéger stop',
    tip: 'À réutiliser partout : penché vers l’avant, il veut y aller. Penché vers l’arrière, il n’en veut pas : surprise, peur ou refus. Une main levée devant lui le protège.',
    say: { body: 'Le corps, penché vers l’arrière : il s’éloigne de ce qu’il voit.', legs: 'Une jambe part en arrière : il recule d’un pas.', arms: 'Une main levée devant lui, comme pour dire stop. L’autre bras part en arrière.' } },
    { x: 96, y: 120, lean: -16, aL: [-45, -100], aR: [75, 165], lL: [-30, -8], lR: [0, 6] },
    function (f) { return [S('Une bouche ronde : il est surpris.', face(f, 'oh')), S('Un point d’exclamation devant lui.', K(T(164, 70, 44, '!'), 'r')), S('Le sol.', GROUND)]; });

  action({ id: 'pousser', n: 'Pousser', k: 'pousser effort force lourd travail déplacer aider',
    tip: 'À réutiliser partout : celui qui pousse penche vers l’objet, les bras tendus, une jambe loin derrière. Plus c’est lourd, plus il penche.',
    say: { body: 'Le corps, très penché vers l’avant : il met tout son poids.', legs: 'Une jambe pliée devant, l’autre tendue loin derrière : elle pousse sur le sol.', arms: 'Les deux bras tendus bien droit devant lui.' } },
    { x: 62, y: 122, lean: 34, aL: [84, 88], aR: [86, 90], lL: [-48, -40], lR: [24, -18] },
    function (f, p) { return [S('Une grosse caisse, juste au bout de ses mains.', K(R(p.hr[0] + 2, 92, 62, 73, 4), 'o')), S('Des gouttes : c’est lourd.', K([L(p.h[0] - 14, p.h[1] - 22, p.h[0] - 20, p.h[1] - 32), L(p.h[0] - 2, p.h[1] - 26, p.h[0] - 4, p.h[1] - 38)], 'b')), S('Le sol.', GROUND)]; });

  action({ id: 'tirer', n: 'Tirer', k: 'tirer corde effort force lourd traîner ramener filet',
    tip: 'À réutiliser partout : celui qui tire fait le contraire de celui qui pousse. Il penche vers l’arrière, loin de l’objet, et ses pieds sont devant lui.',
    say: { body: 'Le corps, penché vers l’arrière : il s’éloigne de ce qu’il tire.', legs: 'Les deux pieds plantés devant lui : ils le retiennent.', arms: 'Les deux bras tendus devant lui.' } },
    { x: 70, y: 122, lean: -26, aL: [82, 92], aR: [86, 96], lL: [24, 34], lR: [40, 50] },
    function (f, p) { return [S('Une corde bien tendue, de ses mains jusqu’à une caisse.', K([L(p.hr[0], p.hr[1], 158, p.hr[1] + 3), R(158, 84, 36, 81, 4)], 'o')), S('Le sol.', GROUND)]; });

  action({ id: 'monter', n: 'Monter', k: 'monter grimper escalier marche montagne s’élever progresser effort',
    tip: 'À réutiliser partout : pour monter, un genou se lève très haut, plus haut que l’autre pied. Le dos penche un peu vers la pente.',
    say: { body: 'Le corps, un peu penché vers l’avant.', legs: 'Un genou levé très haut : ce pied se pose sur la marche. L’autre jambe reste tendue en bas.', arms: 'Un bras devant, un bras derrière, comme pour marcher.' } },
    { x: 78, y: 104, lean: 10, aL: [-30, -14], aR: [40, 70], lL: [-10, -4], lR: [78, 4] },
    function (f, p) { var x = p.fr[0], y = p.fr[1]; return [S('L’escalier : chaque marche passe sous un pied.', K(L(40, p.fl[1], x - 10, p.fl[1], x - 10, y, x + 26, y, x + 26, y - 24, x + 60, y - 24, x + 60, y - 48, 196, y - 48), 'o'))]; });

  action({ id: 'tomber', n: 'Tomber', k: 'tomber chute trébucher glisser accident faiblesse se relever',
    tip: 'À réutiliser partout : quand quelqu’un tombe, plus rien n’est droit. Le dos est presque couché, les bras et les jambes partent dans tous les sens, et les pieds ne touchent plus le sol.',
    say: { body: 'Le corps, tellement penché qu’il est presque couché : il ne tient plus debout.', legs: 'Les jambes en l’air, derrière lui : ses pieds ont quitté le sol.', arms: 'Les bras lancés devant lui, pour se rattraper.' } },
    { x: 88, y: 112, lean: 66, aL: [20, 50], aR: [40, 72], lL: [-80, -110], lR: [-50, -80] },
    function (f, p) { return [S('Une bouche ronde : oh !', face(f, 'oh')), S('La pierre sur laquelle il a buté.', K('M40 165 Q50 146 62 165 Z', 'gris')), S('Des traits courbes : il bascule.', K([Q(70, 60, 96, 46, 122, 56), Q(60, 76, 70, 68, 82, 66)], 'b')), S('Le sol.', GROUND)]; });

  (function () {
    var f = fig({ x: 52, y: 123, lean: 14, lL: [-30, -10], lR: [26, 6], aL: [-40, -20], aR: [80, 62] }), h = f.pts.hr;
    add({ id: 'a-toi-bouger', n: 'À toi d’inventer', cat: 'action', ex: 1, k: 'inventer exercice mouvement lancer danser grimper porter nager à toi improviser trois questions',
      tip: 'Il n’y a pas de bonne réponse : deux personnes ne dessinent jamais le même mouvement. Si ton dessin ne se comprend pas, change une seule chose, le dos, les jambes ou les bras, et regarde ce que ça donne.',
      steps: [
        S('Choisis un mouvement que tu n’as pas encore dessiné. Par exemple : lancer. Écris le mot.', K(T(46, 26, 17, 'LANCER'), 'r')),
        S('Question 1, le dos : droit ou penché ? Pour lancer loin, on se penche vers l’avant.', f.body),
        S('La tête, au bout du corps.', f.head),
        S('Question 2, les jambes : serrées, écartées ou pliées ? Écartées, une devant, une derrière : il tient bien debout.', f.legs),
        S('Question 3, les bras : en bas, devant ou en haut ? Celui qui vient de lancer est tendu devant. L’autre part en arrière.', f.arms),
        S('Ce qu’il a lancé : un ballon.', K(C(h[0] + 44, h[1] - 44, 9), 'o')),
        S('Des petits traits entre sa main et le ballon : le chemin du ballon.', K([L(h[0] + 6, h[1] - 8, h[0] + 12, h[1] - 16), L(h[0] + 17, h[1] - 22, h[0] + 23, h[1] - 29), L(h[0] + 28, h[1] - 34, h[0] + 34, h[1] - 39)], 'gris')),
        S('Le sol.', L(8, 165, 110, 165)),
        S('À toi ! Choisis un de ces mots, ou un autre. Sur ta feuille, réponds aux trois questions, puis dessine.', K([D(128, 110, 2.6), D(128, 128, 2.6), D(128, 146, 2.6), D(128, 164, 2.6)], 'r'), T(162, 115, 13, 'DANSER', 56), T(162, 133, 13, 'GRIMPER', 56), T(162, 151, 13, 'PORTER', 56), T(162, 169, 13, 'NAGER', 56))] });
  })();

  action({ id: 'abattu', n: 'Découragé', k: 'triste découragé abattu fatigué chagrin déprimé tristesse corps', tip: 'À réutiliser partout : tout ce qui tombe dit la tristesse ou la fatigue. Le dos penche, la tête descend, les bras pendent. Tout ce qui monte dit la joie.',
    say: { body: 'Le corps, penché vers l’avant : il n’a plus de force.', legs: 'Les jambes droites et serrées : il ne va nulle part.', arms: 'Les bras pendent, sans rien faire.' } },
    { x: 92, lean: 14, aL: [10, 4], aR: [22, 10], lL: [0, 0], lR: [8, 0] },
    function (f) { return [S('Une bouche à l’envers.', face(f, 'triste')), S('Un petit nuage gris au-dessus de lui.', K(cloud(130, 24, 60, 30), 'gris')), S('Quelques gouttes, et le sol.', K([L(118, 46, 114, 56), L(132, 48, 128, 58), L(146, 46, 142, 56)], 'b'), GROUND)]; });

  action({ id: 'sur-de-lui', n: 'Sûr de lui', k: 'confiance courage décidé ferme tenir bon solide debout assurance corps', tip: 'À réutiliser partout : un dos bien droit et des pieds écartés disent « je suis solide ». Les coudes pointés vers l’extérieur prennent de la place : il n’a pas peur.',
    say: { body: 'Le corps, parfaitement droit : il ne bouge pas, il tient bon.', legs: 'Les pieds écartés : il est bien planté, on ne le fera pas tomber.', arms: 'Les mains sur les hanches, les coudes vers l’extérieur.' } },
    { x: 100, aL: [-62, 48], aR: [62, -48], lL: [-12, -4], lR: [12, 4] },
    function (f) { return [S('Un sourire tranquille.', face(f, 'calme')), S('Le sol, bien solide sous ses pieds.', GROUND)]; });

  action({ id: 'reussi', n: 'Réussi !', k: 'réussir bravo y arriver but atteint joie fierté content effort corps', tip: 'À réutiliser partout : un bras levé plus haut que la tête dit la victoire ou la joie. Un seul bras suffit.',
    say: { body: 'Le corps, bien droit.', legs: 'Les pieds un peu écartés : il est solide.', arms: 'Un bras levé plus haut que la tête, l’autre main sur la hanche.' } },
    { x: 96, aL: [-62, 48], aR: [150, 176], lL: [-10, -4], lR: [14, 4] },
    function (f, p) { return [S('Un grand sourire.', face(f)), S('Des petits traits autour de sa main levée : bravo !', K([L(p.hr[0] - 14, p.hr[1] - 6, p.hr[0] - 22, p.hr[1] - 12), L(p.hr[0], p.hr[1] - 12, p.hr[0], p.hr[1] - 22), L(p.hr[0] + 14, p.hr[1] - 6, p.hr[0] + 22, p.hr[1] - 12)], 'y')), S('Le sol.', GROUND)]; });

  /* ================= IDÉES : la rançon, le Mémorial, les qualités de Jéhovah ================= */
  add({ id: 'rancon', n: 'La rançon', cat: 'idee', k: 'rançon mort de jésus sacrifice racheter balance vie parfaite adam', w: 'RANÇON',
    m: 'Adam a perdu la vie parfaite, pour lui et pour nous. Jésus a donné sa vie parfaite pour nous la rendre. C’est la rançon.', r: 'Matthieu 20:28 ; 1 Timothée 2:6',
    tip: 'Une balance dit « c’est égal » : une vie parfaite contre une vie parfaite.', steps: [
      S('Un poteau et un pied : la balance.', L(100, 44, 100, 166), L(70, 166, 130, 166)),
      S('Une barre bien droite en haut : les deux côtés sont égaux.', L(36, 54, 164, 54), C(100, 42, 6)),
      S('Deux plateaux qui pendent.', L(44, 54, 24, 108), L(44, 54, 64, 108), 'M20 108 Q44 132 68 108 Z', L(156, 54, 136, 108), L(156, 54, 176, 108), 'M132 108 Q156 132 180 108 Z'),
      S('À gauche, un cœur gris : la vie parfaite qu’Adam a perdue.', K(heart(44, 94, 10), 'gris')),
      S('À droite, un cœur rouge : la vie parfaite que Jésus a donnée.', K(heart(156, 94, 10), 'r'))] });

  add({ id: 'memorial', n: 'Le Mémorial', cat: 'idee', k: 'mémorial repas du seigneur pain sans levain vin coupe mort de jésus souvenir', w: 'MÉMORIAL',
    m: 'Une fois par an, on se souvient de la mort de Jésus, comme il l’a demandé : avec du pain sans levain et du vin rouge.', r: 'Luc 22:19, 20', steps: [
      S('Une assiette : un ovale tout plat.', E(62, 138, 50, 13)),
      S('Dessus, un pain plat, sans levain.', K(['M28 132 Q62 108 96 132', L(28, 132, 96, 132)], 'o'), D(48, 126, 2), D(62, 123, 2), D(76, 126, 2)),
      S('Une coupe : un demi-rond.', 'M118 66 H180 Q180 112 149 112 Q118 112 118 66 Z'),
      S('Un pied et une base.', L(149, 112, 149, 152), L(128, 154, 170, 154)),
      S('Du vin rouge dedans.', K([L(124, 82, 174, 82), Q(124, 82, 149, 104, 174, 82)], 'r'))] });

  add({ id: 'qualites', n: 'Les qualités de Jéhovah', cat: 'idee', k: 'qualités jéhovah amour justice puissance sagesse comment est dieu', w: 'AMOUR · JUSTICE · PUISSANCE · SAGESSE',
    m: 'Les quatre grandes qualités de Jéhovah : l’amour, la justice, la puissance et la sagesse.', r: '1 Jean 4:8 ; Deutéronome 32:4 ; Isaïe 40:26 ; Romains 11:33',
    tip: 'On ne dessine pas Jéhovah. On dessine ce qu’il est : quatre petits signes, et le mot à côté de chacun.', steps: [
      S('Un cœur : l’amour.', K(heart(52, 54, 24), 'r')),
      S('Une balance, pour la justice. D’abord le pied.', L(146, 30, 146, 84), L(130, 84, 162, 84), N('En haut, une barre bien droite.'), L(118, 38, 174, 38), N('Un plateau qui pend à gauche.'), L(118, 38, 108, 62), L(118, 38, 128, 62), 'M106 62 Q118 74 130 62 Z', N('Le même à droite : la balance est juste.'), L(174, 38, 164, 62), L(174, 38, 184, 62), 'M162 62 Q174 74 186 62 Z'),
      S('Un éclair : la puissance.', K(Z(62, 108, 36, 150, 52, 150, 42, 186, 74, 138, 58, 138), 'y')),
      S('Une ampoule : la sagesse.', K(C(146, 138, 22), 'y'), R(137, 160, 18, 14, 3), N('Trois petits traits : elle brille.'), K(rays(146, 138, 30, 40, [-60, 0, 60]), 'y'))] });

  add({ id: 'serpent', n: 'Le serpent (Satan)', cat: 'idee', k: 'satan diable serpent mensonge menteur éden ève ennemi tentation',
    m: 'Satan s’est servi d’un serpent pour mentir à Ève. La Bible l’appelle « le père du mensonge ».', r: 'Genèse 3:1-5 ; Jean 8:44', steps: [
      S('Un corps qui ondule.', K('M24 160 Q44 112 76 144 Q108 176 124 124 Q132 100 150 98', 'g')),
      S('La tête : un ovale.', K(E(164, 92, 16, 11), 'g')),
      S('Un œil, et une langue fourchue.', D(168, 88, 2.5), K([L(180, 94, 190, 92, 197, 86), L(190, 92, 197, 98)], 'r')),
      S('Une bulle : ce qu’il dit…', 'M26 16 H126 Q136 16 136 26 V50 Q136 60 126 60 H118 L140 78 L98 60 H26 Q16 60 16 50 V26 Q16 16 26 16 Z'),
      S('… est un mensonge. Écris le mot en rouge.', K(T(76, 46, 19, 'MENSONGE', 100), 'r'))] });

  /* ================= RÉCITS : un grand moment, un seul dessin ================= */
  function recit(id, n, k, kid, r, m, steps, tip) { add({ id: id, n: n, cat: 'recit', k: k, kid: kid, r: r, m: m, tip: tip, steps: steps }); }

  recit('buisson', 'Le buisson en feu', 'moïse buisson ardent feu flammes sandales horeb', 1, 'Exode 3:1-5',
    'Jéhovah a parlé à Moïse depuis un buisson qui était en feu et qui, pourtant, ne se consumait pas : le feu ne l’abîmait pas.', [
      S('Un buisson : un nuage posé par terre.', K(cloud(86, 118, 116, 78), 'g')),
      S('Un petit tronc.', K([L(80, 156, 80, 170), L(92, 156, 92, 170)], 'o')),
      S('Des flammes dessus. Il brûle, mais il ne s’abîme pas !', K(['M64 86 Q48 62 66 42 Q68 58 76 52 Q90 72 64 86 Z', 'M106 80 Q88 52 108 28 Q110 48 120 40 Q136 64 106 80 Z'], 'o')),
      S('Une paire de sandales : Moïse les a enlevées.', E(160, 158, 8, 14), E(182, 158, 8, 14), L(153, 152, 167, 152), L(175, 152, 189, 152)),
      S('Le sol.', L(15, 172, 140, 172))]);

  (function () {
    var m = fig({ x: 132, y: 138, s: 0.7, robe: 1, aR: [80, 150], aL: [-15, -5] });
    var a = fig({ x: 96, y: 140, s: 0.66, lean: 8, aL: [-25, -10], aR: [25, 10], lL: [-16, -4], lR: [16, 4] });
    var b = fig({ x: 66, y: 150, s: 0.46, lean: 8, aL: [-25, -10], aR: [25, 10], lL: [-16, -4], lR: [16, 4] });
    var hx = m.pts.hr[0], hy = m.pts.hr[1];
    recit('mer-rouge', 'La mer Rouge', 'moïse mer rouge traverser israélites égypte pharaon murs d’eau sauvés', 1, 'Exode 14:21, 22',
      'Jéhovah a ouvert la mer Rouge. Son peuple a traversé à pied sec, avec un mur d’eau à droite et un mur d’eau à gauche.', [
        S('À gauche, un mur d’eau : une grande vague debout, qui s’enroule en haut.', K('M6 172 V50 Q6 20 32 24 Q54 30 46 52 Q38 46 36 62 V172', 'b')),
        S('À droite, un autre mur d’eau, pareil.', K('M194 172 V50 Q194 20 168 24 Q146 30 154 52 Q162 46 164 62 V172', 'b')),
        S('Entre les deux, le fond de la mer, tout sec : un trait et des petits cailloux.', K([L(36, 172, 164, 172), D(60, 180, 2), D(84, 184, 2), D(110, 180, 2), D(138, 184, 2)], 'y')),
        S('Devant, Moïse, le bras levé.', m.body, m.head, m.arms),
        S('Son bâton, bien droit.', K(L(hx, hy - 16, hx, hy + 40), 'o')),
        S('Derrière lui, le peuple qui marche : un grand et un petit.', a.body, a.head, a.legs, a.arms, b.body, b.head, b.legs, b.arms),
        S('Un poisson dans le mur d’eau : il les regarde passer.', K(['M10 110 Q19 101 28 110 Q19 119 10 110 Z', Z(28, 110, 33, 105, 33, 115)], 'o'), D(15, 108, 1.5))]);
  })();

  recit('babel', 'La tour de Babel', 'babel tour langues langages nimrod construire ciel confusion', 0, 'Genèse 11:1-9',
    'Les hommes voulaient une tour jusqu’au ciel. Jéhovah a mélangé leur langage : ils ne se comprenaient plus.', [
      S('Un grand rectangle : le bas de la tour.', R(48, 132, 104, 36, 2)),
      S('Un étage plus petit, puis encore un.', R(62, 98, 76, 34, 2), R(76, 66, 48, 32, 2)),
      S('Le haut n’est pas fini : des traits tout cassés.', L(84, 66, 84, 46, 94, 54), L(116, 66, 116, 52, 106, 58)),
      S('Deux bulles : deux ouvriers qui parlent.', 'M8 20 H46 Q52 20 52 26 V44 Q52 50 46 50 H34 L40 62 L22 50 H8 Q2 50 2 44 V26 Q2 20 8 20 Z', 'M154 20 H192 Q198 20 198 26 V44 Q198 50 192 50 H178 L160 62 L166 50 H154 Q148 50 148 44 V26 Q148 20 154 20 Z'),
      S('Un signe différent dans chaque bulle : ils ne se comprennent plus.', K(star(27, 35, 9), 'r'), K(L(160, 40, 167, 28, 174, 40, 181, 28, 188, 40), 'b'))]);

  (function () {
    var a = fig({ x: 36, y: 132, s: 0.66, aR: [150, 175], aL: [-20, -8], lL: [-14, -4], lR: [16, 4] });
    var b = fig({ x: 164, y: 132, s: 0.66, aL: [-150, -175], aR: [20, 8], lL: [-14, -4], lR: [16, 4] });
    recit('espions', 'La grappe de la Terre promise', 'espions terre promise canaan grappe raisin josué caleb douze', 1, 'Nombres 13:23',
      'La Terre promise était si riche qu’il fallait deux hommes pour porter une seule grappe de raisin.', [
        S('Deux bonshommes qui marchent l’un derrière l’autre.', a.body, a.head, a.legs, b.body, b.head, b.legs),
        S('Une longue barre posée sur leurs épaules. Ils la tiennent.', K(L(20, 96, 180, 96), 'o'), a.arms, b.arms),
        S('Une énorme grappe pendue au milieu : trois ronds, deux ronds, un rond.', K([L(100, 96, 100, 106), C(84, 116, 9), C(100, 116, 9), C(116, 116, 9), C(92, 132, 9), C(108, 132, 9), C(100, 148, 9)], 'v')),
        S('Une feuille, et le sol.', K('M100 100 Q118 84 130 100 Q116 108 100 100 Z', 'g'), GROUND)]);
  })();

  recit('fournaise', 'Les trois Hébreux', 'fournaise four feu hanania mishael azarias shadrak méshak abed-négo statue fidèles nabuchodonosor', 1, 'Daniel 3',
    'Shadrak, Méshak et Abed-Négo ont refusé d’adorer la statue en or du roi. Jéhovah a envoyé son ange et les a sauvés du feu.', [
      S('Un très grand feu.', K('M100 12 Q190 96 162 152 Q148 180 100 180 Q52 180 38 152 Q10 96 100 12 Z', 'o')),
      S('Trois amis debout dans le feu : un rond et un rectangle chacun.', C(68, 116, 10), R(59, 128, 18, 32, 3), C(100, 116, 10), R(91, 128, 18, 32, 3), C(132, 116, 10), R(123, 128, 18, 32, 3)),
      S('Ils n’ont rien : trois sourires.', Q(64, 118, 68, 122, 72, 118), Q(96, 118, 100, 122, 104, 118), Q(128, 118, 132, 122, 136, 118)),
      S('Un quatrième, en jaune : l’ange que Jéhovah a envoyé.', K([C(100, 70, 10), R(91, 82, 18, 22, 3), rays(100, 70, 15, 23, [-60, 0, 60])], 'y'))]);

  (function () {
    var b = fig({ x: 62, y: 157, s: 0.8, robe: 1, aL: [-150, -175], aR: [150, 175] });
    var a = fig({ x: 146, y: 92, s: 0.62, robe: 1, dir: -1, aL: [-60, -70], aR: [60, 30] });
    recit('naissance', 'Un ange annonce la naissance de Jésus', 'jésus bébé naissance marie joseph mangeoire bethléem bergers ange anges bonne nouvelle nuit troupeau', 1, 'Luc 2:8-16',
      'Jésus est né à Bethléem. Cette nuit-là, un ange l’a dit à des bergers : « N’ayez pas peur, car je vous annonce une bonne nouvelle. »', [
        S('Le sol, et la lune : c’est la nuit.', L(14, 165, 186, 165), N('La lune : un croissant.'), K('M22 34 A15 15 0 1 0 42 54 A12 12 0 1 1 22 34 Z', 'y')),
        S('Un berger : une longue robe et la tête.', b.body, b.head, b.legs),
        S('Son mouton : un petit nuage, une tête, deux pattes.', cloud(112, 146, 34, 22), N('Sa tête.'), { d: C(92, 144, 6), f: 1 }, N('Ses pattes.'), L(104, 156, 104, 165), L(120, 156, 120, 165)),
        S('Dans le ciel, un ange : une longue robe et la tête.', a.body, a.head, a.legs, N('Ses bras, ouverts.'), a.arms),
        S('Un nuage sous ses pieds.', K(cloud(146, 108, 54, 16), 'b')),
        S('De la lumière qui descend vers le berger : de grands traits.', K([L(112, 80, 90, 88), L(114, 92, 92, 106), L(118, 104, 100, 122)], 'y')),
        S('L’ange sourit.', face(a)),
        S('Le berger a peur : il lève les bras.', b.arms, N('Sa bouche fait un rond.'), face(b, 'oh')),
        S('Ce que dit l’ange.', K(T(78, 16, 14, 'N’ayez pas peur.'), 'r'))],
      'Les bergers ont couru à Bethléem et ils ont trouvé le bébé couché dans une mangeoire. Les astrologues, eux, sont arrivés bien plus tard, dans une maison.');
  })();

  recit('pains-poissons', 'Cinq pains et deux poissons', 'jésus miracle nourrir foule pains poissons paniers cinq mille', 1, 'Matthieu 14:17-21',
    'Avec cinq pains et deux poissons, Jésus a nourri des milliers de personnes. Il en est même resté !', [
      S('Cinq petits pains : cinq ovales.', K([E(28, 44, 15, 10), E(64, 44, 15, 10), E(100, 44, 15, 10), E(136, 44, 15, 10), E(172, 44, 15, 10)], 'o')),
      S('Un poisson : deux courbes et un triangle.', K(['M30 92 Q56 72 82 92 Q56 112 30 92 Z', Z(82, 92, 98, 80, 98, 104)], 'b'), D(44, 90, 2.5)),
      S('Un deuxième poisson.', K(['M108 92 Q134 72 160 92 Q134 112 108 92 Z', Z(160, 92, 176, 80, 176, 104)], 'b'), D(122, 90, 2.5)),
      S('Un grand panier.', 'M46 136 H154 L142 180 H58 Z', L(50, 150, 150, 150), L(54, 164, 146, 164)),
      S('Il déborde : il en reste encore !', K([Q(60, 136, 74, 116, 88, 136), Q(88, 136, 102, 112, 116, 136), Q(116, 136, 130, 118, 142, 136)], 'o'))]);

  recit('tombe-vide', 'Jésus est ressuscité', 'jésus ressuscité résurrection tombe vide pierre roulée troisième jour vivant', 1, 'Matthieu 28:1-7 ; Actes 10:40',
    'Le troisième jour, la tombe était vide : Jéhovah avait ressuscité Jésus.', [
      S('Une colline de pierre : un grand demi-rond.', 'M16 170 Q16 48 100 48 Q184 48 184 170'),
      S('L’entrée de la tombe : une porte ronde.', 'M66 170 V126 Q66 96 92 96 Q118 96 118 126 V170'),
      S('La grosse pierre ronde, roulée sur le côté.', K(C(148, 140, 30), 'gris')),
      S('De la lumière sort de la tombe : elle est vide, Jésus est vivant !', K(rays(92, 136, 12, 30, [-45, 0, 45]), 'y')),
      S('Le sol.', L(8, 170, 192, 170))]);

  (function () {
    var a = fig({ x: 58, y: 116, aR: [75, 95], aL: [-20, -8] }), b = fig({ x: 142, y: 116, dir: -1, aL: [-75, -95], aR: [20, 8] });
    add({ id: 'jonathan', n: 'David et Jonathan', cat: 'perso', k: 'david jonathan amis amitié ami fidèle arc poignée de main', r: '1 Samuel 18:1-4',
      tip: 'Le détail qui fait reconnaître ces deux amis : une poignée de main, et l’arc de Jonathan.', steps: [
        S('Un premier bonhomme, la main tendue : David.', a.body, a.head, a.legs, a.arms),
        S('En face, un deuxième : Jonathan. Leurs mains se rejoignent.', b.body, b.head, b.legs, b.arms),
        S('Deux sourires.', face(a), face(b)),
        S('L’arc de Jonathan, dans son dos.', K('M170 70 Q198 102 170 134', 'o'), L(170, 70, 170, 134)),
        S('Un cœur : ce sont de vrais amis.', K(heart(100, 22, 10), 'r')),
        S('Le sol.', GROUND), NAME('David et Jonathan', 0, 1)] });
  })();

  /* ================= RÉCITS, deuxième série ================= */
  var RIVER = 'q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0';

  recit('moise-bebe', 'Moïse bébé', 'moïse bébé corbeille panier nil roseaux miriam fille de pharaon', 1, 'Exode 2:3-10',
    'Pour le protéger, sa maman a caché Moïse bébé dans une corbeille en papyrus, au milieu des roseaux du Nil.', [
      S('La corbeille : un demi-rond.', K('M52 118 H148 Q146 158 100 158 Q54 158 52 118 Z', 'o')),
      S('Un quadrillage : elle est tressée.', K([L(60, 132, 140, 132), L(70, 146, 130, 146), L(84, 118, 84, 156), L(100, 118, 100, 158), L(116, 118, 116, 156)], 'o')),
      S('La tête du bébé qui dépasse, et sa couverture.', C(84, 104, 13), Q(98, 108, 124, 96, 146, 118), D(80, 102, 2), D(89, 102, 2), Q(80, 108, 84, 112, 89, 108)),
      S('Des roseaux de chaque côté.', K([L(24, 170, 24, 70), L(36, 170, 40, 90), L(170, 170, 170, 66), L(182, 170, 178, 92)], 'g'), K([E(24, 62, 4, 12), E(170, 58, 4, 12)], 'o')),
      S('L’eau du Nil.', K('M10 172 ' + RIVER, 'b'))]);

  recit('abraham-isaac', 'Abraham et Isaac', 'abraham isaac autel bélier sacrifice obéir moria foi', 0, 'Genèse 22:9-13',
    'Abraham a obéi à Jéhovah en tout. Jéhovah l’a arrêté et a fourni un bélier à la place d’Isaac.', [
      S('Un autel en pierres : trois en bas, deux en haut.', K([R(10, 134, 26, 22, 6), R(38, 134, 26, 22, 6), R(66, 134, 26, 22, 6), R(24, 112, 28, 22, 6), R(54, 112, 28, 22, 6)], 'gris')),
      S('Du bois posé dessus.', K([L(20, 106, 86, 106), L(26, 98, 80, 98)], 'o')),
      S('Un bélier : un nuage pour la laine.', cloud(156, 122, 62, 40)),
      S('Sa tête, vers l’autel, et quatre pattes.', E(122, 114, 9, 12), D(119, 112, 2), L(140, 138, 140, 156), L(150, 140, 150, 156), L(164, 140, 164, 156), L(174, 138, 174, 156)),
      S('Une grosse corne enroulée comme un escargot : c’est elle qui fait le bélier.', K('M124 102 Q142 94 142 110 Q142 122 131 120 Q124 117 128 110 Q131 106 134 110', 'o')),
      S('Au-dessus, un buisson : un nuage vert sur un petit tronc. La corne est prise dedans.', K([cloud(128, 80, 56, 34), L(104, 156, 108, 94)], 'g')),
      S('Le sol.', L(8, 156, 192, 156))]);

  recit('femme-lot', 'La femme de Loth', 'loth lot sodome femme sel colonne regarder en arrière désobéir', 0, 'Genèse 19:26 ; Luc 17:32',
    'Elle a regardé en arrière, vers ce qu’elle avait laissé à Sodome. Elle est devenue une colonne de sel.', [
      S('Une colonne avec une tête : elle ne bouge plus.', K(['M92 160 L98 84 Q100 70 112 70 Q124 70 126 84 L132 160 Z', C(112, 54, 14)], 'gris')),
      S('Des petits points : c’est du sel.', K([D(108, 100, 2), D(118, 116, 2), D(106, 132, 2), D(120, 144, 2), D(112, 88, 2)], 'gris')),
      S('Derrière elle, une ville et du feu.', R(150, 120, 14, 40, 1), R(168, 104, 14, 56, 1), K('M166 96 Q154 78 166 62 Q168 74 174 70 Q184 84 166 96 Z', 'o')),
      S('Une flèche vers l’avant : il fallait avancer sans se retourner.', K(arrow(80, 120, 18, 120), 'r')),
      S('Le sol.', L(8, 160, 192, 160))]);

  recit('veau-or', 'Pas d’idoles', 'veau d’or idole idoles statue adorer images interdit sinaï', 0, 'Exode 32:1-8 ; 1 Jean 5:21',
    'Au Sinaï, le peuple a adoré un veau en or. Jéhovah veut qu’on n’adore que lui, sans images ni statues.', [
      S('Un socle : un rectangle.', R(60, 134, 80, 18, 2)),
      S('Le corps du veau : un ovale, et quatre pattes.', K([E(96, 102, 30, 16), L(76, 114, 76, 134), L(88, 117, 88, 134), L(106, 117, 106, 134), L(118, 114, 118, 134)], 'y')),
      S('La tête, deux petites cornes, une queue.', K([C(132, 84, 12), L(125, 75, 121, 64), L(139, 75, 143, 64), Q(66, 98, 56, 102, 60, 116)], 'y'), D(136, 82, 2)),
      S('Un grand rond rouge autour.', K(C(100, 100, 80), 'r')),
      S('Un trait rouge en travers : non !', K(L(44, 44, 156, 156), 'r'))]);

  recit('gedeon', 'Gédéon', 'gédéon 300 hommes jarres torches cors madian juge courage', 0, 'Juges 7:16-22',
    'Avec seulement 300 hommes, des cors, des jarres et des torches, Gédéon a gagné. La force venait de Jéhovah.', [
      S('Une grande jarre : un col étroit et un gros ventre.', K('M40 84 H76 V96 Q100 116 88 166 H28 Q16 116 40 96 Z', 'o')),
      S('Elle se casse : une fissure en zigzag, et deux morceaux qui sautent.', L(58, 84, 50, 108, 64, 126, 52, 150), K([Z(100, 136, 112, 130, 110, 146), Z(4, 128, 14, 120, 18, 136)], 'o')),
      S('Une torche cachée dedans : un bâton qui dépasse…', L(58, 78, 58, 52)),
      S('… et une grande flamme.', K('M58 54 Q40 36 58 8 Q61 26 68 20 Q82 38 58 54 Z', 'r'), K('M58 50 Q50 40 58 28 Q64 40 58 50 Z', 'y')),
      S('Un cor : un tuyau courbé, tout fin d’un côté, très large de l’autre.', K(['M112 92 Q142 96 160 58', 'M112 100 Q156 112 184 70', L(112, 92, 112, 100)], 'y')),
      S('Le bout large : un ovale. C’est par là que le son sort.', K('M160 58 Q174 46 186 56 Q196 66 184 70 Q170 74 160 58 Z', 'y')),
      S('Trois traits : ça sonne très fort !', K([L(184, 40, 190, 28), L(194, 50, 200, 42), L(170, 40, 168, 28)], 'r')),
      S('Écris : 300.', K(T(150, 158, 36, '300', 70), 'r'))]);

  (function () {
    var f = fig({ x: 96, y: 118, lean: 8, aL: [10, 4], aR: [22, 10] });
    recit('job', 'Job', 'job fidèle épreuves souffrir intégrité satan maladie endurance', 0, 'Job 1:20-22 ; 2:7 ; Jacques 5:11',
      'Job a tout perdu et il est tombé très malade. Il est resté fidèle à Jéhovah, et Jéhovah l’a béni.', [
        S('Un bonhomme, le dos un peu courbé : Job.', f.body, f.head, f.legs, f.arms),
        S('Un visage triste.', face(f, 'triste')),
        S('Des petits points sur lui : il est malade.', K([D(92, 90, 2.5), D(103, 98, 2.5), D(96, 108, 2.5), D(105, 84, 2.5)], 'r')),
        S('À côté, un cœur bien entier : il reste fidèle.', K(heart(160, 66, 18), 'r')),
        S('Le sol.', GROUND), NAME('Job')]);
  })();

  (function () {
    var f = fig({ x: 50, y: 122, s: 0.85, aR: [70, 110], aL: [-30, -70] }), p = f.pts;
    recit('nehemie', 'Néhémie', 'néhémie muraille jérusalem rebâtir construire 52 jours pierres travail', 0, 'Néhémie 4:17, 18 ; 6:15',
      'Néhémie et le peuple ont rebâti la muraille de Jérusalem en 52 jours, malgré les ennemis.', [
        S('Un bonhomme : Néhémie.', f.body, f.head, f.legs),
        S('Une pierre dans une main, une arme dans l’autre : ils travaillaient en restant prêts.', f.arms, K(R(p.hr[0] - 2, p.hr[1] - 10, 22, 16, 3), 'gris'), K(L(p.hl[0], p.hl[1], p.hl[0] - 8, p.hl[1] - 34), 'gris')),
        S('La muraille qui monte : des pierres en escalier.', K([R(104, 138, 28, 22, 3), R(134, 138, 28, 22, 3), R(164, 138, 26, 22, 3), R(120, 114, 28, 22, 3), R(150, 114, 28, 22, 3), R(164, 90, 26, 22, 3)], 'o')),
        S('Un sourire, et le sol.', face(f), L(8, 162, 194, 162)),
        S('Écris : 52 jours.', K(T(130, 60, 22, '52 jours', 84), 'r'))]);
  })();

  recit('naaman', 'Naamân', 'naamân lèpre jourdain sept fois élisée petite fille guéri', 1, '2 Rois 5:1-14',
    'Une petite fille a dit à la femme de Naamân qu’un prophète d’Israël pouvait le guérir. Naamân s’est plongé sept fois dans le Jourdain, et sa lèpre a disparu.', [
      S('Le fleuve : des vagues.', K('M10 120 ' + RIVER, 'b'), K('M10 146 ' + RIVER, 'b')),
      S('Naamân dans l’eau : une tête et des épaules.', C(100, 74, 18), L(74, 114, 80, 96, 120, 96, 126, 114)),
      S('Un grand sourire : sa peau est toute neuve.', D(94, 71, 2.5), D(106, 71, 2.5), Q(92, 80, 100, 89, 108, 80)),
      S('Des éclats autour de lui : il est guéri !', K(rays(100, 74, 26, 38, [-70, -35, 0, 35, 70]), 'y')),
      S('Sept petits traits : il a plongé sept fois.', K([L(40, 172, 40, 188), L(52, 172, 52, 188), L(64, 172, 64, 188), L(76, 172, 76, 188), L(88, 172, 88, 188), L(100, 172, 100, 188), L(112, 172, 112, 188)], 'r'), K(T(154, 188, 18, '7 fois', 56), 'r'))]);

  recit('statue', 'La statue du rêve', 'daniel nabuchodonosor rêve statue or argent cuivre fer argile pierre royaume', 0, 'Daniel 2:31-35, 44',
    'Le roi a rêvé d’une immense statue. Une pierre l’a brisée : le Royaume de Dieu remplacera tous les gouvernements.', [
      S('La tête, en or.', K(C(84, 28, 16), 'y')),
      S('La poitrine et les bras, en argent.', K([R(66, 46, 36, 34, 3), L(66, 52, 48, 84), L(102, 52, 120, 84)], 'gris')),
      S('Le ventre et les cuisses, en cuivre.', K([R(68, 82, 32, 26, 3), L(76, 108, 76, 128), L(92, 108, 92, 128)], 'o')),
      S('Les jambes, en fer. Les pieds : du fer mélangé à de l’argile.', L(76, 130, 76, 158), L(92, 130, 92, 158), K([R(62, 158, 18, 10, 2), R(88, 158, 18, 10, 2)], 'o')),
      S('Une grosse pierre arrive et frappe les pieds !', K(C(142, 152, 16), 'b'), L(176, 118, 164, 134), L(186, 132, 172, 144), K([L(112, 146, 120, 152), L(110, 160, 120, 160)], 'r'))]);

  recit('ecriture-mur', 'L’écriture sur le mur', 'daniel main mur écriture mené tekel parsin festin roi babylone', 0, 'Daniel 5:5, 25-28, 30',
    'Pendant un festin, une main a écrit sur le mur. Daniel a expliqué : Dieu mettait fin au royaume de Babylone. Cette nuit-là, le roi Balthazar a été tué.', [
      S('Un mur : un grand rectangle.', K(R(10, 16, 180, 126, 3), 'gris')),
      S('Des mots mystérieux écrits dessus.', K(T(78, 58, 22, 'MENÉ MENÉ', 112), 'r'), K(T(78, 92, 22, 'TEKEL PARSÎN', 124), 'r')),
      S('Une main qui écrit : une paume, et un doigt tendu.', 'M152 108 Q148 94 160 92 L176 98 Q186 104 180 116 L168 124 Z', L(152, 108, 142, 100)),
      S('Le poignet. Il n’y a pas de bras !', L(170, 126, 180, 142), L(182, 118, 190, 132)),
      S('En bas, une table et une coupe renversée.', L(20, 172, 180, 172), K('M70 170 Q60 158 76 154 L92 162 Z', 'y'))]);

  recit('bapteme-jesus', 'Le baptême de Jésus', 'jésus baptême jean le baptiseur jourdain colombe esprit saint fils', 1, 'Matthieu 3:13-17',
    'Jean a baptisé Jésus dans le Jourdain. L’esprit de Dieu est descendu comme une colombe, et Jéhovah a dit : « Voici mon Fils, le bien-aimé, qui a mon approbation. »', [
      S('L’eau du Jourdain.', K('M10 142 ' + RIVER, 'b')),
      S('Jésus dans l’eau : une tête, une barbe courte, des épaules.', C(84, 98, 17), Q(71, 104, 84, 128, 97, 104), D(79, 95, 2.5), D(89, 95, 2.5), L(58, 136, 64, 122, 104, 122, 110, 136)),
      S('Jean, à côté de lui.', C(146, 94, 17), D(141, 91, 2.5), D(151, 91, 2.5), Q(140, 100, 146, 106, 152, 100), L(122, 136, 128, 116, 164, 116, 170, 136)),
      S('Une colombe qui descend. D’abord son corps, en forme de goutte.', K(['M60.6 41.2 Q75 58 94.2 50.8 Q105.4 46 107 36.4 Q100.6 30 93.4 34.8 Q80.6 32.4 60.6 41.2 Z', N('Son aile levée.'), 'M76.6 38 Q75 15.6 93.4 10 Q95.8 26 88.6 36.4', N('Sa queue : trois petits traits.'), L(63, 39.6, 54, 34), L(61.4, 42, 52, 41), L(63, 44.4, 54, 48.4)], 'b'), N('Son bec et son œil.'), K(L(107, 34.8, 114, 37.2, 106.6, 38.8), 'o'), D(101.4, 36.4, 1.5)),
      S('Des traits de lumière qui viennent du ciel.', K([L(36, 8, 46, 22), L(132, 8, 122, 22), L(150, 24, 136, 32)], 'y'))]);

  recit('lazare', 'Lazare', 'lazare résurrection ressuscité tombe marthe marie béthanie jésus', 1, 'Jean 11:38-44',
    'Lazare était mort depuis quatre jours. Jésus a crié : « Lazare, viens dehors ! » Et il est sorti, vivant.', [
      S('Une colline de pierre et l’entrée de la tombe.', 'M78 166 Q78 40 134 40 Q192 40 192 166', 'M106 166 V112 Q106 80 134 80 Q162 80 162 112 V166'),
      S('Lazare sort : une tête et un corps tout enveloppés.', C(134, 104, 12), 'M120 164 V128 Q120 118 134 118 Q148 118 148 128 V164'),
      S('Des bandes de tissu : des traits en travers.', L(120, 132, 148, 138), L(120, 146, 148, 152), L(124, 100, 144, 106)),
      S('Une bulle : Jésus l’appelle.', 'M12 30 H72 Q80 30 80 38 V58 Q80 66 72 66 H40 L24 80 L28 66 H12 Q4 66 4 58 V38 Q4 30 12 30 Z', K(T(42, 54, 13, 'Viens dehors !', 68), 'r')),
      S('Le sol.', L(6, 166, 196, 166))]);

  (function () {
    var j = fig({ x: 62, y: 126, robe: 1, s: 0.8, aR: [70, 95], aL: [-20, -8] });
    recit('marche-eau', 'Jésus marche sur l’eau', 'jésus marche sur l’eau mer pierre tempête bateau foi doute', 1, 'Matthieu 14:25-31',
      'Jésus a marché sur la mer. Pierre a voulu le rejoindre, a eu peur et a commencé à couler. Jésus lui a tendu la main.', [
        S('La mer : de grosses vagues.', K('M6 134 q14 -14 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0', 'b')),
        S('Jésus, debout sur l’eau, la main tendue.', j.body, j.head, j.arms),
        S('Deux yeux et une barbe courte.', beard(j, 1)),
        S('Pierre s’enfonce : une tête, un bras levé.', W([C(136, 112, 12), L(126, 120, j.pts.hr[0] + 4, j.pts.hr[1] + 2)], 4), D(132, 109, 1.3), D(140, 109, 1.3), { d: C(136, 116.5, 2.6), sw: 2.2 }),
        S('Au loin, le bateau.', K(['M150 62 H194 Q190 78 180 78 H162 Q152 78 150 62 Z', L(172, 62, 172, 34), Z(172, 36, 190, 54, 172, 54)], 'o')),
        S('Encore des vagues, en dessous.', K('M6 162 q14 -14 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0', 'b'))]);
  })();

  recit('pentecote', 'La Pentecôte', 'pentecôte esprit saint langues de feu disciples langues parler assemblée', 0, 'Actes 2:1-4',
    'À la Pentecôte, Jéhovah a donné l’esprit saint aux disciples. Ils se sont mis à parler d’autres langues.', [
      S('Quatre têtes : des disciples.', C(34, 112, 15), C(78, 112, 15), C(122, 112, 15), C(166, 112, 15)),
      S('Leurs épaules.', 'M14 160 Q14 134 34 134 Q54 134 54 160', 'M58 160 Q58 134 78 134 Q98 134 98 160', 'M102 160 Q102 134 122 134 Q142 134 142 160', 'M146 160 Q146 134 166 134 Q186 134 186 160'),
      S('Au-dessus de chacun, comme une petite flamme.', K([34, 78, 122, 166].map(function (x) { return 'M' + x + ' 88 Q' + (x - 12) + ' 72 ' + x + ' 54 Q' + (x + 2) + ' 68 ' + (x + 7) + ' 64 Q' + (x + 14) + ' 78 ' + x + ' 88 Z'; }), 'o')),
      S('Des sourires.', Q(27, 116, 34, 122, 41, 116), Q(71, 116, 78, 122, 85, 116), Q(115, 116, 122, 122, 129, 116), Q(159, 116, 166, 122, 173, 116)),
      S('Des bulles : ils parlent d’autres langues.', K([E(56, 28, 16, 10), E(100, 18, 16, 10), E(144, 28, 16, 10)], 'b'))],
    'L’esprit saint n’est pas une personne : c’est la force que Dieu utilise. On le dessine par ce qu’il fait.');

  (function () {
    var f = fig({ x: 112, y: 150, s: 0.8, lean: -90, lL: [90, 90], lR: [90, 84], aL: [150, 190], aR: [90, 80] });
    recit('damas', 'Saul sur la route de Damas', 'saul paul damas lumière aveugle jésus persécuter changer apôtre', 0, 'Actes 9:3-9',
      'Saul persécutait les disciples. Sur la route de Damas, une lumière venue du ciel a brillé autour de lui, et il est tombé par terre : Jésus lui parlait. Saul est devenu l’apôtre Paul.', [
        S('Dans le ciel, une lumière très forte : une étoile à beaucoup de pointes.', K(burst(40, 40, 28, 15, 12), 'y')),
        S('Des rayons qui descendent vers le sol.', K([L(62, 62, 82, 96), L(70, 50, 100, 78), L(52, 72, 62, 104)], 'y')),
        S('Saul est tombé par terre : un rectangle couché, la tête, les jambes.', f.body, f.head, f.legs),
        S('Un bras levé devant ses yeux : la lumière l’éblouit.', f.arms),
        S('Une voix : « Saul, Saul ! »', K(T(132, 34, 17, 'Saul, Saul !', 96), 'r')),
        S('Un panneau : la route de Damas.', L(172, 160, 172, 112), R(148, 92, 48, 22, 3), K(T(172, 108, 11, 'DAMAS', 38), 'b')),
        S('Le sol.', L(8, 162, 192, 162))]);
  })();

  /* ================= LA BOÎTE À DÉCO ================= */
  tool('bannieres', 'Quatre bannières', 'bannière ruban fanions rouleau parchemin explosion titre décor', 'Pour un titre. Écris toujours le mot d’abord, et dessine la bannière autour ensuite.', [
    S('Un ruban : un rectangle, et deux bouts en queue de poisson.', R(50, 12, 100, 26, 2), 'M50 20 H28 L38 31 L28 42 H50', 'M150 20 H172 L162 31 L172 42 H150'),
    S('Des fanions : un fil qui pend, et des triangles accrochés.', Q(20, 62, 100, 82, 180, 62), K([Z(38, 68, 54, 71, 44, 90), Z(76, 74, 94, 76, 84, 96)], 'o'), K([Z(110, 76, 128, 74, 120, 95), Z(148, 70, 164, 66, 158, 88)], 'b')),
    S('Un rouleau : un rectangle, et un bout enroulé de chaque côté.', R(44, 108, 112, 30, 2), C(44, 114, 7), C(156, 132, 7)),
    S('Une explosion : des pointes tout autour. Pour LE mot important.', K(burst(100, 170, 27, 17, 12), 'o'))]);

  tool('cadres-deco', 'Des cadres qui changent', 'cadre nuage pancarte panneau post-it feuille punaisée double cadre conteneur', 'Un cadre attire l’œil ou met une idée à part. Change de cadre pour changer de ton : un nuage pour une pensée, un panneau pour une règle.', [
    S('Un nuage : pour une pensée ou un rêve.', cloud(52, 46, 84, 56)),
    S('Un double cadre : pour une idée très importante.', R(108, 18, 78, 56, 3), R(115, 25, 64, 42, 2)),
    S('Un panneau planté : pour une règle ou une direction.', R(16, 108, 76, 42, 3), L(54, 150, 54, 192)),
    S('Une feuille au coin plié, punaisée : pour un rappel.', Z(114, 108, 186, 108, 186, 162, 172, 178, 114, 178), L(172, 178, 172, 162, 186, 162)),
    S('La punaise, en rouge.', K({ d: C(150, 108, 5), f: 1 }, 'r'))]);

  tool('puces-deco', 'Neuf puces', 'puce puces liste étoile cœur coche flèche astérisque losange énumérer', 'Une puce devant chaque idée. Garde la même puce dans toute une liste ; change-la quand tu changes de liste.', [
    S('Les plus simples : un point, un carré, un triangle.', D(28, 36, 6), R(82, 30, 12, 12, 1), Z(144, 28, 157, 36, 144, 44)),
    S('Un petit trait après chacune : c’est là qu’on écrit.', L(44, 36, 66, 36), L(104, 36, 126, 36), L(166, 36, 188, 36)),
    S('Une étoile, un cœur, une coche.', K(star(28, 100, 10), 'o'), K(heart(88, 100, 9), 'r'), K(L(142, 100, 148, 108, 158, 90), 'g')),
    S('Leurs petits traits.', L(44, 100, 66, 100), L(104, 100, 126, 100), L(166, 100, 188, 100)),
    S('Une flèche, un astérisque, un losange.', L(18, 164, 38, 164), L(31, 157, 38, 164, 31, 171), L(88, 153, 88, 175), L(79, 158, 97, 170), L(79, 170, 97, 158), Z(150, 153, 160, 164, 150, 175, 140, 164)),
    S('Et leurs traits.', L(46, 164, 66, 164), L(104, 164, 126, 164), L(166, 164, 188, 164))]);

  tool('separateurs-deco', 'Des séparateurs décorés', 'séparateur ligne décor étoile festons feuilles cœur diviser frise', 'Un séparateur dit : « on change de sujet ». Un simple trait suffit. Décore-le seulement si tu as le temps.', [
    S('Un trait, un point, un trait.', L(20, 24, 84, 24), D(100, 24, 4), L(116, 24, 180, 24)),
    S('Avec une étoile au milieu.', L(20, 62, 76, 62), K(star(100, 62, 11), 'o'), L(124, 62, 180, 62)),
    S('Des festons : des petits ponts à l’envers.', K('M20 96 q10 14 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0', 'b')),
    S('Une liane : un trait et des feuilles.', L(20, 140, 180, 140), K([E(48, 134, 9, 4), E(86, 146, 9, 4), E(124, 134, 9, 4), E(160, 146, 9, 4)], 'g')),
    S('Avec un cœur au milieu.', L(20, 180, 78, 180), K(heart(100, 180, 9), 'r'), L(122, 180, 180, 180))]);

  /* ================= FAIRE RESSORTIR : traits, ombres, effet waouh, couleur ================= */
  tool('trait-fin-gros', 'Trait fin, trait gros', 'épaisseur trait fin gros épais feutre pointe contour détails appuyer', 'Dans les livres, on n’appuie jamais plus fort : on change de feutre (pointe fine ou large), ou on repasse deux ou trois fois au même endroit. Tiens ton feutre sans le serrer et trace lentement. Le contour en gros, les détails en fin : l’œil voit d’abord l’essentiel.', [
    S('Un trait fin : un feutre à pointe fine.', W(L(26, 26, 174, 26), 2.5)),
    S('Un trait moyen : ton feutre de tous les jours.', L(26, 52, 174, 52)),
    S('Un gros trait : un feutre large, ou deux passages au même endroit.', W(L(26, 82, 174, 82), 11)),
    S('Une maison : le contour en gros.', W([R(66, 138, 68, 46, 2), L(56, 140, 100, 106, 144, 140)], 9)),
    S('Les détails en fin : la porte, les fenêtres, la poignée.', W([R(92, 158, 16, 26, 1), R(74, 148, 12, 12, 1), R(114, 148, 12, 12, 1), L(74, 154, 86, 154), L(114, 154, 126, 154)], 2.5), D(104, 172, 1.5))]);

  tool('lignes', 'La gamme des lignes', 'lignes tirets pointillés vagues zigzag hachures séparateur texture', 'Une ligne peut tout dire : des tirets pour « caché » ou « à venir », des vagues pour l’eau, des hachures serrées pour une zone sombre.', [
    S('Une ligne droite, puis des tirets.', L(26, 22, 174, 22), 'M26 46 H46 M58 46 H78 M90 46 H110 M122 46 H142 M154 46 H174'),
    S('Des pointillés.', D(30, 70, 3), D(48, 70, 3), D(66, 70, 3), D(84, 70, 3), D(102, 70, 3), D(120, 70, 3), D(138, 70, 3), D(156, 70, 3), D(172, 70, 3)),
    S('Des vagues et un zigzag.', K('M26 96 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0', 'b'), L(26, 122, 40, 110, 54, 122, 68, 110, 82, 122, 96, 110, 110, 122, 124, 110, 138, 122, 152, 110, 166, 122)),
    S('Deux carrés.', R(30, 138, 56, 50, 2), R(114, 138, 56, 50, 2)),
    S('Des hachures espacées : c’est clair.', W([L(30, 162, 54, 138), L(30, 186, 78, 138), L(52, 188, 86, 154), L(76, 188, 86, 178)], 2.5)),
    S('Des hachures serrées : c’est sombre.', W([L(114, 150, 126, 138), L(114, 162, 138, 138), L(114, 174, 150, 138), L(114, 186, 162, 138), L(124, 188, 170, 142), L(136, 188, 170, 154), L(148, 188, 170, 166), L(160, 188, 170, 178)], 2.5))]);

  tool('ombre', 'Une ombre grise', 'ombre ombres feutre gris relief volume hachures lumière', 'Imagine une lampe d’un côté. L’ombre se met toujours de l’autre côté, le plus souvent en bas et à droite, et du même côté sur toute la page : un coup de feutre gris le long du bord. Sans ombre, le dessin reste plat.', [
    S('Un cadre tout simple.', R(48, 66, 88, 78, 4)),
    S('Une lampe en haut à gauche : la lumière vient de là.', K(C(26, 30, 11), 'y'), N('Trois petits traits : elle éclaire.'), K(rays(26, 30, 16, 25, [90, 135, 180]), 'y')),
    S('L’ombre : un trait gris à droite et en bas, du côté opposé.', SH(L(141, 74, 141, 149, 56, 149))),
    S('Pareil pour un mot : écris-le…', T(100, 186, 26, 'FORT', 70)),
    S('… et pour un rond : l’ombre du même côté, partout sur la page.', C(172, 104, 16), SH('M186 96 Q194 112 180 122'))]);

  tool('waouh', 'L’effet waouh', 'effet waouh wow brillance mouvement petits traits éclat rayons explosion bd', 'C’est le nom que lui donne le livre « Travailler avec le sketchnoting » : des petits traits, comme dans les bandes dessinées, pour faire briller ou bouger. Un seul waouh par page, sinon ça brille de partout et on ne voit plus rien !', [
    S('Écris un mot important.', T(100, 84, 42, 'JOIE', 104)),
    S('Des petits traits tout autour : il brille !', K([L(34, 46, 24, 34), L(62, 36, 56, 22), L(100, 32, 100, 16), L(138, 36, 144, 22), L(166, 46, 176, 34), L(30, 92, 16, 96), L(170, 92, 184, 96)], 'o')),
    S('Un bonhomme étoile, les bras levés.', C(70, 136, 9), L(66, 147, 46, 132, 62, 156, 54, 190, 70, 170), L(70, 170, 86, 190, 78, 156, 94, 132, 74, 147)),
    S('Trois traits au-dessus de sa tête : il est tout content.', K([L(58, 122, 52, 112), L(70, 119, 70, 108), L(82, 122, 88, 112)], 'o')),
    S('Une balle, et des traits derrière : elle file !', C(160, 160, 12), K([L(142, 150, 122, 146), L(140, 160, 116, 160), L(142, 170, 122, 174)], 'gris'))]);

  tool('couleur-accent', 'Une seule couleur vive', 'couleur couleurs accent bleu orange sobre important feutre', 'Du noir pour tout, et une couleur pour ce qui compte. Si tu en veux deux, prends-en deux qui s’opposent : bleu et orange, ou vert et rouge. Trop de couleurs, et on ne voit plus rien.', [
    S('Un titre et trois idées, tout en noir.', R(20, 16, 160, 26, 4), L(40, 76, 130, 76), L(40, 116, 130, 116), L(40, 156, 130, 156)),
    S('Trois puces devant.', D(26, 76, 4), D(26, 116, 4), D(26, 156, 4)),
    S('Une seule idée est la plus importante : encadre-la en orange.', K(R(14, 100, 128, 32, 6), 'o')),
    S('Une étoile orange à côté.', K(star(166, 116, 15), 'o')),
    S('Si tu veux une deuxième couleur : un peu de bleu dans le titre.', K(L(34, 34, 166, 34), 'b'))]);

  tool('fluo', 'Le surligneur', 'surligneur fluo stabilo surligner mots-clés annotation marge texte', 'Le fluo sert surtout sur un texte déjà écrit : on surligne un mot par idée, jamais toute la ligne, puis on ajoute un petit dessin dans la marge. C’est le premier pas avant un vrai sketchnote.', [
    S('Un texte : des lignes.', L(54, 30, 180, 30), L(54, 58, 180, 58), L(54, 86, 180, 86), L(54, 114, 150, 114)),
    S('Un coup de fluo sur le mot important de la première idée.', HL(L(96, 30, 140, 30))),
    S('Un autre, plus bas. Un mot par idée, pas plus.', HL(L(60, 86, 104, 86))),
    S('Dans la marge, un petit dessin pour chaque mot surligné.', K(heart(26, 30, 9), 'r'), K(star(26, 86, 10), 'o')),
    S('Sous un titre, le fluo fait un beau trait épais.', T(100, 164, 28, 'TITRE', 84), HL(L(52, 176, 148, 176)))]);

  /* Coiffures et barbes : même rond, autre personne */
  (function () {
    var xs = [40, 100, 160], ys = [52, 142], heads = [], faces = [];
    ys.forEach(function (y) { xs.forEach(function (x) { heads.push(C(x, y, 24)); faces.push(D(x - 8, y - 2, 2.5), D(x + 8, y - 2, 2.5), Q(x - 8, y + 9, x, y + 15, x + 8, y + 9)); }); });
    add({ id: 'coiffures', n: 'Qui est qui ?', cat: 'perso', k: 'coiffure cheveux barbe lunettes âge vieux enfant femme homme distinguer têtes',
      tip: 'Pour distinguer deux personnages, garde le même rond et change un seul détail : les cheveux, la barbe, les lunettes.', steps: [
        S('Six ronds.', heads, N('Ligne du haut, trois visages pareils : deux yeux et un sourire.'), faces.slice(0, 9), N('Ligne du bas : pareil.'), faces.slice(9)),
        S('Le premier : des cheveux en piques.', L(22, 40, 26, 22, 34, 32, 40, 16, 46, 32, 54, 22, 58, 40)),
        S('Le deuxième : des cheveux longs, qui tombent des deux côtés.', Q(80, 40, 100, 12, 120, 40), Q(78, 44, 70, 70, 80, 88), Q(122, 44, 130, 70, 120, 88)),
        S('Le troisième : des boucles, comme un petit nuage.', K(cloud(160, 30, 52, 26), 'o')),
        S('Un vieil homme : chauve, avec une grande barbe.', K(Q(17, 150, 40, 206, 63, 150), 'gris')),
        S('Une grand-mère : un chignon et des lunettes.', K(C(100, 110, 10), 'gris'), C(92, 140, 7), C(108, 140, 7), L(99, 140, 101, 140)),
        S('Un enfant : une petite mèche, et des taches de rousseur.', Q(152, 120, 160, 106, 170, 116), D(143, 146, 1.5), D(147, 150, 1.5), D(173, 150, 1.5), D(177, 146, 1.5))] });
  })();

  page('page-prete', 'Une page prête', 'préparer avant titre date orateur discours', 'Avant que le discours commence, prépare ta page : le titre, la date, le nom de l’orateur. Tu es prêt, et ça calme.', [
    S('Sous le titre, la date et le nom de l’orateur : deux petits traits.', L(54, 56, 92, 56), L(104, 56, 146, 56)),
    S('Un petit portrait de l’orateur, dans un coin.', C(134, 82, 9), 'M120 104 Q120 92 134 92 Q148 92 148 104'),
    S('Un cadre vide : la place gardée pour les versets.', K(R(50, 142, 100, 30, 3), 'b')),
    S('Le reste est libre : c’est là que tu dessineras.', K(['M54 84 H74', 'M54 100 H88', 'M54 116 H70'], 'gris'))]);
  page('page-semaine', 'Ma semaine', 'semaine sept jours journal calendrier semainier', 'Sept cases, une par jour. Chaque soir, un petit dessin : ce que j’ai lu, appris ou vécu.', [
    S('Sept cases : une par jour.', R(48, 54, 30, 36, 3), R(85, 54, 30, 36, 3), R(122, 54, 30, 36, 3), R(48, 96, 30, 36, 3), R(85, 96, 30, 36, 3), R(122, 96, 30, 36, 3), R(48, 138, 104, 36, 3)),
    S('La première lettre du jour dans chaque case.', K([T(56, 66, 10, 'L'), T(93, 66, 10, 'M'), T(130, 66, 10, 'M'), T(56, 108, 10, 'J'), T(93, 108, 10, 'V'), T(130, 108, 10, 'S'), T(56, 150, 10, 'D')], 'r')),
    S('Un petit dessin par jour.', K(heart(66, 78, 6), 'r'), K(star(102, 78, 7), 'y'), C(139, 78, 6), K(L(60, 122, 64, 127, 72, 116), 'g'))]);

  /* La page complète : tout ce que les leçons ont appris, réuni. Genèse 6:22 ; 7:12 ; 9:13 relus sur wol.jw.org. */
  add({ id: 'premiere-page', n: 'Ma première page', cat: 'page', k: 'page complète exemple notes prise de notes titre idées flèches cadre verset noé réunir tout ensemble',
    m: 'Un titre, trois idées, des flèches, un cadre : c’est déjà une vraie page de notes.', r: 'Genèse 6:22 ; 7:12 ; 9:13',
    tip: 'Trois idées suffisent. Une page claire avec peu de choses vaut mieux qu’une page pleine où l’on ne retrouve rien.',
    steps: [
      S('Le titre, tout en haut, dans un cadre.', R(62, 8, 76, 26, 4), N('Écris le titre en gros.'), T(100, 27, 17, 'NOÉ')),
      S('Première idée, à gauche : un petit dessin. Ici, l’arche : une longue boîte.', W(K(R(12, 66, 50, 22, 2), 'o'), 3), N('Sa porte, sur le côté.'), W(K(L(22, 88, 22, 76, 30, 76, 30, 88), 'o'), 2.5)),
      S('Son mot, juste dessous.', T(37, 106, 11, 'il obéit')),
      S('Une flèche vers l’idée suivante.', W(arrow(66, 78, 80, 78, 5), 3)),
      S('Deuxième idée : un nuage.', W(K(cloud(100, 70, 34, 18), 'b'), 3), N('Et la pluie.'), W(K([L(90, 84, 88, 92), L(100, 84, 98, 92), L(110, 84, 108, 92)], 'b'), 3)),
      S('Son mot.', T(100, 106, 11, '40 jours')),
      S('Encore une flèche.', W(arrow(122, 78, 136, 78, 5), 3)),
      S('Troisième idée : l’arc-en-ciel. Trois arcs, du plus grand au plus petit.', W(K('M142 90 A22 22 0 0 1 186 90', 'r'), 3.5), W(K('M148 90 A16 16 0 0 1 180 90', 'y'), 3.5), W(K('M154 90 A10 10 0 0 1 174 90', 'b'), 3.5)),
      S('Son mot.', T(164, 106, 11, 'promesse')),
      S('En bas, un cadre pour le passage de la Bible.', R(44, 128, 112, 28, 6), N('Écris-le dedans.'), T(100, 147, 13, 'Genèse 6 à 9')),
      S('Pour finir, une couleur vive sous le titre : il ressort.', K(L(66, 42, 134, 42), 'r'))] });
  add({ id: 'a-toi-page', n: 'À toi : ta page', cat: 'page', ex: 1, k: 'à toi exercice page complète notes prise de notes modèle vide titre idées verset',
    m: 'Le même modèle, vide. Choisis un récit, un discours ou ta lecture du jour, et remplis-le.',
    tip: 'Ne recopie pas tout ce que tu entends. Demande-toi : qu’est-ce que je veux me rappeler dans une semaine ? Garde seulement cela.',
    steps: [
      S('Le cadre du titre. Écris-y le tien.', R(52, 8, 96, 26, 4), N('Ton titre, en gros.'), K(T(100, 27, 14, 'TON TITRE'), 'r')),
      S('Trois cases pour trois idées.', R(10, 56, 44, 56, 4), R(78, 56, 44, 56, 4), R(146, 56, 44, 56, 4)),
      S('Dans chacune : un petit dessin, et un mot dessous.', K([T(32, 92, 24, '1'), T(100, 92, 24, '2'), T(168, 92, 24, '3')], 'gris')),
      S('Une flèche entre la première et la deuxième.', W(arrow(59, 84, 73, 84, 5), 3), N('Une autre entre la deuxième et la troisième.'), W(arrow(127, 84, 141, 84, 5), 3)),
      S('Un cadre pour le verset que tu veux garder.', K(R(44, 128, 112, 28, 6), 'b'), N('Écris-le dedans.'), K(T(100, 147, 12, 'ton verset'), 'b')),
      S('Quand tout est noté : une seule couleur vive, sous le plus important.', K(L(58, 42, 142, 42), 'r'))] });

  /* ================= ANIMAUX ET OBJETS, deuxième série ================= */
  obj('ane', 'Un âne', 'âne ânesse animal monture balaam jésus jérusalem porter', 1, [
    S('Le corps : un ovale couché.', K(E(92, 114, 44, 24), 'gris')),
    S('Le cou et la tête : deux traits, et un ovale.', K([L(124, 98, 140, 72), L(134, 110, 156, 78), E(160, 64, 18, 11)], 'gris')),
    S('Deux très longues oreilles : c’est elles qui font l’âne.', K(['M150 56 Q142 24 154 20 Q162 36 158 54', 'M162 54 Q164 24 176 26 Q178 42 168 56'], 'gris')),
    S('Quatre pattes, et une queue avec une touffe.', L(62, 132, 62, 166), L(78, 136, 78, 166), L(108, 136, 108, 166), L(122, 132, 122, 166), Q(48, 110, 34, 118, 36, 134), D(36, 139, 4)),
    S('Un œil, un naseau, et le sol.', D(160, 61, 2.5), D(172, 67, 1.5), L(14, 168, 186, 168))]);
  obj('chameau', 'Un chameau', 'chameau dromadaire désert caravane rébecca voyage animal bosse', 1, [
    S('Le corps : un ovale couché.', K(E(84, 118, 46, 20), 'o')),
    S('Sur le dos, une grosse bosse bien ronde. C’est elle qui fait le chameau.', K('M56 102 Q60 60 84 60 Q108 60 112 102', 'o')),
    S('Le cou : il descend un peu, puis il remonte, comme un crochet.', K(['M124 108 Q146 110 148 86 Q149 70 156 64', 'M130 122 Q164 124 164 90 Q164 80 170 76'], 'o')),
    S('La tête, couchée vers l’avant, avec un museau qui tombe.', K('M156 64 Q160 52 174 54 Q190 56 192 68 Q192 78 182 78 Q174 78 170 76', 'o')),
    S('Un œil, et une toute petite oreille ronde.', D(174, 62, 2.5), K('M158 58 q-4 -8 4 -8', 'o')),
    S('Quatre longues pattes, avec un genou au milieu.', L(52, 132, 50, 152, 54, 172), L(68, 136, 66, 154, 70, 172), L(102, 136, 100, 154, 104, 172), L(118, 132, 116, 152, 120, 172)),
    S('Une petite queue, et le sable du désert.', Q(38, 116, 28, 122, 30, 136), K('M8 176 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0', 'y'))]);
  obj('grenouille', 'Une grenouille', 'grenouille plaie égypte dix plaies pharaon animal', 1, [
    S('Le corps : un gros ovale.', K(E(100, 124, 46, 30), 'g')),
    S('Deux gros yeux posés sur le dessus.', K([C(78, 92, 13), C(122, 92, 13)], 'g'), D(78, 92, 4), D(122, 92, 4)),
    S('Un grand sourire.', Q(72, 124, 100, 146, 128, 124)),
    S('Deux pattes arrière pliées, de chaque côté.', K(['M58 138 Q28 132 32 162 H60', 'M142 138 Q172 132 168 162 H140'], 'g')),
    S('Deux petites pattes devant.', K([L(84, 152, 80, 166), L(116, 152, 120, 166)], 'g'))]);
  obj('coq', 'Un coq', 'coq chanter pierre renier matin animal', 1, [
    S('Le corps : un ovale.', K(E(98, 118, 34, 30), 'o')),
    S('La tête : un rond, posé en haut à droite.', K(C(134, 76, 15), 'o'), D(138, 73, 2.5)),
    S('La crête et la barbe, en rouge. Le bec, en jaune.', K(['M122 64 q4 -14 9 -3 q4 -14 9 -2 q6 -10 7 4', 'M138 90 q3 13 7 0'], 'r'), K(Z(148, 72, 163, 77, 148, 83), 'y')),
    S('Une grande queue en plumes.', K([Q(68, 108, 36, 98, 40, 62), Q(66, 118, 26, 116, 26, 82), Q(68, 128, 30, 136, 18, 108)], 'b')),
    S('Deux pattes.', K([L(90, 146, 90, 168), L(106, 146, 106, 168), L(80, 170, 98, 170), L(98, 170, 116, 170)], 'y'))]);
  obj('papillon', 'Un papillon', 'papillon chenille changer transformation devenir nouveau', 1, [
    S('Le corps : un petit ovale debout.', E(100, 106, 6, 30)),
    S('Deux grandes ailes en haut.', K(['M100 96 Q60 38 38 76 Q32 106 100 108', 'M100 96 Q140 38 162 76 Q168 106 100 108'], 'v')),
    S('Deux ailes plus petites en bas.', K(['M100 112 Q64 116 60 146 Q80 162 100 124', 'M100 112 Q136 116 140 146 Q120 162 100 124'], 'o')),
    S('Deux antennes.', Q(100, 76, 90, 58, 82, 52), Q(100, 76, 110, 58, 118, 52)),
    S('Un rond sur chaque aile.', K([C(66, 82, 7), C(134, 82, 7)], 'y'))]);
  obj('cle', 'Une clé', 'clé ouvrir comprendre accès porte solution', 0, [
    S('Un anneau : deux ronds, un grand et un petit.', K([C(58, 100, 26), C(58, 100, 10)], 'y')),
    S('Une longue tige.', K(L(84, 100, 172, 100), 'y')),
    S('Deux dents au bout.', K([L(150, 100, 150, 124), L(166, 100, 166, 118)], 'y'))]);
  obj('couronne', 'Une couronne', 'couronne roi reine royaume régner récompense', 1, [
    S('Un zigzag à trois pointes, fermé en bas.', K(Z(40, 142, 40, 72, 70, 106, 100, 58, 130, 106, 160, 72, 160, 142), 'y')),
    S('Une bande en bas.', K(L(40, 124, 160, 124), 'y')),
    S('Une boule sur chaque pointe.', K([C(40, 64, 7), C(100, 50, 7), C(160, 64, 7)], 'y')),
    S('Des pierres de couleur.', K({ d: C(100, 133, 5), f: 1 }, 'r'), K([{ d: C(66, 133, 4), f: 1 }, { d: C(134, 133, 4), f: 1 }], 'b'))]);
  obj('phare', 'Un phare', 'phare lumière guide danger nuit éclairer direction', 0, [
    S('Une tour, plus large en bas.', Z(78, 168, 88, 72, 112, 72, 122, 168)),
    S('En haut, la lanterne et un petit toit.', R(84, 50, 32, 22, 2), Z(80, 50, 100, 32, 120, 50)),
    S('Deux bandes rouges.', K([L(85, 104, 115, 104), L(82, 138, 118, 138)], 'r')),
    S('La lumière qui part des deux côtés.', K([L(122, 56, 180, 40), L(122, 64, 180, 76), L(78, 56, 20, 40), L(78, 64, 20, 76)], 'y')),
    S('La mer.', K('M10 176 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0', 'b'))]);
  obj('tresor', 'Un trésor', 'trésor coffre richesse cœur valeur précieux perle', 1, [
    S('Un coffre : un rectangle.', K(R(46, 102, 108, 58, 4), 'o')),
    S('Le couvercle : un demi-rond.', K('M46 102 Q46 60 100 60 Q154 60 154 102', 'o')),
    S('Une serrure, et deux bandes.', K(R(91, 94, 18, 20, 3), 'y'), L(66, 102, 66, 160), L(134, 102, 134, 160)),
    S('Des éclats : il brille.', K(rays(100, 54, 8, 26, [-50, 0, 50]), 'y'))]);
  obj('chaines', 'Des chaînes brisées', 'chaînes libre liberté libérer esclave délivrer vérité', 0, [
    S('Deux maillons à gauche : des ovales accrochés.', K([E(34, 100, 22, 13), E(68, 100, 22, 13)], 'gris')),
    S('Deux maillons à droite.', K([E(132, 100, 22, 13), E(166, 100, 22, 13)], 'gris')),
    S('Au milieu, c’est cassé : des éclats.', K([L(100, 82, 100, 66), L(108, 86, 118, 74), L(92, 86, 82, 74), L(100, 118, 100, 134), L(108, 114, 118, 126), L(92, 114, 82, 126)], 'r'))]);
  obj('cible', 'Une cible', 'cible but objectif viser réussir concentré', 0, [
    S('Trois ronds, l’un dans l’autre.', K(C(92, 106, 60), 'r'), C(92, 106, 40), K(C(92, 106, 20), 'r')),
    S('Un point au milieu.', K({ d: C(92, 106, 6), f: 1 }, 'r')),
    S('Une flèche plantée en plein centre.', L(172, 30, 96, 102), L(96, 102, 110, 100), L(96, 102, 100, 88)),
    S('Les plumes de la flèche.', L(172, 30, 158, 28), L(172, 30, 174, 44), L(164, 38, 150, 36), L(164, 38, 166, 52))]);
  obj('loupe', 'Une loupe', 'loupe chercher examiner étudier vérifier regarder de près curieux', 0, [
    S('Un grand rond : le verre.', K(C(84, 84, 46), 'b')),
    S('Un deuxième rond tout autour : le bord.', C(84, 84, 54)),
    S('Le manche : deux traits qui partent en bas à droite.', L(120, 126, 160, 166), L(130, 116, 170, 156), L(160, 166, 170, 156)),
    S('Un petit reflet dans le verre. La loupe dit : je cherche, je vérifie.', Q(56, 80, 58, 58, 80, 54))]);
  obj('echelle', 'Une échelle', 'échelle monter progresser grandir étape pas à pas avancer', 0, [
    S('Deux longs traits un peu penchés.', L(64, 172, 92, 30), L(118, 172, 146, 30)),
    S('Un barreau en bas, un au milieu.', K([L(68, 150, 122, 150), L(76, 112, 130, 112)], 'o')),
    S('Deux barreaux en haut.', K([L(83, 74, 137, 74), L(88, 48, 142, 48)], 'o')),
    S('Une flèche qui monte : un barreau à la fois, tu progresses.', K(arrow(166, 150, 178, 60, 12), 'g'))]);
  obj('pont', 'Un pont', 'pont relier lien rivière passer traverser paix réconcilier deux côtés', 1, [
    S('Deux rives : un bloc à gauche, un bloc à droite.', L(10, 110, 46, 110, 46, 172), L(190, 110, 154, 110, 154, 172)),
    S('Le pont : une grande courbe, d’une rive à l’autre.', K(Q(46, 110, 100, 66, 154, 110), 'o')),
    S('Une deuxième courbe juste dessous.', K(Q(46, 126, 100, 84, 154, 126), 'o')),
    S('Trois petits traits pour relier les deux courbes.', K([L(73, 94, 73, 110), L(100, 88, 100, 105), L(127, 94, 127, 110)], 'o')),
    S('L’eau qui passe dessous : des vagues.', K('M50 156 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0', 'b'))]);
  obj('boussole', 'Une boussole', 'boussole direction nord guide guider conscience chemin s’orienter', 0, [
    S('Un grand rond.', C(100, 104, 60)),
    S('Un petit anneau en haut, pour l’accrocher.', C(100, 35, 9)),
    S('Quatre petits traits : en haut, en bas, à gauche, à droite.', L(100, 50, 100, 60), L(100, 148, 100, 158), L(46, 104, 56, 104), L(144, 104, 154, 104)),
    S('L’aiguille : un long losange penché.', Z(132, 74, 108, 112, 68, 134, 92, 96)),
    S('Colorie en rouge la moitié qui montre le nord, et écris N.', K({ d: Z(132, 74, 108, 112, 92, 96), f: 1 }, 'r'), T(100, 78, 16, 'N'))]);
  obj('puzzle', 'Une pièce de puzzle', 'puzzle pièce assembler ensemble place comprendre morceau compléter', 0, [
    S('Le haut : un trait, une bosse bien ronde, un trait.', K('M50 70 H88 A16 16 0 1 1 112 70 H150', 'y')),
    S('Le côté droit : pareil, avec une bosse.', K('M150 70 V108 A16 16 0 1 1 150 132 V170', 'y')),
    S('Le bas : un trait tout droit.', K(L(150, 170, 50, 170), 'y')),
    S('Le côté gauche : cette fois, la bosse rentre dans la pièce. C’est un creux.', K('M50 170 V132 A16 16 0 1 0 50 108 V70', 'y')),
    S('À côté, une autre pièce arrive : sa bosse ira dans le creux.', K('M14 84 V110 A12 12 0 1 1 14 130 V156', 'b'))]);
  obj('balance', 'Une balance', 'balance justice juste peser égal équitable', 0, [
    S('Un poteau et un pied.', L(100, 44, 100, 166), L(70, 166, 130, 166)),
    S('Une barre bien droite en haut.', L(36, 54, 164, 54), C(100, 42, 6)),
    S('Un plateau qui pend à gauche.', L(44, 54, 24, 108), L(44, 54, 64, 108), 'M20 108 Q44 132 68 108 Z'),
    S('Un plateau qui pend à droite, à la même hauteur : c’est juste.', L(156, 54, 136, 108), L(156, 54, 176, 108), 'M132 108 Q156 132 180 108 Z')]);
  obj('pas', 'Des traces de pas', 'pas traces empreintes suivre jésus marcher exemple chemin', 1, [
    S('Un premier pied : un ovale.', E(56, 152, 10, 16)),
    S('Un deuxième, un peu plus haut, de l’autre côté.', E(90, 118, 10, 16)),
    S('Encore deux : ils montent.', E(118, 82, 10, 16), E(152, 48, 10, 16)),
    S('Trois petits points au bout de chaque pied : les orteils.', D(50, 130, 2.5), D(56, 128, 2.5), D(62, 130, 2.5), D(84, 96, 2.5), D(90, 94, 2.5), D(96, 96, 2.5), D(112, 60, 2.5), D(118, 58, 2.5), D(124, 60, 2.5), D(146, 26, 2.5), D(152, 24, 2.5), D(158, 26, 2.5))]);

  /* ================= RÉCITS ET PARABOLES, troisième série ================= */
  recit('creation-jours', 'Les jours de création', 'création six jours lumière ciel mer plantes soleil lune poissons oiseaux animaux humains', 1, 'Genèse 1:1-31',
    'Jéhovah a préparé la terre en six « jours », qui étaient de très longues périodes. Le sixième jour, il a créé l’homme et la femme.', [
      S('Six cases : deux traits debout, un trait couché.', L(70, 20, 70, 180), L(130, 20, 130, 180), L(10, 100, 190, 100)),
      S('1 : la lumière. 2 : le ciel, au-dessus des eaux.', K([C(40, 62, 15), { d: 'M40 47 A15 15 0 0 1 40 77 Z', f: 1 }], 'y'), K([cloud(100, 50, 36, 20), 'M78 80 q6 -7 12 0 t12 0 t12 0'], 'b')),
      S('3 : la terre ferme et les plantes.', K([Q(136, 86, 160, 64, 184, 86), L(160, 74, 160, 56), C(160, 47, 9)], 'g')),
      S('4 : le soleil, la lune et les étoiles.', K([C(28, 130, 9), 'M54 122 A10 10 0 1 0 60 140 A8 8 0 1 1 54 122', star(40, 164, 7)], 'y')),
      S('5 : les poissons et les oiseaux.', K(['M80 156 Q94 144 108 156 Q94 168 80 156 Z', Z(108, 156, 118, 148, 118, 164)], 'b'), Q(84, 124, 92, 116, 100, 124), Q(100, 124, 108, 116, 116, 124)),
      S('6 : les animaux, puis l’homme et la femme. D’abord l’homme.', C(150, 124, 7), L(150, 131, 150, 152), L(140, 140, 160, 140), L(150, 152, 143, 166), L(150, 152, 157, 166), N('La femme, à côté de lui.'), C(174, 128, 6), L(174, 134, 174, 152), L(166, 142, 182, 142), L(174, 152, 168, 166), L(174, 152, 180, 166)),
      S('Les numéros, dans le coin de chaque case.', K([T(18, 36, 14, '1'), T(78, 36, 14, '2'), T(138, 36, 14, '3'), T(18, 116, 14, '4'), T(78, 116, 14, '5'), T(138, 116, 14, '6')], 'r'))]);

  recit('manne', 'La manne', 'manne désert nourriture pain du ciel israélites matin jarre', 0, 'Exode 16:14-18, 31',
    'Dans le désert, chaque matin, Jéhovah donnait la manne à son peuple : une nourriture à ramasser par terre.', [
      S('Le sol du désert.', L(8, 152, 192, 152)),
      S('Par terre, plein de petits flocons.', K([C(16, 146, 4), C(30, 142, 4), C(44, 146, 4), C(58, 142, 4), C(72, 146, 4), C(86, 142, 4), C(100, 146, 4), C(110, 138, 4)], 'y')),
      S('Une jarre pour la ramasser.', K('M128 84 H170 Q186 114 170 150 H128 Q112 114 128 84 Z', 'o')),
      S('Elle est pleine.', K([C(140, 92, 4), C(150, 90, 4), C(160, 92, 4)], 'y')),
      S('Une tente : un triangle, et un petit piquet qui dépasse.', Z(14, 120, 46, 74, 78, 120), L(46, 74, 46, 64)),
      S('Son entrée : une ouverture en pointe, avec les deux pans écartés.', L(46, 92, 36, 120), L(46, 92, 56, 120), K({ d: Z(40, 120, 46, 102, 52, 120), f: 1 }, 'gris')),
      S('Le soleil qui se lève : on la ramasse chaque matin.', K(C(104, 40, 12), 'y'), N('Ses rayons, tout autour.'), K(rays(104, 40, 17, 26, [-90, -45, 0, 45, 90]), 'y'))]);

  recit('maison-roc', 'La maison sur le roc', 'maison roc rocher sable parabole écouter mettre en pratique tempête', 1, 'Matthieu 7:24-27',
    'Écouter Jésus et faire ce qu’il dit, c’est bâtir sa maison sur le roc : elle tient quand la tempête arrive.', [
      S('Un gros rocher.', K('M12 172 Q16 120 60 116 Q100 116 104 172 Z', 'gris')),
      S('Une maison dessus : elle tient bon.', R(36, 82, 44, 36, 2), L(30, 84, 58, 60, 86, 84), R(52, 98, 12, 20, 1)),
      S('À côté, du sable : un trait et des petits points.', L(114, 172, 192, 172), K([D(124, 166, 2), D(138, 162, 2), D(152, 166, 2), D(166, 162, 2), D(180, 166, 2)], 'y')),
      S('Une maison toute de travers : elle s’écroule.', Z(130, 160, 126, 124, 164, 116, 170, 152), L(120, 126, 142, 100, 170, 114)),
      S('La pluie et le vent.', K([L(100, 20, 94, 34), L(120, 14, 114, 28), L(140, 22, 134, 36), L(160, 14, 154, 28), L(180, 24, 174, 38)], 'b'), K('M110 62 q14 -10 28 0 t28 0', 'gris'))]);

  recit('graine', 'La graine qui pousse', 'graine semer semeur pousser grandir croissance parabole plante', 1, 'Marc 4:26-29 ; 1 Corinthiens 3:6, 7',
    'On sème et on arrose, mais c’est Dieu qui fait pousser. C’est pareil quand on parle du Royaume.', [
      S('Le sol, et une graine dessous.', L(10, 150, 190, 150), K(E(30, 164, 7, 5), 'o')),
      S('Une petite pousse.', K([L(76, 150, 76, 130), 'M76 134 Q64 124 62 134 Q70 140 76 134 Z'], 'g')),
      S('Une tige avec deux feuilles.', K([L(122, 150, 122, 102), 'M122 124 Q104 110 100 124 Q112 132 122 124 Z', 'M122 112 Q140 98 144 112 Q132 120 122 112 Z'], 'g')),
      S('Une grande plante : une tige et deux feuilles.', K([L(168, 150, 168, 66), 'M168 120 Q150 106 146 120 Q158 128 168 120 Z', 'M168 100 Q186 86 190 100 Q178 108 168 100 Z'], 'g'), N('Tout en haut, son épi.'), K([E(168, 54, 6, 13), L(168, 40, 168, 30), L(162, 44, 156, 34), L(174, 44, 180, 34)], 'y')),
      S('Le soleil : un rond.', K(C(34, 36, 12), 'y'), N('Ses rayons, tout autour.'), K(rays(34, 36, 17, 26, [0, 60, 120, 180, 240, 300]), 'y'), N('La pluie : trois petits traits penchés. C’est Dieu qui fait pousser.'), K([L(86, 30, 82, 42), L(104, 24, 100, 36), L(122, 30, 118, 42)], 'b'))]);

  recit('brebis-perdue', 'La brebis perdue', 'brebis mouton perdue berger chercher cent parabole retrouver', 1, 'Luc 15:4-7',
    'Un berger qui a cent brebis laisse les 99 autres pour chercher celle qui s’est perdue. Jéhovah tient à chacun.', [
      S('Une brebis : un nuage pour la laine.', cloud(70, 122, 76, 48)),
      S('Sa tête, ses oreilles, ses yeux.', E(112, 114, 12, 15), L(102, 106, 94, 102), L(122, 106, 130, 102), D(108, 112, 2), D(116, 112, 2), N('Ses quatre pattes.'), L(50, 142, 50, 164), L(64, 144, 64, 164), L(80, 144, 80, 164), L(94, 142, 94, 164)),
      S('Le bâton du berger : il est venu la chercher.', K([L(156, 168, 156, 62), 'M156 62 Q156 36 172 40 Q184 46 174 60'], 'o')),
      S('Un cœur : il est tout content de l’avoir retrouvée.', K(heart(100, 60, 13), 'r')),
      S('Écris : 99 + 1.', K(T(64, 34, 22, '99 + 1', 84), 'r'), L(10, 166, 190, 166))]);

  (function () {
    var a = fig({ x: 54, y: 116, lean: 24, aR: [50, 78], aL: [30, 60], lL: [-12, 0], lR: [16, 0] });
    var b = fig({ x: 152, y: 152, s: 0.8, lean: -90, lL: [90, 90], lR: [90, 84], aL: [90, 100], aR: [90, 80] }), h = b.pts.h;
    recit('samaritain', 'Le bon Samaritain', 'samaritain prochain aider blessé route jéricho parabole bonté', 0, 'Luc 10:30-37',
      'Un homme blessé était couché au bord de la route. Un Samaritain s’est arrêté et l’a soigné. Notre prochain, c’est celui qui a besoin de nous.', [
        S('Un homme couché par terre : il est blessé.', b.body, b.head, b.legs, b.arms),
        S('Un bandage sur sa tête.', K(L(h[0] - 9, h[1] - 9, h[0] + 9, h[1] - 3), 'r')),
        S('Le Samaritain se penche vers lui.', a.body, a.head, a.legs),
        S('Ses deux bras tendus : il le soigne.', a.arms, face(a)),
        S('Un cœur, et la route.', K(heart(112, 60, 12), 'r'), L(8, 164, 192, 164))]);
  })();

  (function () {
    var a = fig({ x: 72, y: 150, robe: 1, s: 0.9, aR: [75, 60], aL: [-20, -8] }), b = fig({ x: 118, y: 124, s: 0.85, dir: -1, aL: [-75, -60], aR: [20, 8], lL: [-8, 0], lR: [8, 0] });
    recit('fils-prodigue', 'Le fils qui revient', 'fils prodigue perdu père pardon revenir parabole accueillir', 0, 'Luc 15:11-24',
      'Un fils était parti et avait tout gaspillé. Quand il est revenu, son père a couru vers lui. Jéhovah accueille ainsi ceux qui reviennent.', [
        S('Le père, les bras tendus.', a.body, a.head, a.arms),
        S('Deux yeux et une barbe courte.', beard(a, 1)),
        S('Le fils, en face, qui tend les bras lui aussi.', b.body, b.head, b.legs, b.arms),
        S('Un gros cœur au-dessus d’eux.', K(heart(96, 26, 13), 'r')),
        S('Au loin, la maison, et le chemin du retour.', R(158, 96, 30, 26, 2), L(152, 98, 173, 80, 194, 98), K(Q(190, 164, 150, 150, 150, 124), 'gris'), L(8, 164, 192, 164))]);
  })();

  recit('puits', 'La femme au puits', 'samaritaine puits eau vive jacob cruche jésus parler', 0, 'Jean 4:7-14',
    'Près d’un puits, Jésus a parlé à une Samaritaine d’une eau qui donne la vie pour toujours.', [
      S('Le puits : un muret.', K([R(56, 112, 88, 50, 3), N('Des traits pour dessiner les pierres.'), L(56, 136, 144, 136), L(86, 112, 86, 136), L(116, 112, 116, 136), L(72, 136, 72, 162), L(102, 136, 102, 162), L(130, 136, 130, 162)], 'gris')),
      S('Deux poteaux et un petit toit.', K([L(62, 112, 62, 62), L(138, 112, 138, 62), L(52, 64, 100, 42, 148, 64)], 'o')),
      S('Une corde et un seau.', L(100, 52, 100, 84), 'M90 84 H110 L106 104 H94 Z'),
      S('À côté, une cruche.', K('M162 128 H182 Q192 146 182 162 H162 Q152 146 162 128 Z', 'o'), Q(182, 134, 194, 138, 186, 150)),
      S('Des gouttes d’eau.', K(['M100 20 q-6 10 0 12 q6 -2 0 -12 Z', 'M120 28 q-5 9 0 11 q5 -2 0 -11 Z', 'M80 28 q-5 9 0 11 q5 -2 0 -11 Z'], 'b'))]);

  (function () {
    var f = fig({ x: 104, y: 84, s: 0.44, aL: [-120, -150], aR: [120, 150], lL: [-20, 0], lR: [20, 0] });
    recit('zachee', 'Zachée', 'zachée arbre sycomore descends petit jéricho collecteur jésus descendre', 1, 'Luc 19:1-6',
      'Zachée était petit. Pour voir Jésus, il a grimpé dans un arbre. Jésus lui a dit : « Zachée, dépêche-toi de descendre, car aujourd’hui je dois m’arrêter chez toi. »', [
        S('Un tronc.', K([L(92, 172, 94, 112), L(112, 172, 110, 112)], 'o')),
        S('Un très gros feuillage.', K(cloud(102, 70, 124, 92), 'g')),
        S('Dans l’arbre, un tout petit bonhomme.', f.body, f.head, f.legs),
        S('Les bras en l’air : il fait signe.', f.arms),
        S('En bas, une bulle : « Dépêche-toi de descendre ! »', 'M10 132 H76 Q84 132 84 140 V158 Q84 166 76 166 H40 L26 180 L30 166 H10 Q2 166 2 158 V140 Q2 132 10 132 Z', K([T(43, 147, 13, 'Dépêche-toi', 57), T(43, 161, 13, 'de descendre !', 68)], 'r')),
        S('Le sol.', L(90, 174, 192, 174))]);
  })();

  recit('tempete', 'Jésus calme la tempête', 'tempête mer vent bateau silence calme jésus peur disciples', 1, 'Marc 4:37-41',
    'Une grosse tempête secouait le bateau. Jésus a dit au vent et à la mer : « Silence ! » Et tout est devenu calme.', [
      S('De très grosses vagues.', K('M4 124 q16 -32 32 0 t32 0 t32 0 t32 0 t32 0 t32 0', 'b')),
      S('Un bateau secoué, avec sa voile.', K('M58 104 H138 Q132 130 116 130 H80 Q64 130 58 104 Z', 'o'), L(98, 104, 98, 62), Z(98, 64, 126, 98, 98, 98)),
      S('Un nuage noir et un éclair.', K(cloud(44, 30, 70, 34), 'gris'), K(L(50, 48, 42, 64, 52, 64, 44, 80), 'y')),
      S('Une bulle : « Silence ! »', 'M118 10 H188 Q196 10 196 18 V38 Q196 46 188 46 H142 L126 60 L130 46 H118 Q110 46 110 38 V18 Q110 10 118 10 Z', K(T(153, 35, 15, 'Silence !', 64), 'r')),
      S('En dessous, un trait tout plat : la mer est calme.', K(L(14, 172, 186, 172), 'b'))]);

  recit('veuve', 'Les deux petites pièces', 'veuve pauvre pièces offrande donner tout temple générosité', 0, 'Marc 12:41-44',
    'Une veuve pauvre a mis deux toutes petites pièces dans un des troncs du Trésor, au Temple. Jésus a dit qu’elle avait donné plus que tous les autres.', [
      S('Un tronc du Trésor, au Temple : une grosse boîte.', K(R(52, 98, 96, 70, 4), 'o')),
      S('Une fente en haut, pour glisser les pièces.', { d: L(80, 112, 120, 112), sw: 7 }),
      S('Deux toutes petites pièces qui tombent dedans.', K([C(88, 50, 9), C(112, 62, 9)], 'y')),
      S('Une flèche vers le bas.', K(arrow(100, 76, 100, 100, 7), 'gris')),
      S('Un grand cœur : elle a donné tout ce qu’elle avait.', K(heart(160, 44, 18), 'r')),
      S('Écris : 2.', K(T(34, 62, 30, '2'), 'r'))]);

  recit('prison', 'Paul et Silas en prison', 'paul silas prison chanter tremblement de terre gardien philippes chaînes', 0, 'Actes 16:25-34',
    'En pleine nuit, Paul et Silas chantaient dans leur prison. La terre a tremblé, les portes se sont ouvertes. Le gardien est devenu disciple.', [
      S('Une fenêtre de prison : un rectangle et des barreaux.', R(26, 44, 92, 100, 3), L(49, 44, 49, 144), L(72, 44, 72, 144), L(95, 44, 95, 144)),
      S('Des notes de musique qui sortent : ils chantent.', K([L(140, 80, 140, 52), { d: C(134, 81, 6), f: 1 }, Q(140, 52, 152, 54, 152, 66), L(170, 56, 170, 30), { d: C(164, 57, 6), f: 1 }, Q(170, 30, 182, 32, 182, 44)], 'v')),
      S('Le sol qui tremble : un grand zigzag.', K(L(8, 172, 28, 162, 48, 176, 68, 160, 88, 176, 108, 162, 128, 176, 148, 160, 168, 174, 190, 164), 'r')),
      S('Une chaîne qui se casse.', K([E(140, 122, 14, 9), E(180, 122, 14, 9)], 'gris'), K([L(160, 112, 160, 102), L(156, 132, 152, 142), L(164, 132, 168, 142)], 'r'))]);

  /* ================= PERSONNAGES ET VIE CHRÉTIENNE, compléments ================= */
  person({ id: 'salomon', n: 'Salomon', k: 'salomon roi sagesse sage temple juger', r: '1 Rois 3:9-12',
    tip: 'Le détail qui fait reconnaître Salomon : la couronne du roi, et la sagesse qu’il a demandée à Jéhovah.' },
    { x: 80, robe: 1, aR: [60, 110], aL: [-20, -8] }, function (f) {
      return [S('Deux yeux et une barbe.', beard(f, 1)),
        S('Une couronne de roi.', K(crownOn(f), 'y')),
        S('Une ampoule : la sagesse, c’est ce qu’il a demandé.', K(C(150, 64, 16), 'y'), R(144, 80, 12, 10, 2), N('Trois petits traits : elle brille.'), K(rays(150, 64, 22, 31, [-60, 0, 60]), 'y'))];
    });
  person({ id: 'timothee', n: 'Timothée', kid: 1, k: 'timothée enfant jeune écrits sacrés apprendre eunice loïs rouleau', r: '2 Timothée 3:14, 15',
    tip: 'Le détail qui fait reconnaître Timothée : c’est un enfant, devant un grand rouleau. Il a connu les écrits sacrés tout petit.' },
    { x: 54, y: 132, s: 0.78, aR: [70, 95], aL: [-20, -8], lL: [-6, 0], lR: [6, 0] }, function (f) {
      return [S('Deux yeux et un grand sourire. Timothée est encore un enfant.', face(f)),
        S('Devant lui, deux bâtons debout : les bords du rouleau.', K([R(92, 56, 9, 74, 4), R(163, 56, 9, 74, 4)], 'o')),
        S('Entre les deux, la feuille : un trait en haut, un trait en bas.', L(101, 66, 163, 66), L(101, 120, 163, 120)),
        S('Des lignes d’écriture.', K([L(110, 80, 154, 80), L(110, 93, 154, 93), L(110, 106, 142, 106)], 'gris')),
        S('Un cœur : il aime ce qu’il apprend.', K(heart(132, 34, 11), 'r'))];
    });

  (function () {
    var a = fig({ x: 66, y: 116, aR: [62, 86], aL: [-20, -8], lL: [-14, -4], lR: [14, 4] }), b = fig({ x: 134, y: 116, dir: -1, aL: [-62, -86], aR: [20, 8], lL: [-14, -4], lR: [14, 4] });
    add({ id: 'amis', n: 'De bons amis', cat: 'idee', kid: 1, k: 'amis ami amitié fréquentations compagnie choisir influence', w: 'AMIS',
      m: 'Nos amis nous influencent. On choisit des amis qui aiment Jéhovah et qui nous aident à bien agir.', r: 'Proverbes 13:20', steps: [
        S('Un premier bonhomme.', a.body, a.head, a.legs),
        S('Un deuxième, juste à côté.', b.body, b.head, b.legs),
        S('Ils se tiennent par la main.', a.arms, b.arms),
        S('Deux sourires.', face(a), face(b)),
        S('Un cœur au-dessus, et le sol.', K(heart(100, 30, 12), 'r'), GROUND)] });
  })();

  (function () {
    var a = fig({ x: 60, y: 118, aR: [70, 130], aL: [-20, -8] });
    add({ id: 'dire-verite', n: 'Dire la vérité', cat: 'idee', kid: 1, k: 'vérité honnête honnêteté mentir mensonge sincère franc', w: 'JE DIS LA VÉRITÉ',
      m: 'Jéhovah est le Dieu de vérité. On dit la vérité, même quand c’est difficile.', r: 'Éphésiens 4:25', steps: [
        S('Un bonhomme qui parle.', a.body, a.head, a.legs, a.arms),
        S('Une bulle : ce qu’il dit.', 'M108 30 H176 Q186 30 186 40 V72 Q186 82 176 82 H132 L110 98 L118 82 H108 Q98 82 98 72 V40 Q98 30 108 30 Z'),
        S('Dans la bulle, une grosse coche verte : c’est vrai.', K(L(122, 56, 136, 70, 164, 40), 'g')),
        S('Un sourire, et le sol.', face(a), GROUND)] });
  })();

  (function () {
    var fr = [], st = [], cols = ['r', 'o', 'y'];
    for (var i = 0; i < 9; i++) { var x = 28 + 18 * i, t = (x - 20) / 160, y = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 26 + t * t * 60; st.push(L(x, y, x, y + 16)); fr.push(K(C(x, y + 25, 8.5), cols[i % 3])); }
    add({ id: 'fruit-esprit', n: 'Le fruit de l’esprit', cat: 'idee', k: 'fruit esprit saint qualités amour joie paix patience bienveillance bonté foi douceur maîtrise de soi', w: 'AMOUR · JOIE · PAIX · PATIENCE · BIENVEILLANCE · BONTÉ · FOI · DOUCEUR · MAÎTRISE DE SOI',
      m: 'L’esprit saint aide à produire neuf belles qualités, comme un arbre produit du fruit.', r: 'Galates 5:22, 23', steps: [
        S('Une branche courbée.', K(Q(14, 62, 100, 22, 186, 62), 'o')),
        S('Deux feuilles.', K(['M40 46 Q46 24 62 30 Q58 46 40 46 Z', 'M160 46 Q154 24 138 30 Q142 46 160 46 Z'], 'g')),
        S('Neuf petites tiges qui pendent.', st),
        S('Un fruit au bout de chacune. Compte : il y en a neuf.', fr),
        S('Écris : 9 qualités.', K(T(100, 150, 26, '9 qualités', 120), 'r'))] });
  })();

  /* ================= RÉCITS, deuxième série ================= */
  (function () {
    var f = fig({ x: 100, y: 142, s: 0.7, aL: [-150, -172], aR: [150, 172], lL: [-6, 0], lR: [6, 0] });
    recit('joseph-vendu', 'Joseph vendu par ses frères', 'joseph vendu frères citerne puits jaloux pièces argent égypte marchands caravane', 1, 'Genèse 37:23-28',
      'Jaloux, les frères de Joseph l’ont jeté dans une citerne vide. Puis ils l’ont vendu pour 20 pièces d’argent à des marchands qui allaient en Égypte.', [
        S('Le sol, avec un grand trou bien profond : la citerne.', L(6, 78, 62, 78), 'M62 78 V160 Q62 176 78 176 H122 Q138 176 138 160 V78', L(138, 78, 194, 78)),
        S('Au fond, Joseph, tout petit : le corps, la tête, les jambes.', f.body, f.head, f.legs),
        S('Les bras levés et un visage triste : il ne peut pas sortir.', f.arms, face(f, 'triste')),
        S('En haut, des pièces d’argent : trois ronds, et deux ronds posés dessus.', K([C(17, 67, 7), C(32, 67, 7), C(47, 67, 7), C(24.5, 54, 7), C(39.5, 54, 7)], 'gris')),
        S('Écris : 20. C’est le prix.', K(T(32, 36, 26, '20'), 'r')),
        S('Une flèche et un mot : on l’emmène en Égypte.', K([T(166, 40, 14, 'ÉGYPTE', 52), arrow(144, 58, 190, 58, 9)], 'b'))],
      'Joseph a été emmené loin de chez lui. Mais la Bible dit : « Jéhovah était avec Joseph » (Genèse 39:2).');
  })();

  (function () {
    var n = fig({ x: 140, y: 162, robe: 1, s: 0.8, lean: 7, aR: [50, 20], aL: [-10, 10] });
    var r = fig({ x: 84, y: 162, robe: 1, s: 0.86, aR: [78, 70], aL: [-20, -8] });
    var h = n.pts.h, q = n.pts.r, hand = n.pts.hr;
    recit('ruth-noemi', 'Ruth et Noémi', 'ruth noémi belle-mère fidèle amour fidèle attachement moab bethléem accompagner', 1, 'Ruth 1:14-19',
      'Noémi était âgée. Elle retournait dans son pays, à Bethléem. Ruth, sa belle-fille, n’a pas voulu la quitter. Elle lui a dit : « Là où tu iras j’irai, et là où tu passeras la nuit je passerai la nuit. Ton peuple sera mon peuple, et ton Dieu, mon Dieu. »', [
        S('Noémi : une longue robe, un peu penchée en avant, et la tête.', n.body, n.head, n.legs),
        S('Elle est âgée : un voile sur la tête, et un bâton pour marcher.', K('M' + (h[0] - q * 1.25) + ' ' + (h[1] + q * 1.5) + ' Q' + (h[0] - q * 1.7) + ' ' + (h[1] - q * 1.5) + ' ' + h[0] + ' ' + (h[1] - q * 1.25) + ' Q' + (h[0] + q * 1.2) + ' ' + (h[1] - q * 1.1) + ' ' + (h[0] + q * 1.05) + ' ' + (h[1] - q * 0.1), 'gris'), n.arms, K(L(hand[0] + 2, hand[1] - 22, hand[0] + 2, 162), 'o')),
        S('Derrière elle, Ruth : une longue robe et la tête.', r.body, r.head, r.legs),
        S('De longs cheveux. Sa main tient le bras de Noémi : elle reste avec elle.', hair(r), r.arms),
        S('Deux visages : Ruth sourit.', face(r), face(n, 'calme')),
        S('Une bulle : ce que Ruth dit.', 'M12 6 H104 Q112 6 112 14 V40 Q112 48 104 48 H88 L84 60 L74 48 H12 Q4 48 4 40 V14 Q4 6 12 6 Z', K([T(58, 24, 17, 'Là où tu iras', 78), T(58, 42, 17, 'j’irai', 30)], 'r')),
        S('Un cœur, et la route.', K(heart(160, 34, 13), 'r'), L(8, 168, 192, 168))]);
  })();

  (function () {
    var e = fig({ x: 46, y: 156, robe: 1, s: 0.85, aR: [112, 128], aL: [-20, -8] });
    recit('elie-corbeaux', 'Élie et les corbeaux', 'élie corbeaux corbeau oiseau pain viande rivière kerith sécheresse nourrir', 1, '1 Rois 17:2-6',
      'Pendant la sécheresse, Jéhovah a caché Élie près d’une rivière. Tous les matins et tous les soirs, des corbeaux lui apportaient du pain et de la viande.', [
        S('Élie : une longue robe et la tête.', e.body, e.head, e.legs),
        S('Deux yeux, une barbe, et un bras tendu vers le ciel.', beard(e), e.arms),
        S('Un corbeau : un ovale couché et un rond pour la tête. Colorie-le en noir, mais garde un petit rond blanc pour l’œil.', { d: E(146, 62, 28, 15), f: 1 }, { d: C(116, 52, 11) + ' M119 50 a5 5 0 1 0 -10 0 a5 5 0 1 0 10 0', f: 1 }),
        S('Une grande aile levée, et une queue en éventail.', { d: 'M136 54 Q138 14 172 12 Q168 36 160 56 Z', f: 1 }, { d: 'M168 56 L194 44 L196 68 L170 70 Z', f: 1 }),
        S('Un gros bec pointu.', { d: 'M108 46 L88 56 L108 60 Z', f: 1 }),
        S('Dans son bec, un pain bien rond, avec deux petits traits dessus.', K(E(74, 64, 15, 10), 'o'), L(68, 60, 71, 67), L(77, 60, 80, 67)),
        S('La rivière, à ses pieds.', K(['M4 172 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0', 'M16 188 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0'], 'b'))]);
  })();

  (function () {
    var j = fig({ x: 71, y: 166, robe: 1, s: 0.85, aR: [80, 84], aL: [-20, -8] });
    var g = fig({ x: 152, y: 142, s: 0.8, dir: -1, aL: [-96, -100], aR: [16, 6] });
    recit('jaire', 'La fille de Jaïre', 'jaïre jaïrus fille petite fille résurrection ressuscitée lit lève-toi talitha douze ans', 1, 'Marc 5:22-24, 35-43',
      'La fille de Jaïre avait 12 ans. Elle était morte. Jésus lui a pris la main et lui a dit : « Petite fille, lève-toi ! » Aussitôt, elle s’est levée.', [
        S('Un lit : un long trait, deux pieds, et la tête du lit.', L(112, 142, 194, 142), L(116, 142, 116, 166), L(194, 100, 194, 166)),
        S('La petite fille s’assoit : le corps, la tête, de longs cheveux.', g.body, g.head, hair(g)),
        S('Une couverture sur ses jambes : une grande bosse.', K('M112 142 Q112 122 130 122 H' + (g.pts.T[0] - 11), 'b')),
        S('Jésus, debout près du lit : une longue robe et la tête.', j.body, j.head, j.legs),
        S('Deux yeux et une barbe courte.', beard(j, 1), N('Jésus tend le bras vers elle.'), j.arms, N('Elle lui donne la main.'), g.arms),
        S('Une bulle : ce que Jésus dit.', 'M84 6 H188 Q196 6 196 14 V40 Q196 48 188 48 H104 L80 62 L88 48 H84 Q76 48 76 40 V14 Q76 6 84 6 Z', K([T(136, 24, 17, 'Petite fille,', 68), T(136, 42, 17, 'lève-toi !', 58)], 'r')),
        S('Un grand sourire et des éclats : elle vit !', face(g), K(rays(g.pts.h[0], g.pts.h[1], 16, 25, [20, 55, 90]), 'y'))]);
  })();

  /* ================= L'HISTOIRE : DAVID ET GOLIATH ================= */
  (function () {
    var d1 = fig({ x: 60, y: 122, s: 0.85, aR: [60, 100], aL: [-20, -8] });
    var g = fig({ x: 128, y: 108, s: 1.25, aR: [50, 120], aL: [-25, -10], dir: -1 });
    var d2 = fig({ x: 36, y: 138, s: 0.55, aL: [-20, -8], aR: [20, 8] });
    var d3 = fig({ x: 40, y: 138, s: 0.55, aR: [110, 80], aL: [-40, -20], lL: [-16, -4], lR: [18, 4] });
    var d4 = fig({ x: 70, y: 122, s: 0.85, aL: [-150, -160], aR: [150, 160], lL: [-10, 0], lR: [10, 0] });
    var hx = d1.pts.hr[0], hy = d1.pts.hr[1];
    function sc(id, n, t, next, steps) { add({ id: id, n: n, cat: 'histoire', hide: 1, kid: 1, k: '', m: t, next: next, steps: steps }); }
    sc('david-1', 'Case 1', 'David est un jeune berger. Il fait confiance à Jéhovah.', 'david-2', [
      S('David : le corps, la tête.', d1.body, d1.head),
      S('Ses jambes et ses bras.', d1.legs, d1.arms),
      S('Son bâton de berger.', K([L(hx, hy - 40, hx, 160), Q(hx, hy - 40, hx + 2, hy - 56, hx + 14, hy - 46)], 'o')),
      S('Un mouton : un nuage, une tête, des pattes.', cloud(146, 128, 54, 34), E(116, 128, 9, 12), L(134, 144, 134, 160), L(158, 144, 158, 160)),
      S('Un sourire, et le sol.', face(d1), GROUND)]);
    sc('david-2', 'Case 2', 'Goliath est un géant. Tout le monde a peur.', 'david-3', [
      S('Goliath, énorme.', g.body, g.head, g.legs, g.arms),
      S('Sa lance.', L(g.pts.hl[0], 14, g.pts.hl[0], 162), K(Z(g.pts.hl[0] - 7, 26, g.pts.hl[0], 6, g.pts.hl[0] + 7, 26), 'gris')),
      S('David, tout petit.', d2.body, d2.head, d2.legs, d2.arms),
      S('Le sol.', GROUND)]);
    sc('david-3', 'Case 3', 'David lance une seule pierre.', 'david-4', [
      S('David tend le bras.', d3.body, d3.head, d3.legs, d3.arms),
      S('La pierre s’envole.', D(96, 62, 5), K([L(62, 82, 72, 76), L(76, 72, 86, 67)], 'r')),
      S('Goliath, en face.', g.body, g.head, g.legs, g.arms),
      S('Le sol.', GROUND)]);
    sc('david-4', 'Case 4', 'Jéhovah donne la victoire à David.', '', [
      S('David lève les bras.', d4.body, d4.head, d4.legs, d4.arms),
      S('Des rayons au-dessus de lui.', K(rays(70, 60, 28, 44, [-50, -25, 0, 25, 50]), 'y')),
      S('Goliath est tombé.', C(134, 150, 12), L(146, 152, 186, 154), L(186, 154, 192, 142)),
      S('Un grand sourire, et le sol.', face(d4), GROUND)]);
  })();

  /* Noé, en quatre cases */
  (function () {
    function sc(id, n, t, next, steps) { add({ id: id, n: n, cat: 'histoire', hide: 1, kid: 1, k: '', m: t, next: next, steps: steps }); }
    var n1 = fig({ x: 44, y: 157, s: 0.75, robe: 1, aR: [70, 110], aL: [-20, -8] });
    var n4 = fig({ x: 36, y: 158, s: 0.58, robe: 1, aL: [-150, -165], aR: [150, 165] });
    var hx = n1.pts.hr[0], hy = n1.pts.hr[1];
    function ark(x, y, w, h) { return K([R(x, y, w, h, 3), L(x - 5, y, x + w / 2, y - h * 0.3, x + w + 5, y)], 'o'); }
    sc('noe-1', 'Case 1', 'Jéhovah demande à Noé de construire une arche. Noé obéit.', 'noe-2', [
      S('Noé : une longue robe et la tête.', n1.body, n1.head),
      S('Ses pieds, ses bras, deux yeux et une barbe.', n1.legs, n1.arms, beard(n1)),
      S('Un marteau dans sa main.', L(hx, hy + 4, hx + 3, hy - 20), K(R(hx - 7, hy - 29, 22, 10, 2), 'gris')),
      S('L’arche : une immense boîte, très longue. Elle n’a pas encore de toit.', K(R(88, 110, 106, 55, 3), 'o')),
      S('Des planches : deux longs traits couchés, et des petits traits debout.', K([L(88, 128, 194, 128), L(88, 146, 194, 146), L(122, 110, 122, 128), L(160, 128, 160, 146), L(110, 146, 110, 165), L(172, 110, 172, 128), L(146, 146, 146, 165)], 'o')),
      S('Le sol.', GROUND)]);
    sc('noe-2', 'Case 2', 'Les animaux entrent dans l’arche, deux par deux.', 'noe-3', [
      S('L’arche est immense : on n’en voit qu’un bout. Un grand mur et un long toit.', K(['M197 104 H114 V165', L(106, 104, 197, 86)], 'o')),
      S('La porte est sur le côté, grande ouverte. Une rampe descend jusqu’au sol.', R(140, 120, 26, 32, 2), L(140, 152, 110, 165), L(166, 152, 136, 165)),
      S('Une girafe : un ovale, un très long cou, une petite tête.', K([E(74, 134, 16, 10), L(82, 126, 88, 92), L(89, 130, 95, 94), E(97, 88, 9, 6), L(93, 83, 92, 75), L(99, 83, 100, 75)], 'y')),
      S('Ses pattes, et des taches.', K([L(64, 142, 64, 165), L(84, 142, 84, 165)], 'y'), D(70, 132, 2.5), D(79, 136, 2.5), D(87, 112, 2)),
      S('Une deuxième girafe, derrière elle : le corps, le cou, la tête.', K([E(24, 140, 13, 8), L(30, 133, 34, 108), L(36, 136, 40, 110), E(42, 104, 8, 5), L(39, 100, 38, 93), L(44, 100, 45, 93), N('Ses pattes.'), L(15, 146, 15, 165), L(32, 146, 32, 165)], 'y')),
      S('Deux oiseaux arrivent aussi, et le sol.', Q(14, 56, 22, 44, 30, 56), Q(30, 56, 38, 44, 46, 56), Q(52, 28, 58, 19, 64, 28), Q(64, 28, 70, 19, 76, 28), GROUND)]);
    sc('noe-3', 'Case 3', 'Il pleut 40 jours et 40 nuits. Dans l’arche, tout le monde est à l’abri.', 'noe-4', [
      S('Un très gros nuage gris.', K(cloud(100, 40, 160, 56), 'gris')),
      S('La pluie : des petits traits penchés.', K([L(40, 76, 34, 92), L(70, 76, 64, 90), L(100, 76, 94, 90), L(130, 76, 124, 90), L(160, 76, 154, 92), L(28, 106, 22, 122), L(28, 134, 22, 150), L(176, 106, 170, 122), L(176, 134, 170, 150)], 'b')),
      S('L’arche : une longue boîte et un toit.', ark(38, 116, 124, 40)),
      S('Sur le côté, la porte est fermée. Des fenêtres tout en haut.', R(126, 126, 14, 20, 2), L(50, 126, 66, 126), L(76, 126, 92, 126), L(102, 126, 116, 126)),
      S('Des vagues : l’arche flotte.', K([WAVES, 'M10 182 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0'], 'b'))]);
    sc('noe-4', 'Case 4', 'L’eau est partie. Jéhovah met un arc-en-ciel dans le ciel : c’est sa promesse.', '', [
      S('Une montagne, et l’arche posée dessus.', L(102, 165, 148, 138, 194, 165), ark(124, 122, 48, 16)),
      S('Un grand pont rouge.', K('M20 80 A80 80 0 0 1 180 80', 'r')),
      S('Un pont jaune, puis un pont bleu.', K('M36 80 A64 64 0 0 1 164 80', 'y'), K('M52 80 A48 48 0 0 1 148 80', 'b')),
      S('Noé lève les bras : il dit merci.', n4.body, n4.head, n4.legs, n4.arms),
      S('Un grand sourire, et le sol.', face(n4), L(10, 165, 102, 165))]);
  })();

  /* Daniel, en quatre cases */
  (function () {
    function sc(id, n, t, next, steps) { add({ id: id, n: n, cat: 'histoire', hide: 1, kid: 1, k: '', m: t, next: next, steps: steps }); }
    var k = fig({ x: 70, y: 137, lL: [0, -90], lR: [10, -90], aL: [70, 165], aR: [62, 158] });
    var d = fig({ x: 100, y: 136, s: 0.7, aL: [-12, -4], aR: [12, 4] });
    var o = fig({ x: 62, y: 114, s: 0.85, aL: [-150, -160], aR: [150, 160], lL: [-10, 0], lR: [10, 0] });
    var kh = k.pts.h, kr = k.pts.r;
    var PIT = [L(4, 44, 20, 44, 20, 165, 180, 165, 180, 44, 196, 44)];
    var a1 = lionHead(52, 132, 19, 'decide'), a2 = lionHead(148, 132, 19, 'decide');
    var z1 = lionHead(52, 132, 19, 'dort'), z2 = lionHead(148, 132, 19, 'dort'), z3 = lionHead(153, 173, 13, 'dort');
    sc('daniel-1', 'Case 1', 'Daniel prie Jéhovah trois fois par jour. Le roi l’interdit, mais Daniel continue.', 'daniel-2', [
      S('Daniel est à genoux : le corps, la tête.', k.body, k.head),
      S('Ses jambes posées par terre, ses mains jointes.', k.legs, k.arms),
      S('Les yeux fermés, et une barbe.', { d: Q(kh[0] - kr * 0.5, kh[1], kh[0] - kr * 0.3, kh[1] + kr * 0.22, kh[0] - kr * 0.1, kh[1]), sw: 3.4 }, { d: Q(kh[0] + kr * 0.2, kh[1], kh[0] + kr * 0.4, kh[1] + kr * 0.22, kh[0] + kr * 0.6, kh[1]), sw: 3.4 },
        Q(kh[0] - kr * 0.92, kh[1] + kr * 0.4, kh[0], kh[1] + kr * 2.2, kh[0] + kr * 0.92, kh[1] + kr * 0.4)),
      S('Devant lui, une fenêtre ouverte.', K([R(128, 44, 52, 66, 3), L(154, 44, 154, 110), L(128, 77, 180, 77)], 'b')),
      S('Le soleil dehors : un rond.', K(C(168, 22, 10), 'y'), N('Ses rayons, tout autour.'), K(rays(168, 22, 15, 22, [90, 135, 180, 225, 270]), 'y'), N('Le sol.'), GROUND)]);
    sc('daniel-2', 'Case 2', 'À cause de cela, on jette Daniel dans la fosse aux lions.', 'daniel-3', [
      S('La fosse : un grand trou très profond.', PIT),
      S('Au fond, Daniel, tout petit, avec sa barbe.', d.body, d.head, d.legs, d.arms, beard(d, 1)),
      S('Un lion : un rond, deux oreilles, une crinière.', a1.head, a1.mane),
      S('Un deuxième lion, de l’autre côté.', a2.head, a2.mane),
      S('Les yeux et les sourcils froncés du premier lion.', a1.eyes, N('Son nez et sa bouche.'), a1.nose, N('Pareil pour le deuxième lion : les yeux, les sourcils.'), a2.eyes, N('Son nez et sa bouche. Ils ont faim !'), a2.nose)]);
    sc('daniel-3', 'Case 3', 'Jéhovah envoie son ange. Il ferme la gueule des lions.', 'daniel-4', [
      S('La fosse, et Daniel au fond.', PIT, d.body, d.head, d.legs, d.arms, beard(d, 1)),
      S('Une lumière descend : l’ange de Jéhovah est là.', K([L(100, 14, 100, 74), L(82, 14, 68, 68), L(118, 14, 132, 68)], 'y')),
      S('Daniel sourit : il n’a pas peur.', Q(d.pts.h[0] - 4, d.pts.h[1] + 3, d.pts.h[0], d.pts.h[1] + 7, d.pts.h[0] + 4, d.pts.h[1] + 3)),
      S('Un lion : la tête et la crinière.', z1.head, z1.mane, N('Le deuxième lion.'), z2.head, z2.mane),
      S('Ses yeux sont fermés, sa bouche aussi.', z1.eyes, z1.nose, N('Pareil pour l’autre lion.'), z2.eyes, z2.nose, N('Écris zzz au-dessus d’eux : ils dorment.'), K([T(52, 94, 16, 'zzz'), T(148, 94, 16, 'zzz')], 'gris'))]);
    sc('daniel-4', 'Case 4', 'Le matin, Daniel sort de la fosse. Il n’a aucune blessure : il a fait confiance à Jéhovah.', '', [
      S('Daniel est dehors, les bras levés.', o.body, o.head, o.legs, o.arms),
      S('Deux yeux, une barbe, un sourire.', beard(o, 1), Q(o.pts.h[0] - 4, o.pts.h[1] + 4, o.pts.h[0], o.pts.h[1] + 8, o.pts.h[0] + 4, o.pts.h[1] + 4)),
      S('Le sol, et la fosse derrière lui.', L(8, 150, 120, 150, 124, 196, 182, 196, 186, 150, 196, 150)),
      S('Au fond, un lion dort encore : la tête et la crinière.', z3.head, z3.mane, N('Ses yeux fermés et son nez.'), z3.eyes, z3.nose),
      S('Le soleil se lève.', K(C(152, 56, 15), 'y'), N('Ses rayons, tout autour.'), K(rays(152, 56, 22, 32, [0, 45, 90, 135, 180, 225, 270, 315]), 'y'))]);
  })();

  /* Six autres histoires en quatre cases : Jonas, la mer Rouge, Joseph, Samuel, le Samaritain, le fils qui revient */
  (function () {
    function sc(id, n, t, next, steps) { add({ id: id, n: n, cat: 'histoire', hide: 1, kid: 1, k: '', m: t, next: next, steps: steps }); }
    function four(pre, cases) { cases.forEach(function (c, i) { sc(pre + '-' + (i + 1), 'Case ' + (i + 1), c[0], i < 3 ? pre + '-' + (i + 2) : '', c[1]); }); }
    function waves(y, x0, n, step) { step = step || 24; var d = 'M' + x0 + ' ' + y + ' q' + step / 2 + ' -10 ' + step + ' 0'; for (var i = 1; i < n; i++) d += ' t' + step + ' 0'; return d; }
    function boat(x, y, w) {
      return K(['M' + x + ' ' + y + ' H' + (x + w) + ' Q' + (x + w - 4) + ' ' + (y + w * 0.3) + ' ' + (x + w * 0.78) + ' ' + (y + w * 0.3) + ' H' + (x + w * 0.22) + ' Q' + (x + 4) + ' ' + (y + w * 0.3) + ' ' + x + ' ' + y + ' Z',
        L(x + w / 2, y, x + w / 2, y - w * 0.66), Z(x + w / 2, y - w * 0.62, x + w * 0.9, y - w * 0.12, x + w / 2, y - w * 0.12)], 'o');
    }
    function note(x, y) { return K([D(x, y, 4), L(x + 4, y, x + 4, y - 20), L(x + 4, y - 20, x + 14, y - 16)], 'v'); }
    function shut(f) { /* deux yeux fermés, au feutre fin */
      var h = f.pts.h, r = f.pts.r, w = Math.max(2, r * 0.22);
      return [{ d: Q(h[0] - r * 0.55, h[1], h[0] - r * 0.33, h[1] + r * 0.24, h[0] - r * 0.1, h[1]), sw: w }, { d: Q(h[0] + r * 0.15, h[1], h[0] + r * 0.37, h[1] + r * 0.24, h[0] + r * 0.6, h[1]), sw: w }];
    }
    function brows(f) { /* sourcils froncés */
      var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.14;
      return W([L(h[0] - r * 0.62 + k, h[1] - r * 0.52, h[0] - r * 0.14 + k, h[1] - r * 0.36), L(h[0] + r * 0.62 + k, h[1] - r * 0.52, h[0] + r * 0.14 + k, h[1] - r * 0.36)], Math.max(2, r * 0.2));
    }
    function lying(x, y, s) { return fig({ x: x, y: y, s: s, lean: -90, lL: [90, 90], lR: [90, 84], aL: [90, 100], aR: [90, 80] }); }
    var all = function (f) { return [f.body, f.head, f.legs, f.arms]; };
    var WALK = { lean: 5, lL: [-22, -34], lR: [24, 8], aL: [-28, -12], aR: [34, 60] }, RUN = { lean: 16, lL: [-40, -90], lR: [55, 8], aL: [-55, -100], aR: [55, 140] }, UP = { aL: [-150, -165], aR: [150, 165] };
    var at = function (o, pose) { for (var k in pose) o[k] = pose[k]; return fig(o); };
    var sun = function (x, y, r) { return [K(C(x, y, r), 'y'), N('Ses rayons, tout autour.'), K(rays(x, y, r * 1.45, r * 2.1, [0, 45, 90, 135, 180, 225, 270, 315]), 'y')]; };
    var moon = function (x, y) { return K('M' + x + ' ' + y + ' a15 15 0 1 0 13 23 a12 12 0 1 1 -13 -23 Z', 'y'); };

    /* ---------- Jonas ---------- */
    (function () {
      var j1 = fig({ x: 84, y: 157, s: 0.7, robe: 1, aR: [75, 85], aL: [-20, -8] });
      var p = fig({ x: 100, y: 112, s: 0.6, aL: [70, 165], aR: [62, 158] });
      var j4 = fig({ x: 54, y: 157, s: 0.72, robe: 1, aR: [60, 100], aL: [-20, -8] });
      four('jonas', [
        ['Jéhovah dit à Jonas : « Va à Ninive. » Mais Jonas s’enfuit : il prend un bateau qui va de l’autre côté.', [
          S('Un panneau : un poteau, une planche, et le mot NINIVE.', K([L(35, 84, 35, 165), R(8, 58, 54, 24, 3)], 'gris'), T(35, 75, 11, 'NINIVE', 44)),
          S('Une flèche rouge : c’est par là que Jéhovah l’envoie.', K(arrow(58, 42, 12, 42, 8), 'r')),
          S('Jonas : une longue robe et la tête.', j1.body, j1.head),
          S('Ses pieds, ses bras, deux yeux et une barbe. Il part de l’autre côté !', j1.legs, j1.arms, beard(j1, 1)),
          S('Un bateau : la coque, le mât, la voile.', boat(132, 138, 58)),
          S('La mer sous le bateau, et le sol.', K(waves(168, 120, 3), 'b'), L(8, 165, 116, 165))]],
        ['Jéhovah envoie une énorme tempête. Jonas dit aux marins : « Jetez-moi à la mer. » Alors la mer se calme.', [
          S('Un gros nuage gris et un éclair.', K(cloud(100, 34, 150, 48), 'gris'), K('M176 58 L168 74 H178 L170 90', 'y')),
          S('Le bateau, secoué par la tempête.', boat(22, 116, 64)),
          S('De grosses vagues.', K('M6 142 q13 -16 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0', 'b')),
          S('Jonas tombe à l’eau : une tête, deux bras en l’air.', W([C(148, 118, 10), L(139, 113, 131, 96), L(157, 113, 165, 96)], 4), D(144, 116, 1.3), D(152, 116, 1.3), { d: C(148, 122, 2.4), sw: 2.2 }),
          S('Des gouttes, et encore des vagues en dessous.', K([L(124, 106, 120, 97), L(172, 106, 176, 97), 'M6 172 q13 -16 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0'], 'b'))]],
        ['Jéhovah envoie un énorme poisson qui avale Jonas. Dans son ventre, Jonas prie pendant trois jours et trois nuits.', [
          S('Un énorme poisson : un grand ovale.', K(E(90, 92, 78, 54), 'b')),
          S('Sa queue, son œil, sa bouche.', K([Z(168, 92, 194, 64, 194, 120), Q(14, 104, 30, 116, 50, 108)], 'b'), D(36, 76, 4)),
          S('Dans son ventre, Jonas : le corps, la tête, les jambes.', p.body, p.head, p.legs),
          S('Ses mains jointes et ses yeux fermés : il prie.', p.arms, shut(p)),
          S('Écris : 3 jours, 3 nuits. Et la mer.', K(T(100, 172, 15, '3 jours, 3 nuits', 150), 'gris'), K(waves(194, 10, 7), 'b'))]],
        ['Le poisson rend Jonas sur la terre. Cette fois, Jonas obéit : il va à Ninive. Les habitants l’écoutent et arrêtent de faire le mal.', [
          S('Jonas : une longue robe, la tête, un bras tendu. Cette fois, il obéit.', j4.body, j4.head, j4.legs, j4.arms),
          S('Deux yeux et une barbe.', beard(j4, 1), N('Des petits traits devant sa bouche : il parle.'), K([L(72, 80, 84, 72), L(74, 90, 88, 90)], 'r')),
          S('Le mur de Ninive, avec ses créneaux.', K([R(112, 92, 80, 73, 2), L(112, 92, 112, 80, 124, 80, 124, 92), L(146, 92, 146, 80, 158, 80, 158, 92), L(180, 92, 180, 80, 192, 80, 192, 92)], 'o')),
          S('La porte, et le nom de la ville.', 'M140 165 V136 Q152 122 164 136 V165', T(152, 112, 11, 'NINIVE', 60)),
          S('Deux habitants écoutent, tout en haut.', W([C(135, 80, 8), C(169, 80, 8)], 3), W([Q(131, 81, 135, 85, 139, 81), Q(165, 81, 169, 85, 173, 81)], 2)),
          S('Un cœur : ils changent. Et le sol.', K(heart(152, 50, 10), 'r'), L(8, 165, 112, 165))]]]);
    })();

    /* ---------- La mer Rouge ---------- */
    (function () {
      var sea = function (x0) { return K([waves(122, x0, 4, 20), waves(142, x0, 4, 20), waves(162, x0, 4, 20)], 'b'); };
      var a1 = fig({ x: 56, y: 139, s: 0.62 }), b1 = fig({ x: 98, y: 159, s: 0.62, robe: 1 }), c1 = fig({ x: 77, y: 148, s: 0.4 });
      var m = fig({ x: 52, y: 157, s: 0.8, robe: 1, aR: [95, 85], aL: [-140, -160] }), hl = m.pts.hl;
      var a3 = at({ x: 70, y: 138, s: 0.62 }, WALK), b3 = fig({ x: 104, y: 159, s: 0.62, robe: 1, aR: [34, 60] }), c3 = at({ x: 134, y: 148, s: 0.4 }, WALK);
      var a4 = at({ x: 122, y: 139, s: 0.62 }, UP), b4 = at({ x: 162, y: 159, s: 0.62, robe: 1 }, UP);
      four('mer', [
        ['Les Israélites arrivent devant la mer. Derrière eux, l’armée de Pharaon approche. Ils ont très peur.', [
          S('La mer, devant : trois rangées de vagues.', sea(116)),
          S('Une famille : le papa et la maman.', all(a1), all(b1), hair(b1)),
          S('Leur enfant, entre les deux.', all(c1)),
          S('Une bouche toute ronde pour le papa : il a très peur.', face(a1, 'oh'), N('La maman aussi.'), face(b1, 'oh'), N('Et leur enfant.'), face(c1, 'oh')),
          S('Derrière eux, les lances des soldats de Pharaon.', K([L(10, 104, 10, 165), L(22, 96, 22, 165), L(34, 104, 34, 165), Z(6, 106, 10, 92, 14, 106), Z(18, 98, 22, 84, 26, 98), Z(30, 106, 34, 92, 38, 106)], 'gris')),
          S('Le sol.', L(4, 165, 112, 165))]],
        ['Moïse tend la main sur la mer. Jéhovah fait souffler un vent très fort toute la nuit : la mer s’ouvre.', [
          S('Moïse : une longue robe et la tête.', m.body, m.head),
          S('Ses pieds, un bras tendu vers la mer, l’autre levé. Deux yeux et une barbe.', m.legs, m.arms, beard(m)),
          S('Son bâton, dans la main levée.', K(L(hl[0], hl[1] - 36, hl[0], hl[1] + 30), 'o')),
          S('La lune : c’est la nuit. Et le vent, très fort.', moon(172, 14), K(['M88 56 q12 -10 24 0 t24 0', 'M96 76 q12 -10 24 0 t24 0'], 'gris')),
          S('La mer s’ouvre : un mur d’eau à gauche, un mur d’eau à droite.', K(['M124 165 V118 q0 -16 -14 -12', 'M184 165 V118 q0 -16 14 -12'], 'b')),
          S('Au milieu, le sol est sec.', K(L(124, 165, 184, 165), 'y'), L(8, 165, 124, 165))]],
        ['Les Israélites traversent sur un sol sec. L’eau forme comme un mur à leur droite et à leur gauche.', [
          S('Deux murs d’eau, très hauts. Le haut retombe comme une vague.', K(['M36 165 V44 Q36 20 14 26', 'M164 165 V44 Q164 20 186 26'], 'b')),
          S('Un poisson dans le mur, et des petites vagues.', K([E(16, 118, 7, 4), Z(23, 118, 29, 113, 29, 123)], 'o'), K([Q(12, 70, 18, 64, 24, 70), Q(174, 96, 180, 90, 186, 96)], 'b')),
          S('Le sol sec, avec des petits cailloux.', K([L(36, 165, 164, 165), D(60, 176, 2), D(100, 180, 2), D(140, 176, 2)], 'y')),
          S('Le papa marche, la maman aussi.', all(a3), all(b3), hair(b3)),
          S('Leur enfant les suit.', all(c3)),
          S('Un sourire pour le papa : Jéhovah les protège.', face(a3), N('Un sourire pour la maman.'), face(b3), N('Et pour leur enfant.'), face(c3))]],
        ['La mer revient à sa place. Jéhovah a sauvé les Israélites ! Ils chantent pour lui.', [
          S('La mer est revenue : trois rangées de vagues.', sea(6)),
          S('Sur le bord, le papa lève les bras.', all(a4)),
          S('La maman aussi, avec ses longs cheveux.', all(b4), hair(b4)),
          S('De grands sourires.', face(a4), face(b4)),
          S('Des notes de musique : ils chantent pour Jéhovah.', note(136, 62), note(174, 52)),
          S('Le soleil se lève : un rond.', sun(40, 44, 13), N('Le sol.'), L(92, 165, 196, 165))]]]);
    })();

    /* ---------- Joseph ---------- */
    (function () {
      var jo = fig({ x: 48, y: 157, s: 0.78, robe: 1 });
      var b1 = fig({ x: 116, y: 132, s: 0.78, dir: -1 }), b2 = fig({ x: 162, y: 132, s: 0.78, dir: -1 });
      var f = fig({ x: 57, y: 143, s: 0.6, aL: [-150, -172], aR: [150, 172], lL: [-6, 0], lR: [6, 0] });
      var j3 = fig({ x: 50, y: 157, s: 0.8, robe: 1, aR: [80, 70] }), t3 = j3.pts.T;
      var a = fig({ x: 78, y: 157, s: 0.8, robe: 1, aR: [75, 60] }), b = fig({ x: 124, y: 132, s: 0.78, dir: -1, aL: [-75, -60] }), c = fig({ x: 168, y: 132, s: 0.78, dir: -1 });
      var silo = function (x) { return 'M' + x + ' 165 V118 Q' + x + ' 100 ' + (x + 14) + ' 100 Q' + (x + 28) + ' 100 ' + (x + 28) + ' 118 V165'; };
      var grains = function (x) { return [D(x + 14, 122, 2.2), D(x + 8, 136, 2.2), D(x + 20, 138, 2.2), D(x + 13, 152, 2.2)]; };
      four('joseph', [
        ['Jacob offre à son fils Joseph un beau et long vêtement. Ses frères sont jaloux : ils ne lui parlent plus gentiment.', [
          S('Joseph : une longue robe et la tête.', jo.body, jo.head),
          S('Ses pieds, ses bras, un sourire.', jo.legs, jo.arms, face(jo)),
          S('Des rayures de couleur : c’est le beau vêtement offert par son père.', W(K(L(41, 114, 55, 114), 'r'), 4), W(K(L(40, 126, 56, 126), 'y'), 4), W(K(L(39, 138, 57, 138), 'g'), 4), W(K(L(38, 149, 58, 149), 'b'), 4)),
          S('Un de ses frères, en face.', all(b1)),
          S('Un autre frère, à côté.', all(b2)),
          S('Sourcils froncés, bouche à l’envers : il est jaloux.', brows(b1), face(b1, 'triste'), N('L’autre frère aussi.'), brows(b2), face(b2, 'triste'), N('Le sol.'), GROUND)]],
        ['Ses frères le jettent dans une citerne vide. Puis ils le vendent pour 20 pièces d’argent. On l’emmène en Égypte.', [
          S('Le sol, avec un grand trou : la citerne.', L(6, 92, 24, 92), 'M24 92 V156 Q24 170 38 170 H76 Q90 170 90 156 V92', L(90, 92, 194, 92)),
          S('Au fond, Joseph, tout petit.', f.body, f.head, f.legs),
          S('Les bras levés, un visage triste : il ne peut pas sortir.', f.arms, face(f, 'triste')),
          S('Des pièces d’argent : trois ronds, et deux ronds posés dessus.', K([C(118, 82, 7), C(133, 82, 7), C(148, 82, 7), C(125.5, 69, 7), C(140.5, 69, 7)], 'gris')),
          S('Écris : 20. C’est le prix.', K(T(133, 50, 24, '20'), 'r')),
          S('Une flèche et un mot : on l’emmène en Égypte.', K([T(150, 128, 14, 'ÉGYPTE', 60), arrow(116, 146, 186, 146, 9)], 'b'))]],
        ['En Égypte, Jéhovah est avec Joseph. Pharaon lui confie tout le pays. Pendant sept ans, Joseph met beaucoup de blé de côté.', [
          S('Joseph : une longue robe et la tête.', j3.body, j3.head),
          S('Ses pieds, un bras qui montre, un sourire.', j3.legs, j3.arms, face(j3)),
          S('Un grand collier : Pharaon lui confie tout le pays.', K(Q(t3[0] - 8, t3[1] + 3, t3[0], t3[1] + 14, t3[0] + 8, t3[1] + 3), 'y')),
          S('Trois grands greniers, arrondis en haut.', K([silo(98), silo(130), silo(162)], 'o')),
          S('Des grains de blé dedans : Joseph met de la nourriture de côté.', K([grains(98), grains(130), grains(162)], 'y')),
          S('Le soleil d’Égypte : un rond.', sun(150, 44, 12), N('Le sol.'), L(8, 165, 196, 165))]],
        ['La famine arrive. Ses frères viennent chercher à manger. Joseph leur pardonne et les embrasse en pleurant.', [
          S('Joseph tend les bras.', all(a)),
          S('Son frère, en face, tend les bras lui aussi.', all(b)),
          S('Un autre frère, derrière.', all(c)),
          S('Un sourire pour Joseph.', face(a), N('Un sourire pour son frère.'), face(b), N('Et pour l’autre frère.'), face(c), N('Une larme de joie pour Joseph.'), K(D(a.pts.h[0] + a.pts.r * 0.62, a.pts.h[1] + a.pts.r * 0.3, 1.8), 'b')),
          S('Un gros cœur : Joseph pardonne.', K(heart(102, 40, 12), 'r')),
          S('Un sac de blé pour la famille, et le sol.', K(['M12 165 Q4 138 19 132 Q34 138 26 165 Z', L(13, 132, 25, 132)], 'o'), L(8, 165, 192, 165))]]]);
    })();

    /* ---------- Samuel ---------- */
    (function () {
      var s2 = at({ x: 70, y: 138, s: 0.62 }, RUN), e2 = fig({ x: 150, y: 157, s: 0.85, robe: 1, dir: -1 });
      var s3 = fig({ x: 60, y: 139, s: 0.62 }), e3 = fig({ x: 130, y: 157, s: 0.85, robe: 1, dir: -1, aL: [-150, -178] });
      var s4 = fig({ x: 56, y: 132, s: 0.8, aL: [-60, -120] });
      four('samuel', [
        ['Le jeune Samuel sert Jéhovah avec le prêtre Héli. Une nuit, il dort.', [
          S('Un lit : un long trait, deux pieds, la tête du lit.', K([L(14, 150, 130, 150), L(22, 150, 22, 166), L(122, 150, 122, 166), L(14, 150, 14, 104)], 'o')),
          S('Un oreiller, et la tête de Samuel, les yeux fermés.', R(20, 130, 40, 18, 8), C(44, 117, 13), W([Q(35, 114, 38.5, 118, 42, 114), Q(47, 114, 50.5, 118, 54, 114)], 3)),
          S('Une couverture.', K('M62 150 V128 Q94 108 126 130 V150', 'b')),
          S('Des z : il dort.', K([T(66, 96, 14, 'z'), T(80, 80, 18, 'z'), T(98, 62, 24, 'z')], 'b')),
          S('Une lampe allumée, sur son pied.', L(164, 166, 164, 122), L(150, 166, 178, 166), K('M146 120 Q164 138 182 120 Z', 'o'), K('M164 116 q-8 -12 0 -24 q8 12 0 24', 'y')),
          S('La lune et une étoile : c’est la nuit.', moon(138, 22), K(star(180, 46, 9), 'y'))]],
        ['Une voix l’appelle : « Samuel ! » Il court vers Héli : « Tu m’as appelé ? Je suis là. » Mais ce n’est pas Héli.', [
          S('Une bulle qui vient d’en haut : « Samuel ! »', R(12, 24, 88, 30, 8), L(40, 24, 47, 10, 56, 24), K(T(56, 44, 14, 'Samuel !', 72), 'r')),
          S('Samuel court : le corps penché, la tête.', s2.body, s2.head),
          S('Ses jambes pliées, ses bras, et des traits de vitesse.', s2.legs, s2.arms, L(28, 112, 40, 112), L(24, 124, 36, 124)),
          S('Héli, le vieux prêtre : une longue robe, la tête, les bras.', all(e2)),
          S('Deux yeux et une longue barbe pour Héli.', beard(e2), N('Une bouche ronde pour Samuel.'), face(s2, 'oh')),
          S('Le sol.', GROUND)]],
        ['Samuel revient trois fois. Alors Héli comprend : c’est Jéhovah qui appelle le garçon. Il lui explique quoi répondre.', [
          S('Écris 1, 2, 3 : Samuel est venu trois fois.', K(T(60, 62, 20, '1 · 2 · 3', 84), 'r')),
          S('Samuel, debout.', all(s3)),
          S('Héli, un doigt levé.', all(e3)),
          S('Deux yeux et une barbe pour Héli.', beard(e3), N('Une bouche toute plate pour Samuel : il écoute bien.'), face(s3, 'calme')),
          S('Une ampoule : Héli a compris. C’est Jéhovah qui appelle !', K([C(164, 36, 11), R(159, 47, 10, 7, 2), rays(164, 36, 16, 23, [-60, 0, 60])], 'y')),
          S('Le sol.', GROUND)]],
        ['Jéhovah appelle encore. Cette fois, Samuel répond : « Parle, car ton serviteur écoute. »', [
          S('Samuel, debout, une main levée.', all(s4)),
          S('Un sourire : il est prêt à écouter.', face(s4)),
          S('Une lumière qui descend : Jéhovah l’appelle encore.', K([L(22, 12, 34, 50), L(46, 8, 50, 48), L(72, 8, 68, 48)], 'y')),
          S('Une bulle pour sa réponse.', R(96, 86, 98, 46, 8), L(98, 100, 82, 96, 98, 112)),
          S('Écris dedans ce qu’il dit.', K([T(145, 106, 11, 'Parle, car ton', 86), T(145, 122, 11, 'serviteur écoute.', 86)], 'r')),
          S('Le sol.', GROUND)]]]);
    })();

    /* ---------- Le bon Samaritain ---------- */
    (function () {
      var b = lying(120, 152, 0.8), bh = b.pts.h;
      var r = at({ x: 164, y: 138, s: 0.6 }, RUN), rl = r.pts.hl;
      var b2 = lying(86, 156, 0.6), p = fig({ x: 132, y: 121, s: 0.6, robe: 1 }), l = fig({ x: 172, y: 105, s: 0.5, robe: 1 });
      var a = fig({ x: 58, y: 118, lean: 24, aR: [50, 78], aL: [30, 60], lL: [-12, 0], lR: [16, 0] }), b3 = lying(156, 152, 0.8), h3 = b3.pts.h;
      var s4 = fig({ x: 96, y: 137, s: 0.66, aR: [80, 80] }), rd = fig({ x: 26, y: 126, s: 0.4, lL: [50, 0], lR: [50, 0] }), rh = rd.pts.h;
      var dx = 32, dy = 138;
      four('samaritain', [
        ['Un homme descend de Jérusalem à Jéricho. Des voleurs l’attaquent, lui prennent tout et le laissent par terre, blessé.', [
          S('Un homme couché par terre : le corps, la tête, les jambes, les bras.', all(b)),
          S('Des petits traits rouges : il est blessé.', K(rays(bh[0], bh[1], 17, 25, [-70, -30, 10]), 'r')),
          S('Un voleur s’enfuit en courant.', all(r)),
          S('Dans sa main, un sac : il a tout pris.', K(C(rl[0] - 5, rl[1] + 4, 7), 'o')),
          S('La route.', L(8, 164, 192, 164))]],
        ['Un prêtre passe. Il voit l’homme, mais il traverse la route et continue son chemin. Un Lévite fait pareil.', [
          S('L’homme blessé, toujours par terre.', all(b2), L(8, 164, 120, 164)),
          S('La route continue au loin.', K(L(100, 141, 196, 101), 'gris')),
          S('Un prêtre passe : une longue robe, la tête, les bras.', all(p)),
          S('Un Lévite aussi, encore plus loin.', all(l)),
          S('Des bouches toutes plates : ils l’ont vu, mais ils continuent leur chemin.', face(p, 'calme'), face(l, 'calme'))]],
        ['Un Samaritain arrive. En voyant l’homme, il a pitié de lui. Il soigne ses blessures et les bande.', [
          S('L’homme blessé.', all(b3)),
          S('Le Samaritain se penche vers lui : le corps, la tête, les jambes.', a.body, a.head, a.legs),
          S('Ses deux bras tendus, et un sourire doux.', a.arms, face(a)),
          S('Un bandage sur la tête du blessé, et un petit pot d’huile.', K(L(h3[0] - 9, h3[1] - 9, h3[0] + 9, h3[1] - 3), 'r'), K(R(14, 146, 12, 18, 3), 'o')),
          S('Un cœur : il a pitié de lui.', K(heart(112, 60, 12), 'r')),
          S('La route.', L(8, 164, 192, 164))]],
        ['Il le fait monter sur sa propre bête et l’emmène dans une auberge. Le lendemain, il donne deux pièces pour qu’on prenne soin de lui.', [
          S('Sa bête, ici un âne : un ovale, le cou, la tête, deux longues oreilles.', K([E(dx, dy, 22, 12), L(dx + 16, dy - 8, dx + 24, dy - 22), L(dx + 21, dy - 2, dx + 33, dy - 19), E(dx + 35, dy - 26, 9, 6), L(dx + 30, dy - 31, dx + 28, dy - 44), L(dx + 35, dy - 32, dx + 37, dy - 45)], 'gris')),
          S('Ses pattes et sa queue.', W([L(dx - 14, dy + 9, dx - 14, dy + 27), L(dx - 6, dy + 11, dx - 6, dy + 27), L(dx + 8, dy + 11, dx + 8, dy + 27), L(dx + 15, dy + 9, dx + 15, dy + 27), Q(dx - 22, dy - 2, dx - 29, dy + 2, dx - 28, dy + 12)], 4)),
          S('Sur son dos, le blessé, avec son bandage.', all(rd), W(K(L(rh[0] - 5, rh[1] - 5, rh[0] + 5, rh[1] - 2), 'r'), 3)),
          S('L’auberge : un carré, un toit, une porte.', K([R(140, 98, 50, 67, 2), L(134, 100, 165, 72, 196, 100)], 'o'), R(156, 127, 20, 38, 2)),
          S('Le Samaritain, le bras tendu, avec un sourire.', all(s4), face(s4)),
          S('Deux pièces : il paie pour qu’on prenne soin du blessé. Et le sol.', K([C(118, 100, 5), C(128, 107, 5)], 'y'), L(8, 165, 192, 165))]]]);
    })();

    /* ---------- Le fils qui revient ---------- */
    (function () {
      var pf = fig({ x: 88, y: 157, s: 0.7, robe: 1 }), so = at({ x: 142, y: 137, s: 0.66 }, WALK), sh = so.pts.hr;
      var f2 = at({ x: 62, y: 132, s: 0.8 }, UP);
      var f3 = fig({ x: 44, y: 134, s: 0.75, aL: [-10, -4], aR: [10, 4] });
      var b = fig({ x: 74, y: 131, s: 0.8, aR: [75, 60], aL: [-20, -8] }), a = fig({ x: 124, y: 153, s: 0.85, robe: 1, dir: -1, lean: -8, aL: [-75, -60], aR: [20, 8] });
      four('fils', [
        ['Un père a deux fils. Le plus jeune demande sa part, prend tout ce qui est à lui et s’en va dans un pays lointain.', [
          S('La maison : un carré et un toit.', K([R(12, 104, 48, 61, 2), L(6, 106, 36, 80, 66, 106)], 'o')),
          S('Le père : une longue robe, la tête, les bras.', all(pf)),
          S('Deux yeux et une barbe courte.', beard(pf, 1)),
          S('Le fils s’en va : le corps penché, les jambes écartées.', so.body, so.head, so.legs),
          S('Ses bras, et un sac d’argent dans la main.', so.arms, K(C(sh[0] + 5, sh[1] + 5, 7), 'y')),
          S('Une flèche : il part très loin. Et le sol.', K(arrow(160, 84, 192, 84, 8), 'r'), GROUND)]],
        ['Là-bas, il gaspille tout ce qu’il a. Bientôt, il ne lui reste plus rien.', [
          S('Le fils, les bras en l’air.', all(f2)),
          S('Un grand sourire : il s’amuse.', face(f2)),
          S('Des pièces qui s’envolent : il dépense tout.', K([C(22, 58, 6), C(40, 34, 6), C(84, 34, 6), C(102, 58, 6)], 'y')),
          S('Une flèche, et un sac… vide.', K(arrow(116, 96, 136, 108, 7), 'gris'), K(['M142 124 Q132 156 152 160 Q172 156 162 124 Z', L(144, 124, 160, 124)], 'o')),
          S('Écris 0 : il ne lui reste rien. Et le sol.', K(T(152, 104, 26, '0'), 'r'), GROUND)]],
        ['Il doit garder des cochons, et il a très faim. Alors il se dit : « Je vais retourner chez mon père. »', [
          S('Le fils : le corps, la tête, les jambes, les bras qui pendent.', all(f3)),
          S('Une bouche à l’envers : il a faim et il est triste.', face(f3, 'triste')),
          S('Un cochon : un ovale, une tête ronde, un groin, une oreille.', K([E(132, 140, 28, 17), C(166, 136, 12), E(177, 138, 5, 4), Z(158, 127, 162, 116, 168, 126)], 'r')),
          S('Ses pattes, sa queue en tire-bouchon, son œil.', K([L(116, 155, 116, 165), L(128, 157, 128, 165), L(140, 157, 140, 165), L(150, 155, 150, 165), 'M104 136 q-8 -2 -6 -8 q6 -2 4 5'], 'r'), D(165, 132, 1.6)),
          S('Des petits ronds, puis un nuage : il réfléchit.', W([C(60, 76, 3), C(70, 64, 5)], 3.4), cloud(116, 40, 76, 44)),
          S('Dans le nuage, la maison de son père. Et le sol.', K(W([R(106, 38, 20, 15, 2), L(102, 40, 116, 28, 130, 40)], 3.6), 'o'), GROUND)]],
        ['Son père le voit arriver de loin. Il court vers lui, le prend dans ses bras et l’embrasse. Puis on fait la fête !', [
          S('Le fils revient, les bras tendus.', all(b)),
          S('Le père court vers lui : une robe penchée, la tête, les bras tendus.', all(a), L(150, 112, 162, 112), L(152, 126, 164, 126)),
          S('Deux yeux et une barbe courte pour le père.', beard(a, 1), N('Un sourire pour le fils.'), face(b)),
          S('Un gros cœur : il le serre dans ses bras.', K(heart(100, 34, 12), 'r')),
          S('Au loin, la maison. Et une note de musique : on fait la fête !', K(W([R(166, 60, 24, 20, 2), L(160, 62, 178, 46, 196, 62)], 4), 'o'), note(26, 70)),
          S('Le sol.', GROUND)]]]);
    })();

    /* ================= Huit autres histoires ================= */
    var KNEEL = { lL: [0, -90], lR: [10, -90], aL: [70, 165], aR: [62, 158] };
    var tear = function (f) { return K(D(f.pts.h[0] + f.pts.dir * f.pts.r * 0.62, f.pts.h[1] + f.pts.r * 0.34, 1.8), 'b'); };
    /* Bulle : un cadre et une pointe qui descend vers celui qui parle (tx, ty). */
    var bub = function (x, y, w, h, tx, ty) {
      var bx = Math.max(x + 10, Math.min(x + w - 24, tx - 7));
      return [R(x, y, w, h, 8), L(bx, y + h, tx, ty, bx + 14, y + h)];
    };
    var merlons = function (x, y, w, n) { /* les créneaux d'un mur */
      var out = [], step = (w - 14) / (n - 1);
      for (var i = 0; i < n; i++) { var a = x + i * step; out.push(L(a, y, a, y - 12, a + 14, y - 12, a + 14, y)); }
      return out;
    };

    /* ---------- La création ---------- */
    (function () {
      var m = fig({ x: 52, y: 131, s: 0.8, aR: [40, 30] }), w = fig({ x: 104, y: 131, s: 0.8, dir: -1, aL: [-40, -30] });
      four('crea', [
        ['Au commencement, Dieu crée le ciel et la terre. Tout est sombre, et il y a de l’eau partout. Dieu dit : « Qu’il y ait de la lumière. » Puis il sépare le jour et la nuit.', [
          S('De l’eau partout : deux rangées de vagues.', K([waves(152, 10, 7, 26), waves(176, 10, 7, 26)], 'b')),
          S('Un trait au milieu : Dieu sépare la lumière et l’obscurité.', K(L(100, 14, 100, 124), 'gris')),
          S('À gauche, la lumière : des traits qui partent d’un point.', K(rays(52, 60, 7, 34, [0, 45, 90, 135, 180, 225, 270, 315]), 'y')),
          S('Écris : JOUR.', K(T(52, 120, 14, 'JOUR'), 'o')),
          S('À droite, l’obscurité : un grand zigzag gris.', K(L(118, 24, 184, 34, 118, 46, 184, 58, 118, 70, 184, 82, 118, 94), 'gris')),
          S('Écris : NUIT.', K(T(151, 120, 14, 'NUIT'), 'b'))]],
        ['Dieu fait le ciel. Puis la terre ferme apparaît, avec les mers. La terre se couvre d’herbe, de plantes et d’arbres qui donnent des fruits.', [
          S('Le ciel : un nuage.', K(cloud(146, 40, 64, 30), 'gris')),
          S('La terre ferme : une grande colline.', K(Q(8, 150, 70, 104, 130, 150), 'g')),
          S('La mer, à côté.', K([waves(154, 130, 3, 22), waves(174, 118, 3, 26)], 'b')),
          S('Un arbre : un tronc, un feuillage.', K(L(70, 127, 70, 100), 'o'), K(cloud(70, 82, 48, 36), 'g')),
          S('Des fruits dans l’arbre.', K([D(60, 84, 2.6), D(72, 76, 2.6), D(81, 86, 2.6)], 'r')),
          S('De l’herbe, et une fleur.', K([L(22, 140, 20, 130), L(26, 139, 26, 128), L(30, 138, 33, 128), L(108, 136, 108, 123)], 'g'), K(C(108, 117, 5), 'r'))]],
        ['Dieu fait briller le soleil, la lune et les étoiles. Puis il remplit la mer de poissons et le ciel d’oiseaux.', [
          S('Le soleil, pour le jour : un rond.', sun(36, 40, 12)),
          S('La lune, pour la nuit.', moon(150, 14)),
          S('Deux étoiles.', K([star(108, 28, 7), star(184, 62, 6)], 'y')),
          S('Deux oiseaux dans le ciel.', Q(64, 92, 72, 80, 80, 92), Q(80, 92, 88, 80, 96, 92), Q(120, 76, 127, 66, 134, 76), Q(134, 76, 141, 66, 148, 76)),
          S('La mer.', K(waves(128, 10, 7, 26), 'b')),
          S('Un poisson : un ovale, une queue, un œil.', K([E(58, 158, 15, 9), Z(73, 158, 84, 150, 84, 166)], 'o'), D(50, 155, 1.8)),
          S('Un autre poisson, qui nage dans l’autre sens.', K([E(142, 176, 13, 8), Z(129, 176, 119, 169, 119, 183)], 'r'), D(149, 173, 1.8))]],
        ['Dieu crée les animaux de la terre. Enfin, il crée l’homme et la femme. Il regarde tout ce qu’il a fait : c’est très bon. Le septième jour, il se repose.', [
          S('Un mouton : un nuage pour la laine, une tête toute noire, deux pattes.', K(cloud(158, 144, 38, 24), 'gris'), D(181, 139, 6.5), L(150, 156, 150, 165), L(166, 156, 166, 165)),
          S('L’homme.', all(m)),
          S('La femme, avec ses longs cheveux. Ils se donnent la main.', all(w), hair(w)),
          S('Deux sourires.', face(m), face(w)),
          S('Écris : TRÈS BON. C’est ce que Dieu dit de tout ce qu’il a fait.', K(T(100, 36, 19, 'TRÈS BON', 104), 'g')),
          S('Écris en petit : jour 7, repos. Et le sol.', K(T(100, 58, 12, 'jour 7 : repos', 84), 'gris'), GROUND)]]]);
    })();

    /* ---------- Jéricho ---------- */
    (function () {
      var HORN = { lean: 5, lL: [-22, -34], lR: [24, 8], aL: [-28, -12], aR: [105, 165] };
      var horn = function (f) { /* un cor : une corne qui part de la bouche et s'élargit */
        var h = f.pts.h, r = f.pts.r, a = f.pts.hr, mx = h[0] + r * 0.95, my = h[1] + r * 0.35;
        return K('M' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' Q' + (a[0] + 4).toFixed(1) + ' ' + (a[1] + 3).toFixed(1) + ' ' + (a[0] + 15).toFixed(1) + ' ' + (a[1] - 11).toFixed(1) +
          ' L' + (a[0] + 22).toFixed(1) + ' ' + (a[1] - 4).toFixed(1) + ' Q' + (a[0] + 6).toFixed(1) + ' ' + (a[1] + 10).toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' Z', 'o');
      };
      var toot = function (f) { var a = f.pts.hr; return K([L(a[0] + 22, a[1] - 15, a[0] + 30, a[1] - 22), L(a[0] + 26, a[1] - 8, a[0] + 36, a[1] - 9)], 'r'); };
      var j1 = fig({ x: 40, y: 131, s: 0.8 });
      var p1 = at({ x: 42, y: 139, s: 0.62 }, HORN), p2 = at({ x: 122, y: 139, s: 0.62 }, HORN);
      var j3 = fig({ x: 34, y: 131, s: 0.8, aL: [-150, -165] }), p3 = at({ x: 90, y: 139, s: 0.62 }, HORN);
      var a4 = at({ x: 30, y: 139, s: 0.62 }, UP), b4 = at({ x: 70, y: 139, s: 0.62 }, UP);
      four('jericho', [
        ['Les Israélites arrivent devant la ville de Jéricho. Ses portes sont solidement fermées : personne n’entre, personne ne sort.', [
          S('Un grand mur.', K(R(84, 84, 110, 81, 2), 'o')),
          S('En haut du mur, des créneaux : quatre petits carrés.', K(merlons(84, 84, 110, 4), 'o')),
          S('La porte, arrondie en haut, avec un trait au milieu : elle a deux battants.', 'M118 165 V130 Q139 110 160 130 V165', L(139, 120, 139, 165)),
          S('Une grosse barre en travers : elle est bien fermée.', W(K(L(121, 144, 157, 144), 'gris'), 6)),
          S('Écris le nom de la ville.', T(139, 104, 12, 'JÉRICHO', 72)),
          S('Josué regarde la ville.', all(j1)),
          S('Une bouche toute plate : il attend ce que Jéhovah va dire. Et le sol.', face(j1, 'calme'), L(8, 165, 84, 165))]],
        ['Jéhovah dit à Josué quoi faire. Pendant six jours, les soldats font le tour de la ville, une fois par jour. Sept prêtres marchent avec eux en sonnant du cor.', [
          S('La ville, vue de loin : un petit carré.', K(R(34, 30, 36, 28, 2), 'o')),
          S('Une flèche qui tourne autour : on en fait le tour.', K(['M85.8 52.9 A36 26 0 1 1 87.5 39.5', L(80.5, 34, 87.5, 40, 93, 32.5)], 'r')),
          S('Écris : 1 tour par jour, pendant 6 jours.', K([T(146, 38, 12, '1 tour par jour', 92), T(146, 56, 12, 'pendant 6 jours', 92)], 'r')),
          S('Un prêtre marche, une main levée vers sa bouche.', all(p1)),
          S('Dans sa main, un cor : une corne de bélier. Deux petits traits : elle sonne.', horn(p1), toot(p1)),
          S('Un autre prêtre.', all(p2)),
          S('Son cor.', horn(p2), toot(p2)),
          S('Le sol, et le nombre de prêtres.', GROUND, K(T(100, 188, 12, '7 prêtres, 7 cors', 112), 'gris'))]],
        ['Le septième jour, ils font sept fois le tour de la ville. Les prêtres sonnent du cor, et Josué dit aux soldats : « Criez, car Jéhovah vous a livré la ville ! »', [
          S('Écris : 7e jour, 7 tours.', K(T(100, 30, 15, '7e jour : 7 tours', 128), 'r')),
          S('Le mur de Jéricho, avec ses créneaux.', K([R(154, 96, 40, 69, 2), merlons(154, 96, 40, 3)], 'o')),
          S('Josué, un bras levé.', all(j3)),
          S('La bouche grande ouverte : il donne l’ordre.', face(j3, 'oh')),
          S('Une bulle : « Criez ! »', bub(64, 44, 58, 28, 58, 84), K(T(93, 64, 14, 'Criez !', 44), 'r')),
          S('Un prêtre sonne du cor.', all(p3)),
          S('Son cor, et le sol.', horn(p3), toot(p3), GROUND)]],
        ['Les soldats poussent un grand cri… et la muraille s’effondre ! Jéhovah a donné la ville à son peuple.', [
          S('Deux soldats, les bras levés.', all(a4), all(b4)),
          S('La bouche grande ouverte : ils crient.', face(a4, 'oh'), face(b4, 'oh')),
          S('Deux traits rouges : leur cri.', K([L(92, 96, 106, 88), L(94, 108, 110, 108)], 'r')),
          S('Ce qui reste du mur : un bord droit, puis un bord tout cassé.', K(L(118, 165, 118, 106, 130, 106, 136, 120, 146, 116, 150, 136, 162, 134, 166, 165), 'o')),
          S('Des pierres qui tombent : des carrés penchés.', K([Z(150, 84, 164, 78, 170, 92, 156, 98), Z(174, 108, 188, 104, 192, 118, 178, 122), Z(176, 62, 188, 64, 186, 76, 174, 74)], 'o')),
          S('De la poussière, et le sol.', K(cloud(180, 150, 30, 18), 'gris'), GROUND)]]]);
    })();

    /* ---------- Ruth ---------- */
    (function () {
      var ear = function (x) { return [L(x, 165, x, 130), E(x, 121, 3.6, 9)]; };
      var n1 = fig({ x: 56, y: 157, s: 0.8, robe: 1 });
      var n2 = fig({ x: 44, y: 157, s: 0.8, robe: 1, aR: [70, 80] }), r2 = fig({ x: 118, y: 157, s: 0.8, robe: 1, dir: -1, aL: [-70, -80] }), o2 = at({ x: 176, y: 146, s: 0.45 }, WALK);
      var r3 = fig({ x: 44, y: 155, s: 0.7, robe: 1, lean: 26, aL: [4, 0], aR: [14, 6] }), b3 = fig({ x: 172, y: 157, s: 0.75, robe: 1, dir: -1 });
      var n4 = fig({ x: 42, y: 157, s: 0.8, robe: 1, aL: [50, 90], aR: [60, 95] }), r4 = fig({ x: 138, y: 158, s: 0.7, robe: 1, dir: -1 }), b4 = fig({ x: 176, y: 158, s: 0.7, robe: 1, dir: -1 });
      var hb = n4.pts.hr;
      four('ruth', [
        ['Noémi vit au pays de Moab. Son mari et ses deux fils sont morts. Elle décide de rentrer chez elle, à Bethléem.', [
          S('Noémi, dans sa longue robe.', all(n1), hair(n1)),
          S('Une bouche à l’envers et une larme : elle a beaucoup de chagrin.', face(n1, 'triste'), tear(n1)),
          S('Un panneau : un poteau et une planche.', K([L(150, 82, 150, 165), R(112, 56, 78, 26, 3)], 'gris')),
          S('Écris dessus : BETHLÉEM. C’est chez elle.', T(151, 74, 11, 'BETHLÉEM', 66)),
          S('Une flèche : elle va repartir là-bas.', K(arrow(116, 36, 184, 36, 9), 'r')),
          S('Le sol.', GROUND)]],
        ['Ses deux belles-filles l’accompagnent. Orpa finit par repartir. Mais Ruth reste : « Là où tu iras j’irai. Ton peuple sera mon peuple, et ton Dieu, mon Dieu. »', [
          S('Noémi tend un bras.', all(n2), hair(n2)),
          S('Ruth, en face, lui tend le sien : elle ne la quitte pas.', all(r2), hair(r2)),
          S('Deux sourires.', face(n2), face(r2)),
          S('Une bulle pour Ruth.', bub(34, 10, 116, 44, 114, 66)),
          S('Écris dedans ce qu’elle dit.', K([T(92, 30, 13, 'Là où tu iras'), T(92, 47, 13, 'j’irai.')], 'r')),
          S('Au loin, toute petite, Orpa repart chez elle.', all(o2)),
          S('Le sol.', GROUND)]],
        ['À Bethléem, c’est la moisson. Ruth ramasse les épis d’orge laissés dans le champ de Boaz. Boaz a entendu tout ce qu’elle a fait pour Noémi : il est bon avec elle.', [
          S('Ruth se penche : une robe penchée, la tête, les bras qui tombent vers le sol.', all(r3), hair(r3)),
          S('Par terre, deux épis qu’elle ramasse.', K([E(88, 160, 7, 3), L(95, 160, 103, 160)], 'y'), K([E(110, 160, 7, 3), L(117, 160, 124, 160)], 'y')),
          S('L’orge qui pousse encore : un trait debout, un ovale en haut.', K([ear(132), ear(141), ear(150)], 'y')),
          S('Boaz, le maître du champ.', all(b3)),
          S('Deux yeux et une barbe.', beard(b3, 1)),
          S('Le soleil : un rond.', sun(30, 34, 11), N('Le sol.'), GROUND)]],
        ['Boaz épouse Ruth. Ils ont un fils, Obed. Noémi le prend dans ses bras : elle est de nouveau heureuse. Plus tard, Obed sera le grand-père du roi David.', [
          S('Noémi, les deux bras tendus devant elle.', all(n4), hair(n4)),
          S('Dans ses bras, un bébé emmailloté : un ovale et une petite tête.', K(E(hb[0] + 11, hb[1] - 5, 11, 6.5), 'b'), W(C(hb[0] + 26, hb[1] - 9, 5), 3)),
          S('Écris son nom : OBED.', K(T(hb[0] + 14, hb[1] + 22, 12, 'OBED'), 'b')),
          S('Ruth, avec ses longs cheveux.', all(r4), hair(r4)),
          S('Boaz, à côté d’elle.', all(b4)),
          S('Un sourire pour Noémi.', face(n4), N('Un sourire pour Ruth.'), face(r4), N('Deux yeux et une barbe pour Boaz.'), beard(b4, 1)),
          S('Un gros cœur, et le sol.', K(heart(98, 46, 13), 'r'), GROUND)]]]);
    })();

    /* ---------- Élie ---------- */
    (function () {
      var raven = function (x, y) { /* un corbeau qui vole vers la gauche, du pain dans le bec */
        return [[{ d: E(x, y, 11, 6), f: 1 }, D(x - 11, y - 4, 4.6), { d: Z(x + 9, y - 3, x + 21, y - 7, x + 20, y + 3), f: 1 }],
          [{ d: Z(x - 6, y - 4, x + 5, y - 22, x + 9, y - 3), f: 1 }, K(Z(x - 15, y - 6, x - 23, y - 2, x - 15, y), 'gris')],
          K(E(x - 27, y + 1, 5.5, 3.6), 'o')];
      };
      var e1 = fig({ x: 48, y: 157, s: 0.8, robe: 1, aR: [110, 160] }), a1 = fig({ x: 152, y: 131, s: 0.8, dir: -1, aL: [-62, 48], aR: [62, -48], lL: [-12, -4], lR: [12, 4] });
      var e2 = at({ x: 64, y: 145, s: 0.75 }, KNEEL);
      var e3 = fig({ x: 58, y: 157, s: 0.8, robe: 1, aR: [80, 120] }), v1 = raven(134, 86), v2 = raven(150, 48);
      var w4 = fig({ x: 62, y: 157, s: 0.8, robe: 1, aR: [75, 95] }), e4 = fig({ x: 150, y: 157, s: 0.8, robe: 1, dir: -1, aL: [-75, -95] }), hw = w4.pts.hr;
      four('elie', [
        ['Élie, le prophète de Jéhovah, va voir le roi Achab. Il lui annonce : il n’y aura ni rosée ni pluie pendant plusieurs années.', [
          S('Élie : une longue robe, la tête, un bras levé.', all(e1)),
          S('Deux yeux et une longue barbe.', beard(e1)),
          S('Le roi Achab, les mains sur les hanches.', all(a1)),
          S('Sa couronne.', K(crownOn(a1), 'y'), N('Des sourcils froncés, une bouche à l’envers : il n’est pas content.'), brows(a1), face(a1, 'triste')),
          S('Un nuage et trois gouttes de pluie.', K(cloud(102, 34, 60, 30), 'gris'), K([L(90, 56, 86, 66), L(103, 56, 99, 66), L(116, 56, 112, 66)], 'b')),
          S('Un grand trait rouge en travers : plus de pluie. Et le sol.', W(K(L(70, 72, 136, 12), 'r'), 5), GROUND)]],
        ['Jéhovah dit à Élie d’aller se cacher dans la vallée du Kerith. Là, Élie boit l’eau de la rivière.', [
          S('Élie est à genoux : le corps, la tête, les jambes posées par terre.', e2.body, e2.head, e2.legs),
          S('Ses deux mains devant sa bouche : il boit.', e2.arms, N('Deux yeux et une barbe.'), beard(e2, 1)),
          S('La rivière : deux rangées de petites vagues.', K([waves(152, 104, 4, 22), waves(170, 96, 4, 24)], 'b')),
          S('Écris son nom : KERITH.', K(T(150, 132, 12, 'KERITH', 60), 'b')),
          S('Derrière, une colline : il est bien caché.', K(Q(100, 112, 150, 56, 196, 100), 'gris')),
          S('Le sol.', L(8, 165, 100, 165))]],
        ['Jéhovah prend soin de lui. Tous les matins et tous les soirs, des corbeaux lui apportent du pain et de la viande.', [
          S('Élie, un bras tendu.', all(e3)),
          S('Deux yeux et une longue barbe.', beard(e3)),
          S('Un corbeau : un ovale tout noir, une tête ronde, une queue.', v1[0]),
          S('Son aile levée, en triangle, et son bec.', v1[1]),
          S('Dans son bec, un morceau de pain.', v1[2]),
          S('Un deuxième corbeau, plus haut : le corps, la tête, la queue.', v2[0], N('Son aile et son bec.'), v2[1], N('Son morceau de pain.'), v2[2]),
          S('Le soleil, pour le matin : un rond.', sun(22, 28, 9), N('La lune, pour le soir.'), moon(178, 84), N('Écris les deux mots : matin, soir.'), K([T(22, 62, 10, 'matin'), T(184, 126, 10, 'soir')], 'gris')),
          S('La rivière, et le sol.', K(waves(160, 108, 4, 22), 'b'), L(8, 165, 100, 165))]],
        ['La rivière finit par sécher. Jéhovah envoie Élie à Sarepta, chez une veuve très pauvre. Elle lui prépare un petit pain avec ce qui lui reste. Ensuite, sa jarre de farine et sa jarre d’huile ne se vident plus.', [
          S('La veuve tend le bras.', all(w4), hair(w4)),
          S('Dans sa main, un petit pain rond.', K(E(hw[0] + 7, hw[1] - 3, 8, 5), 'o')),
          S('Élie, en face, tend la main.', all(e4)),
          S('Un sourire pour elle.', face(w4), N('Deux yeux et une barbe pour lui.'), beard(e4)),
          S('Une grande jarre : la farine. Écris le mot.', K('M8 165 Q0 140 10 128 H26 Q36 140 28 165 Z', 'o'), K(T(20, 120, 10, 'farine'), 'gris')),
          S('Une petite jarre : l’huile. Écris le mot.', K('M178 165 Q173 150 180 143 H190 Q197 150 192 165 Z', 'o'), K(T(185, 134, 10, 'huile'), 'gris')),
          S('Le sol.', L(30, 165, 176, 165))]]]);
    })();

    /* ---------- Esther ---------- */
    (function () {
      var m1 = fig({ x: 54, y: 157, s: 0.8, robe: 1 }), e1 = fig({ x: 124, y: 157, s: 0.8, robe: 1 });
      var a2 = fig({ x: 44, y: 131, s: 0.8, aL: [-62, 48], aR: [62, -48], lL: [-12, -4], lR: [12, 4] });
      var s2 = fig({ x: 118, y: 139, s: 0.62, dir: -1, lean: -58, aL: [-6, 0], aR: [0, 0], lL: [-5, 0], lR: [5, 0] }), m2 = fig({ x: 160, y: 157, s: 0.8, robe: 1, dir: -1 });
      var k3 = fig({ x: 156, y: 120, s: 0.75, dir: -1, lL: [-90, 0], lR: [-84, 0], aL: [-80, -84], aR: [4, 0] }), kh = k3.pts.hl;
      var e3 = fig({ x: 56, y: 158, s: 0.7, robe: 1, aR: [110, 118] });
      var e4 = fig({ x: 42, y: 157, s: 0.8, robe: 1 }), j1 = at({ x: 112, y: 139, s: 0.62 }, UP), j2 = at({ x: 160, y: 159, s: 0.62, robe: 1 }, UP);
      four('esther', [
        ['Esther est une jeune Juive. Elle n’a plus ses parents : c’est son cousin Mardochée qui l’a élevée. Le roi Assuérus la choisit, et elle devient reine.', [
          S('Mardochée, son cousin.', all(m1)),
          S('Deux yeux et une barbe.', beard(m1, 1)),
          S('Esther, avec ses longs cheveux.', all(e1), hair(e1)),
          S('Un sourire.', face(e1)),
          S('Sa coiffure de reine : une couronne.', K(crownOn(e1), 'y')),
          S('Écris : REINE. Et le sol.', K(T(124, 44, 15, 'REINE'), 'v'), GROUND)]],
        ['Le roi donne beaucoup de pouvoir à un homme, Aman. Tout le monde s’incline devant lui, sauf Mardochée. Aman est furieux : il fait écrire une loi pour faire tuer tous les Juifs.', [
          S('Aman, les mains sur les hanches.', all(a2)),
          S('Des sourcils froncés, une bouche à l’envers : il est furieux.', brows(a2), face(a2, 'triste')),
          S('Un serviteur s’incline devant lui : le corps penché très bas.', all(s2)),
          S('Mardochée, lui, reste bien droit.', all(m2)),
          S('Deux yeux et une barbe.', beard(m2, 1)),
          S('En haut, la loi d’Aman : un rouleau et des lignes d’écriture.', K([R(84, 14, 60, 44, 3), L(94, 28, 134, 28), L(94, 38, 134, 38), L(94, 48, 120, 48)], 'gris')),
          S('Le sol.', GROUND)]],
        ['Aller voir le roi sans être appelée est interdit : on peut en mourir. Esther jeûne trois jours, puis elle y va quand même. Le roi lui tend son sceptre d’or : elle peut parler.', [
          S('Une estrade, et le trône : un grand dossier, un siège.', L(196, 136, 118, 136, 118, 165), K([L(175, 56, 175, 136), L(175, 124, 138, 124), L(138, 124, 138, 136)], 'o')),
          S('Le roi est assis : le corps, la tête, les jambes pliées, un bras tendu.', all(k3)),
          S('Sa couronne, deux yeux, une barbe.', K(crownOn(k3), 'y'), beard(k3, 1)),
          S('Dans sa main, le sceptre d’or : un trait et une boule au bout.', K([L(kh[0], kh[1], kh[0] - 22, kh[1] + 1), C(kh[0] - 25.5, kh[1] + 1, 3.5)], 'y')),
          S('Esther s’approche, le bras tendu vers le sceptre.', all(e3), hair(e3)),
          S('Sa couronne, et une bouche toute plate : elle est courageuse.', K(crownOn(e3), 'y'), face(e3, 'calme')),
          S('Le sol.', L(8, 165, 118, 165))]],
        ['Esther dit tout au roi : « Que l’on épargne mon peuple. » Le roi l’écoute. Aman est puni, et les Juifs sont sauvés. Leur joie est immense !', [
          S('Esther, la reine.', all(e4), hair(e4)),
          S('Sa couronne et un grand sourire.', K(crownOn(e4), 'y'), face(e4)),
          S('Un homme de son peuple, les bras levés.', all(j1)),
          S('Une femme, les bras levés aussi.', all(j2), hair(j2)),
          S('De grands sourires.', face(j1), face(j2)),
          S('Écris : SAUVÉS !', K(T(128, 44, 20, 'SAUVÉS !', 92), 'r')),
          S('Une note de musique : c’est la fête. Et le sol.', note(84, 92), GROUND)]]]);
    })();

    /* ---------- Jésus calme la tempête ---------- */
    (function () {
      var hull = function (x, y, w, h) { return K('M' + x + ' ' + y + ' H' + (x + w) + ' Q' + (x + w - 8) + ' ' + (y + h) + ' ' + (x + w * 0.8) + ' ' + (y + h) + ' H' + (x + w * 0.2) + ' Q' + (x + 8) + ' ' + (y + h) + ' ' + x + ' ' + y + ' Z', 'o'); };
      var mast = function (x, y, w) { var c = x + w / 2; return K([L(c, y, c, y - w * 0.75), Z(c + 4, y - w * 0.72, c + 4 + w * 0.3, y - w * 0.3, c + 4, y - w * 0.3)], 'o'); };
      var oh = function (x, y, r) { return [D(x - r * 0.4, y - r * 0.15, r * 0.14), D(x + r * 0.4, y - r * 0.15, r * 0.14), { d: C(x, y + r * 0.42, r * 0.22), sw: 2.2 }]; };
      var smile = function (x, y, r) { return [D(x - r * 0.4, y - r * 0.15, r * 0.14), D(x + r * 0.4, y - r * 0.15, r * 0.14), { d: Q(x - r * 0.4, y + r * 0.3, x, y + r * 0.68, x + r * 0.4, y + r * 0.3), sw: 2.2 }]; };
      var big = 'M6 182 q13 -16 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0';
      var splash = [Q(190, 122, 198, 96, 182, 84), Q(182, 84, 172, 88, 178, 98)];
      var js = lying(98, 113, 0.5), j3 = fig({ x: 66, y: 116, s: 0.6, robe: 1, aR: [100, 95] });
      four('tempete', [
        ['Le soir tombe. Jésus dit à ses disciples : « Passons de l’autre côté de la mer. » Ils partent en bateau.', [
          S('La coque du bateau : un long trait, arrondi en dessous.', hull(45, 132, 110, 28)),
          S('Le mât et la voile.', mast(45, 132, 110)),
          S('Quatre têtes qui dépassent : Jésus et ses disciples.', W([C(64, 123, 8), C(84, 123, 8), C(120, 123, 8), C(140, 123, 8)], 3.5)),
          S('Des yeux et un sourire pour les deux premiers.', smile(64, 123, 8), smile(84, 123, 8), N('Pareil pour les deux autres.'), smile(120, 123, 8), smile(140, 123, 8)),
          S('La lune et une étoile : c’est le soir.', moon(28, 20), K(star(168, 34, 7), 'y')),
          S('La mer, toute calme.', K(waves(172, 16, 7), 'b'))]],
        ['Un vent très violent se met à souffler. Les vagues s’écrasent sur le bateau, qui se remplit d’eau. Mais Jésus dort à l’arrière, sur l’oreiller.', [
          S('Le bateau, vu de près : une grande coque.', hull(14, 122, 172, 42)),
          S('À l’arrière, un oreiller.', K(R(44, 104, 17, 14, 5), 'gris')),
          S('Jésus est couché, la tête sur l’oreiller.', all(js)),
          S('Ses yeux sont fermés, et des z : il dort.', shut(js), K([T(80, 96, 11, 'z'), T(92, 86, 14, 'z'), T(106, 74, 17, 'z')], 'b')),
          S('À l’avant, un disciple lève les bras : une tête, deux traits.', W([C(150, 108, 10), L(141, 103, 133, 86), L(159, 103, 167, 86)], 4)),
          S('Ses yeux et sa bouche toute ronde : il a très peur.', oh(150, 108, 10)),
          S('Un gros nuage gris et un éclair.', K(cloud(128, 30, 120, 42), 'gris'), K('M38 14 L30 34 H40 L32 54', 'y')),
          S('Une vague qui retombe sur le bateau, et de grosses vagues en dessous.', K([splash, big], 'b'))]],
        ['Les disciples le réveillent : « Enseignant, nous allons mourir, et ça ne t’inquiète pas ? » Jésus se lève. Il parle sévèrement au vent et dit à la mer : « Silence ! Tais-toi ! »', [
          S('La coque du bateau.', hull(14, 122, 172, 42)),
          S('Jésus est debout, un bras tendu vers la mer.', all(j3)),
          S('Deux yeux et une barbe courte.', beard(j3, 1)),
          S('Une bulle.', bub(100, 12, 92, 44, 88, 64)),
          S('Écris dedans ce qu’il dit à la mer.', K([T(146, 31, 13, 'Silence !', 76), T(146, 48, 13, 'Tais-toi !', 76)], 'r')),
          S('Deux disciples : deux têtes rondes.', W([C(130, 111, 9), C(158, 111, 9)], 3.5), N('Leurs yeux et leurs bouches toutes rondes : ils ont peur.'), oh(130, 111, 9), oh(158, 111, 9)),
          S('Les vagues, encore très grosses.', K([splash, big], 'b'))]],
        ['Le vent tombe : il y a un grand calme. Les disciples se disent : « Qui est donc cet homme ? Même le vent et la mer lui obéissent ! »', [
          S('Le bateau : la coque, le mât, la voile.', hull(54, 128, 92, 24), mast(54, 128, 92)),
          S('Deux disciples : des têtes rondes.', W([C(74, 119, 8), C(128, 119, 8)], 3.5)),
          S('Des bouches toutes rondes : ils sont très étonnés.', oh(74, 119, 8), oh(128, 119, 8)),
          S('Un grand point d’interrogation : qui est donc cet homme ?', K(T(164, 96, 40, '?'), 'r')),
          S('La mer est toute plate : trois traits bien droits.', K([L(10, 164, 190, 164), L(30, 177, 170, 177), L(56, 190, 144, 190)], 'b')),
          S('La lune.', moon(26, 20))]]]);
    })();

    /* ---------- La fille de Jaïre ---------- */
    (function () {
      var a1 = at({ x: 58, y: 145, s: 0.75 }, KNEEL), j1 = fig({ x: 140, y: 157, s: 0.8, robe: 1, dir: -1 });
      var a2 = fig({ x: 44, y: 135, s: 0.72, aL: [-10, -4], aR: [10, 4] }), j2 = fig({ x: 130, y: 157, s: 0.8, robe: 1, dir: -1, aL: [-75, -80] });
      var j3 = fig({ x: 164, y: 157, s: 0.8, robe: 1, dir: -1, aL: [-70, -85] }), h3 = j3.pts.hl;
      var g4 = at({ x: 52, y: 142, s: 0.55 }, WALK), p4 = at({ x: 118, y: 139, s: 0.62 }, UP), q4 = at({ x: 164, y: 159, s: 0.62, robe: 1 }, UP);
      four('jaire', [
        ['Un homme, Jaïre, tombe aux pieds de Jésus. Il le supplie : « Ma petite fille est extrêmement malade. S’il te plaît, viens poser les mains sur elle. »', [
          S('Jaïre est à genoux : le corps, la tête, les jambes posées par terre.', a1.body, a1.head, a1.legs),
          S('Ses mains jointes : il supplie.', a1.arms),
          S('Une bouche à l’envers et une larme.', face(a1, 'triste'), tear(a1)),
          S('Jésus, debout devant lui.', all(j1)),
          S('Deux yeux et une barbe courte.', beard(j1, 1)),
          S('Une bulle pour Jaïre.', bub(6, 18, 108, 42, 66, 86)),
          S('Écris dedans ce qu’il dit. Et le sol.', K([T(60, 36, 11, 'Ma petite fille est', 94), T(60, 51, 11, 'extrêmement malade.', 94)], 'r'), GROUND)]],
        ['Jésus part avec lui. En chemin, on annonce à Jaïre : « Ta fille est morte ! » Mais Jésus lui dit : « N’aie pas peur. Exerce simplement la foi. »', [
          S('Jaïre, les bras qui pendent.', all(a2)),
          S('Une bouche à l’envers et une larme : on vient de lui annoncer que sa fille est morte.', face(a2, 'triste'), tear(a2)),
          S('Un petit nuage gris au-dessus de lui.', K(cloud(40, 50, 50, 24), 'gris')),
          S('Jésus tend la main vers lui.', all(j2)),
          S('Deux yeux et une barbe courte.', beard(j2, 1)),
          S('Une bulle pour Jésus.', bub(84, 10, 110, 46, 124, 66)),
          S('Écris dedans ce qu’il dit. Et le sol.', K([T(139, 29, 12, 'N’aie pas peur.', 82), T(139, 46, 10, 'Exerce simplement la foi.', 98)], 'r'), GROUND)]],
        ['Dans la maison, les gens pleurent. Jésus les fait sortir. Il prend la main de l’enfant et lui dit : « Petite fille, lève-toi ! »', [
          S('Un lit : un long trait, deux pieds, la tête du lit.', K([L(14, 150, 130, 150), L(22, 150, 22, 166), L(122, 150, 122, 166), L(14, 150, 14, 104)], 'o')),
          S('Un oreiller, et la tête de la petite fille, les yeux fermés.', R(20, 130, 40, 18, 8), C(44, 117, 13), W([Q(35, 114, 38.5, 118, 42, 114), Q(47, 114, 50.5, 118, 54, 114)], 3)),
          S('Une couverture, et son bras qui dépasse.', K('M62 150 V128 Q94 108 126 130 V150', 'b'), W(L(112, 121, h3[0] - 2, h3[1] + 1), 4)),
          S('Jésus lui prend la main.', all(j3)),
          S('Deux yeux et une barbe courte.', beard(j3, 1)),
          S('Une bulle.', bub(52, 12, 112, 44, 146, 68)),
          S('Écris dedans ce qu’il dit. Et le sol.', K([T(108, 31, 13, 'Petite fille,', 92), T(108, 48, 13, 'lève-toi !', 70)], 'r'), L(134, 165, 196, 165))]],
        ['Aussitôt, l’enfant se lève et se met à marcher. Elle a 12 ans. Ses parents sont transportés de joie. Jésus dit de lui donner à manger.', [
          S('La petite fille marche !', all(g4), hair(g4)),
          S('Un grand sourire.', face(g4)),
          S('Écris son âge.', K(T(52, 82, 15, '12 ans'), 'b')),
          S('Son papa, les bras levés.', all(p4)),
          S('Sa maman aussi, avec ses longs cheveux.', all(q4), hair(q4)),
          S('De grands sourires.', face(p4), face(q4)),
          S('Un gros cœur, et le sol.', K(heart(140, 60, 12), 'r'), GROUND)]]]);
    })();

    /* ---------- Zachée ---------- */
    (function () {
      var tree = function () { return [K([L(150, 165, 153, 56), L(170, 165, 167, 56)], 'o'), K(L(152, 100, 62, 100), 'o'), K(cloud(118, 30, 150, 46), 'g')]; };
      var c1 = fig({ x: 96, y: 133, s: 0.75 }), c2 = fig({ x: 130, y: 133, s: 0.75 }), c3 = fig({ x: 164, y: 133, s: 0.75 });
      var z1 = fig({ x: 50, y: 144, s: 0.5, aL: [-150, -165], aR: [150, 165] });
      var zt = fig({ x: 100, y: 98, s: 0.5, dir: -1, aL: [-12, 0], aR: [12, 0] });
      var j3 = fig({ x: 30, y: 158, s: 0.7, robe: 1, aR: [140, 150] });
      var p4 = fig({ x: 28, y: 139, s: 0.62, aR: [70, 95] }), z4 = fig({ x: 84, y: 144, s: 0.5, dir: -1, aL: [-80, -90] }), j4 = fig({ x: 118, y: 158, s: 0.7, robe: 1, dir: -1 });
      var t = tree(), t3 = tree();
      four('zachee', [
        ['Jésus traverse la ville de Jéricho. Zachée, un homme riche, veut le voir. Mais il est petit, et il y a trop de monde devant lui.', [
          S('La foule, vue de dos : un premier bonhomme, sans visage.', all(c1)),
          S('Un deuxième.', all(c2)),
          S('Un troisième. Ils cachent tout !', all(c3)),
          S('Derrière eux, Zachée, tout petit, les bras en l’air.', all(z1)),
          S('Sa bouche toute ronde, et un point d’interrogation : il ne voit rien.', face(z1, 'oh'), K(T(50, 92, 24, '?'), 'r')),
          S('Un sac de pièces à côté de lui : il est riche.', K(['M12 165 Q5 148 18 143 Q31 148 24 165 Z', L(13, 143, 23, 143)], 'y')),
          S('Le sol.', L(26, 165, 192, 165))]],
        ['Alors Zachée court en avant et grimpe dans un arbre, un sycomore : Jésus va passer par là.', [
          S('Le tronc d’un arbre : deux grands traits.', t[0]),
          S('Une grosse branche.', t[1]),
          S('Le feuillage : un grand nuage vert.', t[2]),
          S('Zachée est assis sur la branche : le corps, la tête, les jambes qui pendent.', zt.body, zt.head, zt.legs),
          S('Ses mains tiennent la branche. Un sourire : d’ici, il voit tout !', zt.arms, face(zt)),
          S('Une flèche : il a grimpé. Et le sol.', K(arrow(186, 150, 186, 100, 8), 'r'), L(8, 165, 150, 165))]],
        ['Jésus arrive, lève les yeux et lui dit : « Zachée, dépêche-toi de descendre, car aujourd’hui je dois m’arrêter chez toi. »', [
          S('L’arbre : le tronc, la branche, le feuillage.', t3[0], t3[1], t3[2]),
          S('Zachée, assis sur la branche.', all(zt)),
          S('Sa bouche toute ronde : il est surpris.', face(zt, 'oh')),
          S('En bas, Jésus : une longue robe, la tête, un bras levé vers Zachée.', all(j3)),
          S('Deux yeux et une barbe courte.', beard(j3, 1)),
          S('Une bulle, avec ce qu’il dit.', R(56, 126, 90, 34, 8), L(56, 134, 46, 122, 56, 146), K([T(101, 141, 10, 'Zachée, dépêche-toi', 80), T(101, 154, 10, 'de descendre', 52)], 'r')),
          S('Le sol.', L(8, 165, 150, 165))]],
        ['Zachée accueille Jésus chez lui avec joie. Et il change : il donne la moitié de ses biens aux pauvres, et il rend quatre fois plus à ceux qu’il a volés.', [
          S('La maison de Zachée : un carré, un toit, une porte.', K([R(140, 104, 50, 61, 2), L(134, 106, 165, 78, 196, 106)], 'o'), R(156, 130, 18, 35, 2)),
          S('Jésus est venu chez lui.', all(j4)),
          S('Deux yeux et une barbe courte.', beard(j4, 1)),
          S('Zachée tend le bras.', all(z4)),
          S('En face, un homme pauvre tend la main.', all(p4)),
          S('Entre eux, un sac de pièces : Zachée donne.', K(C(57, 127, 6), 'y')),
          S('Deux sourires.', face(z4), face(p4)),
          S('Écris : × 4. Il rend quatre fois plus. Et le sol.', K(T(84, 98, 18, '× 4'), 'r'), L(8, 165, 140, 165))]]]);
    })();
  })();

  /* Les histoires en cases : celle-ci est la liste que l'app affiche */
  window.DTF = window.DTF || {};
  window.DTF.STORIES = [
    { id: 'crea', n: 'La création', r: 'Genèse 1:1 – 2:3', tint: '#d6efc7', ids: ['crea-1', 'crea-2', 'crea-3', 'crea-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Qu’est-ce que je préfère dans tout ce que Jéhovah a créé ? »' },
    { id: 'noe', n: 'Noé et l’arche', r: 'Genèse, chapitres 6 à 9', tint: '#c9ecf2', ids: ['noe-1', 'noe-2', 'noe-3', 'noe-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Quelle promesse de Jéhovah me rend heureux ? »' },
    { id: 'joseph', n: 'Joseph et ses frères', r: 'Genèse, chapitres 37 à 45', tint: '#ffd9a8', ids: ['joseph-1', 'joseph-2', 'joseph-3', 'joseph-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « À qui est-ce que je peux pardonner ? »' },
    { id: 'mer', n: 'La traversée de la mer Rouge', r: 'Exode, chapitre 14', tint: '#cfe0ff', ids: ['mer-1', 'mer-2', 'mer-3', 'mer-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Quand est-ce que Jéhovah m’a aidé ? »' },
    { id: 'jericho', n: 'Les murs de Jéricho', r: 'Josué, chapitre 6', tint: '#ffe9a8', ids: ['jericho-1', 'jericho-2', 'jericho-3', 'jericho-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Quand est-ce que j’obéis à Jéhovah, même sans tout comprendre ? »' },
    { id: 'ruth', n: 'Ruth reste avec Noémi', r: 'Ruth, chapitres 1 à 4', tint: '#ffe27a', ids: ['ruth-1', 'ruth-2', 'ruth-3', 'ruth-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « À qui est-ce que je veux rester fidèle ? »' },
    { id: 'samuel', n: 'Jéhovah appelle Samuel', r: '1 Samuel, chapitre 3', tint: '#e3d5ff', ids: ['samuel-1', 'samuel-2', 'samuel-3', 'samuel-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Comment est-ce que j’écoute Jéhovah ? »' },
    { id: 'david', n: 'David et Goliath', r: '1 Samuel, chapitre 17', tint: '#ffc9b5', ids: ['david-1', 'david-2', 'david-3', 'david-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Et moi, qu’est-ce qui me fait peur ? Qui peut m’aider ? »' },
    { id: 'elie', n: 'Élie et les corbeaux', r: '1 Rois 17:1-16', tint: '#d9e2ef', ids: ['elie-1', 'elie-2', 'elie-3', 'elie-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Comment est-ce que Jéhovah prend soin de moi ? »' },
    { id: 'jonas', n: 'Jonas et le grand poisson', r: 'Jonas, chapitres 1 à 3', tint: '#bfe8dc', ids: ['jonas-1', 'jonas-2', 'jonas-3', 'jonas-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Qu’est-ce que Jéhovah me demande, que je trouve difficile ? »' },
    { id: 'daniel', n: 'Daniel et les lions', r: 'Daniel, chapitre 6', tint: '#ffe27a', ids: ['daniel-1', 'daniel-2', 'daniel-3', 'daniel-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Et moi, à quel moment est-ce que je prie ? »' },
    { id: 'esther', n: 'Esther, une reine courageuse', r: 'Esther, chapitres 2 à 8', tint: '#e3d5ff', ids: ['esther-1', 'esther-2', 'esther-3', 'esther-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Quand est-ce que j’ai besoin de courage pour parler ? »' },
    { id: 'tempete', n: 'Jésus calme la tempête', r: 'Marc 4:35-41', tint: '#cfe0ff', ids: ['tempete-1', 'tempete-2', 'tempete-3', 'tempete-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Qu’est-ce qui me fait peur ? Qui est plus fort que ça ? »' },
    { id: 'jaire', n: 'La fille de Jaïre', r: 'Marc 5:21-24, 35-43', tint: '#ffd0e4', ids: ['jaire-1', 'jaire-2', 'jaire-3', 'jaire-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Qui est-ce que j’aimerais revoir quand Jéhovah ressuscitera les morts ? »' },
    { id: 'samaritain', n: 'Le bon Samaritain', r: 'Luc 10:30-37', tint: '#d6efc7', ids: ['samaritain-1', 'samaritain-2', 'samaritain-3', 'samaritain-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Qui a besoin de mon aide cette semaine ? »' },
    { id: 'fils', n: 'Le fils qui revient', r: 'Luc 15:11-24', tint: '#ffd6e0', ids: ['fils-1', 'fils-2', 'fils-3', 'fils-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Comment est-ce que j’accueille quelqu’un qui regrette ? »' },
    { id: 'zachee', n: 'Zachée dans l’arbre', r: 'Luc 19:1-10', tint: '#bfe8dc', ids: ['zachee-1', 'zachee-2', 'zachee-3', 'zachee-4'],
      more: 'Ajoute un titre, relie les cases par des flèches, puis invente une cinquième case : « Qu’est-ce que je peux changer pour faire plaisir à Jéhovah ? »' }
  ];

  /* Les règles d'or, tirées des livres de sketchnote */
  var RULES = [
    ['Des idées, pas de l’art', 'Ton dessin n’a pas besoin d’être beau. Il doit juste dire quelque chose.'],
    ['Cinq formes suffisent', 'Point, trait, rond, carré, triangle. Tout se dessine avec ça.'],
    ['Un dessin et un mot', 'Un sketchnote, c’est toujours les deux ensemble.'],
    ['Le détail qui fait reconnaître', 'Avant de dessiner, cherche le détail qui dit tout : le bâton de Moïse, la fronde de David.'],
    ['Simple', 'Garde ce qui dit l’idée, enlève le reste. Un dessin simple dit la même chose qu’un dessin soigné, plus vite.'],
    ['Trois essais', 'Le premier est un brouillon, le deuxième est mieux, le troisième est le bon. C’est normal.'],
    ['Le mot d’abord, le cadre ensuite', 'Sinon le mot ne rentre pas dans le cadre.'],
    ['Trois tailles de lettres', 'Grandes majuscules pour le titre, petites majuscules pour les idées, minuscules pour les détails. Et jamais à toute vitesse.'],
    ['Peu de couleurs', 'Du noir, une couleur, parfois deux. Trop de couleurs, et on ne voit plus ce qui compte.'],
    ['La page avant le dessin', 'Une page bien rangée avec des dessins maladroits vaut mieux que de beaux dessins en désordre.'],
    ['Un seul waouh par page', 'Ombre, petits traits qui brillent, couleur vive : c’est pour UNE chose importante. Partout, ça ne veut plus rien dire.'],
    ['À ta façon', 'Deux personnes ne font jamais le même sketchnote. Le tien est le bon.'],
    ['Sois gentil avec toi', 'Tu rateras des choses, tout le monde en rate. Ce sont des expériences, pas des devoirs.'],
    ['Pas de visage ? C’est permis', 'Un bonhomme sans visage va plus vite, et il suffit pour une foule. Pour dire qui c’est, ajoute un détail ou écris son nom dessous.'],
    ['Relis ta page', 'Quand tu as fini, pose-toi trois questions. Est-ce que je retrouve l’idée principale ? Est-ce que j’arrive à tout relire ? Est-ce que mon œil sait par où commencer ? Aucune note à donner : juste une chose à essayer la prochaine fois.'],
    ['Un dessin, plusieurs idées', 'Le même petit dessin peut dire plusieurs choses. Une lampe : une idée, la lumière, ou la Parole de Dieu qui éclaire le chemin (Psaume 119:105). Une montagne : un effort, un but, un endroit haut. C’est le mot écrit à côté qui dit laquelle. Avec peu de dessins, tu peux donc dire beaucoup.']
  ];

  /* Conseils pour dessiner pendant qu'on écoute un discours */
  var LIVE = [
    ['Prépare ta page avant', 'Écris le titre, la date et le nom de l’orateur avant que ça commence.'],
    ['Choisis ton modèle de page', 'En ligne, en étoile, en chemin… Décide avant d’écouter.'],
    ['Écoute ce qui est répété', 'Ce que l’orateur redit plusieurs fois, c’est l’important.'],
    ['Plante un piquet', 'Pas le temps ? Note juste un mot ou un petit dessin, laisse de la place, tu compléteras après.'],
    ['Garde une place pour les versets', 'Ce qui doit être exact (un verset, un nom), laisse un cadre vide et remplis-le ensuite.'],
    ['Dix à vingt idées, pas plus', 'Tu n’es pas un magnétophone. Garde l’essentiel.'],
    ['Repère le plan', 'Beaucoup de discours ont trois points, ou plusieurs histoires qui se rejoignent à la fin. Si tu le repères, ta page se range toute seule.'],
    ['Garde une idée en tête', 'Pendant que tu finis un dessin, retiens l’idée suivante dans ta tête. Ça s’apprend, comme un jeu de mémoire.'],
    ['Ajoute ce que ça te dit', 'Un petit « pour moi : … » dans un coin. Ta page n’a pas à être neutre.'],
    ['Surveille l’heure', 'À la moitié du discours, tu devrais être à la moitié de ta page.'],
    ['Commence petit', 'Les premières fois, garde juste un quart de ta page pour les dessins. Le reste, écris comme d’habitude.'],
    ['La couleur, c’est après', 'Pendant le discours : un seul feutre. Les couleurs et les ombres viennent à la fin.'],
    ['Une erreur ? Transforme-la', 'Couvre-la d’une forme, ou barre-la et continue. Les notes brouillonnes sont permises.']
  ];
  /* Formes de départ pour le jeu « forme mystère » */
  /* ================= UN EXERCICE « À TOI » POUR CHAQUE LEÇON =================
     Même recette partout : un exemple résolu, pas à pas, puis des mots à dessiner seul.
     Passages relus sur wol.jw.org : Actes 9:36-39 ; 16:14 ; Jérémie 36:4 ; Juges 4:4, 5 ;
     1 Jean 4:8 ; 1 Rois 18:38 ; Matthieu 5:15 ; 13:33, 44-48. */
  (function () {
    function todo(words, t) {
      var p = [K(T(160, 92, 13, 'À TOI'), 'r')];
      words.forEach(function (w, i) { p.push(K(D(122, 108 + i * 18, 2.6), 'r'), T(162, 113 + i * 18, 12, w)); });
      return S(t || 'À toi ! Choisis un de ces mots, ou un autre, et dessine-le sur ta feuille.', p);
    }
    function ex(id, n, cat, k, tip, steps) { add({ id: id, n: n, cat: cat, ex: 1, k: 'à toi exercice inventer s’entraîner ' + k, tip: tip, steps: steps }); }
    function word(w, s) { return K(T(60, 24, s || 15, w), 'r'); }
    var GROUND = L(8, 165, 112, 165);

    /* Leçon 1 */
    ex('a-toi-formes', 'À toi : avec les cinq formes', 'base', 'formes carré triangle rond maison camion bateau fusée robot',
      'Avant de dessiner, regarde l’objet et demande-toi : quelles formes est-ce que je vois ? Tout le reste vient après.', [
        S('Choisis un objet. Par exemple : une maison. Écris le mot.', word('MAISON')),
        S('Quelle est la plus grande forme ? Un carré : les murs.', R(30, 92, 60, 60, 2)),
        S('Au-dessus, un triangle : le toit.', Z(22, 92, 60, 54, 98, 92)),
        S('Un rectangle : la porte.', R(52, 122, 16, 30, 1)),
        S('Un rond : la fenêtre.', W(C(78, 108, 6), 3.5)),
        S('Un point : la poignée. Cinq formes, une maison !', D(64, 138, 2.4)),
        todo(['CAMION', 'BATEAU', 'FUSÉE', 'ROBOT'])]);

    /* Leçon 2 */
    ex('a-toi-objets', 'À toi : un objet en dix traits', 'objet', 'objet cartable sac tasse vélo lit chaise peu de traits',
      'Compte tes traits. Si tu dépasses dix, enlève un détail : le dessin se comprend souvent encore.', [
        S('Choisis un objet de ta journée. Par exemple : ton cartable. Écris le mot.', word('CARTABLE', 14)),
        S('La grande forme d’abord : un rectangle aux coins ronds.', R(28, 70, 64, 74, 10)),
        S('La poignée : un petit pont.', 'M48 70 Q60 46 72 70'),
        S('Le rabat : un trait en travers.', L(28, 98, 92, 98)),
        S('Une poche, devant.', R(44, 110, 32, 22, 3)),
        S('Le fermoir : un point. Six traits, et on le reconnaît.', K(D(60, 98, 3.2), 'o')),
        todo(['TASSE', 'VÉLO', 'LIT', 'CHAISE'])]);

    /* Leçon 3 */
    (function () {
      var a = fig({ x: 28, y: 123, s: 1 }), b = fig({ x: 66, y: 131.4, s: 0.8 }), c = fig({ x: 98, y: 141.9, s: 0.55, aL: [-150, -170], aR: [150, 170] });
      ex('a-toi-famille', 'À toi : dessine un groupe', 'perso', 'famille groupe amis classe plusieurs bonshommes taille différence',
        'Garde le même bonhomme pour tout le monde. Change une seule chose par personne : la taille, les cheveux ou un objet.', [
          S('Dessine une famille. Écris le mot.', word('FAMILLE', 14)),
          S('Le plus grand, d’abord.', a.body, a.head, a.legs, a.arms),
          S('À côté, quelqu’un d’un peu plus petit.', b.body, b.head, b.legs, b.arms),
          S('Sa différence : de longs cheveux.', hair(b)),
          S('Puis le plus petit. Sa différence : il lève les bras.', c.body, c.head, c.legs, c.arms),
          S('Un sourire pour chacun.', face(a), N('Le deuxième.'), face(b), N('Le troisième.'), face(c)),
          S('Le sol : ils sont ensemble.', GROUND),
          todo(['TES AMIS', 'TA CLASSE', 'UNE ÉQUIPE'], 'À toi ! Dessine un de ces groupes. Une seule différence par personne.')]);
    })();

    /* Leçon 5 */
    (function () {
      var f = fig({ x: 56, y: 123, lean: 16, aL: [14, 8], aR: [24, 14] });
      ex('a-toi-corps', 'À toi : sans visage', 'action', 'corps émotion sans visage fatigué fier timide pressé curieux posture',
        'N’ajoute pas de visage : c’est le dos, les bras et la tête qui doivent parler. Si on ne devine pas, exagère.', [
          S('Choisis une émotion. Par exemple : fatigué. Écris le mot.', word('FATIGUÉ', 14)),
          S('Ce qui tombe dit la fatigue. Le dos, d’abord : il penche.', f.body),
          S('La tête, au bout : elle penche aussi.', f.head),
          S('Les jambes.', f.legs),
          S('Les bras pendent, tout mous.', f.arms),
          S('Le sol. Pas de visage, et pourtant on comprend.', GROUND),
          todo(['FIER', 'TIMIDE', 'PRESSÉ', 'CURIEUX'])]);
    })();

    /* Leçon 6 */
    (function () {
      var f = fig({ x: 54, y: 123, aL: [-25, -10], aR: [40, 150] }), h = f.pts.hr;
      ex('a-toi-gestes', 'À toi : un geste, un objet', 'action', 'geste objet boire écrire cuisiner balayer téléphoner quotidien',
        'Demande-toi : quel objet tient-il, et où est sa main ? Ces deux réponses suffisent presque toujours.', [
          S('Choisis un geste de ta journée. Par exemple : boire. Écris le mot.', word('BOIRE')),
          S('Un bonhomme tout simple.', f.body, f.head, f.legs),
          S('Où est sa main ? Près de la bouche : le bras se plie.', f.arms),
          S('Quel objet tient-il ? Un verre.', K('M' + (h[0] - 2) + ' ' + (h[1] - 12) + ' h12 l-2 14 h-8 Z', 'b')),
          S('Le sol.', GROUND),
          todo(['ÉCRIRE', 'CUISINER', 'BALAYER', 'SE LAVER'])]);
    })();

    /* Leçon 7 */
    ex('a-toi-visages', 'À toi : invente une émotion', 'emo', 'visage émotion sourcils bouche fier jaloux gêné soulagé étonné',
      'Commence toujours par les sourcils et la bouche : ce sont eux qui disent l’émotion. Les yeux viennent après.', [
        S('Choisis une émotion qui n’est pas dans la leçon. Par exemple : fier. Écris le mot.', word('FIER')),
        S('Un rond : le visage.', C(60, 94, 40)),
        S('Les sourcils : montent-ils ou descendent-ils ? Ici, ils montent.', W([Q(36, 74, 45, 64, 54, 71), Q(66, 71, 75, 64, 84, 74)], 4)),
        S('La bouche : monte-t-elle ou descend-elle ? Un grand sourire.', W(Q(42, 106, 60, 126, 78, 106), 4)),
        S('Les yeux, pour finir : fermés, tout contents.', W([Q(39, 88, 45, 94, 51, 88), Q(69, 88, 75, 94, 81, 88)], 4)),
        todo(['JALOUX', 'GÊNÉ', 'SOULAGÉ', 'ÉTONNÉ'])]);

    /* Leçon 8 */
    (function () {
      var f = fig({ x: 36, y: 152, s: 0.85, robe: 1, aL: [-20, -8], aR: [55, 95] }), h = f.pts.hr, x = h[0] + 14, y = h[1] - 2;
      ex('a-toi-detail', 'À toi : trouve le détail', 'perso', 'détail reconnaître personnage dorcas tabita vêtements baruch lydie zachée déborah',
        'Relis le récit et cherche un objet, un métier ou un lieu qui n’appartient qu’à ce personnage.', [
          S('Choisis un personnage. Par exemple : Dorcas. Écris son nom.', word('DORCAS', 14)),
          S('Un personnage en robe.', f.body, f.head, f.legs),
          S('De longs cheveux et un sourire.', hair(f), face(f)),
          S('Quel détail la fait reconnaître ? Elle faisait des vêtements pour les autres. Ses bras, d’abord.', f.arms),
          S('Dans sa main, un vêtement : un grand T.', W(K('M' + (x - 10) + ' ' + (y - 10) + ' h20 l6 8 l-5 4 l-4 -4 v20 h-14 v-20 l-4 4 l-5 -4 Z', 'b'), 4)),
          S('Le sol.', GROUND),
          todo(['BARUCH', 'LYDIE', 'ZACHÉE', 'DÉBORAH'], 'À toi ! Quel détail ferait reconnaître chacun d’eux ? Cherche dans ta Bible, puis dessine.')] );
    })();

    /* Leçon 9 */
    ex('a-toi-fleches', 'À toi : relie trois mots', 'outil', 'flèches cadre relier mots ordre important semer arroser récolter',
      'Une flèche dit « et ensuite » ou « donc ». Un cadre dit « regarde ici ». N’encadre qu’un seul mot par page.', [
        S('Écris trois mots, l’un sous l’autre. Le premier.', T(60, 36, 14, 'LIRE')),
        S('Le deuxième, plus bas.', T(60, 88, 14, 'RÉFLÉCHIR')),
        S('Le troisième.', T(60, 142, 14, 'AGIR')),
        S('Une flèche du premier au deuxième : « et ensuite ».', W(arrow(60, 46, 60, 68, 7), 3.5)),
        S('Une autre, du deuxième au troisième.', W(arrow(60, 98, 60, 120, 7), 3.5)),
        S('Un cadre autour du plus important.', K(R(26, 124, 68, 28, 6), 'r')),
        todo(['SEMER', 'ARROSER', 'RÉCOLTER'], 'À toi ! Écris ces trois mots, relie-les par des flèches et encadre le plus important.')]);

    /* Leçon 10 */
    ex('a-toi-deco', 'À toi : décore un titre', 'outil', 'bannière séparateur puces titre décorer psaume',
      'La déco vient en dernier, et il en faut peu : une bannière et un séparateur suffisent pour une page.', [
        S('Écris un titre. Par exemple : Psaume 23.', T(62, 62, 13, 'PSAUME 23')),
        S('Autour, une bannière : un rectangle.', R(22, 44, 80, 28, 2)),
        S('Ses deux bouts, en pointe.', L(22, 50, 10, 50, 17, 61, 10, 72, 22, 72), N('L’autre bout.'), L(102, 50, 114, 50, 107, 61, 114, 72, 102, 72)),
        S('Dessous, un séparateur : une vague.', K('M14 96 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0 t16 0', 'b')),
        S('Deux puces, pour deux idées.', K([D(22, 120, 3.4), D(22, 142, 3.4)], 'r'), N('Un trait après chaque puce : la place des mots.'), K([L(34, 120, 100, 120), L(34, 142, 84, 142)], 'gris')),
        todo(['TON PRÉNOM', 'GENÈSE 1', 'MERCI', 'LUNDI'], 'À toi ! Choisis un de ces titres, ou un autre : une bannière, un séparateur, deux puces.')]);

    /* Leçon 11 */
    ex('a-toi-lettres', 'À toi : le mot important en gros', 'outil', 'lettres gros mot important verset dieu est amour taille',
      'Lis la phrase à voix haute. Le mot sur lequel ta voix appuie, c’est celui qu’on écrit en gros.', [
        S('Choisis une courte phrase. Par exemple : « Dieu est amour ». Quel est le mot le plus important ?', K(T(60, 28, 11, '« Dieu est amour »'), 'gris')),
        S('Les petits mots, en petit.', T(60, 70, 14, 'Dieu est')),
        S('Le mot important, en très gros.', T(60, 108, 30, 'AMOUR')),
        S('D’où vient la phrase, en tout petit.', T(60, 128, 10, '1 Jean 4:8')),
        S('Une couleur vive sous le grand mot.', K(L(22, 116, 98, 116), 'r')),
        todo(['TON VERSET', 'UN TITRE', 'TON PRÉNOM'], 'À toi ! Écris une phrase : le mot important en très gros, le reste en petit.')]);

    /* Leçon 12 */
    ex('a-toi-ressortir', 'À toi : fais ressortir', 'outil', 'ombre grise couleur vive waouh ressortir cadre merci finir',
      'Dessine tout en noir d’abord. L’ombre, la couleur et les éclats se font à la fin, quand la page est finie.', [
        S('Fais un dessin tout simple, en noir. Par exemple : un mot dans un cadre.', R(18, 66, 84, 40, 5), N('Le mot, dedans.'), T(60, 92, 16, 'MERCI')),
        S('Premier geste : une ombre grise, en bas et à droite du cadre.', W(K('M26 111 H107 V74', 'gris'), 6)),
        S('Deuxième geste : une seule couleur vive, sous le mot.', K(L(34, 98, 86, 98), 'r')),
        S('Troisième geste : des petits éclats dans un coin. Waouh !', K(rays(102, 66, 8, 18, [0, 45, 90]), 'y')),
        todo(['UNE BULLE', 'UN TITRE', 'UN CŒUR', 'UN SOLEIL'], 'À toi ! Dessine un de ces sujets en noir, puis fais les trois gestes.')]);

    /* Leçon 13 */
    ex('a-toi-idee', 'À toi : une image pour une idée', 'idee', 'idée image patience plante pousser bonté joie fidélité humilité qualité',
      'Demande-toi : « À quoi ça ressemble dans la vraie vie ? » La première image qui te vient est souvent la bonne.', [
        S('Choisis une qualité. Par exemple : la patience. Écris le mot.', word('PATIENCE', 14)),
        S('À quoi fait-elle penser ? À une plante : elle pousse lentement. Le sol.', K(L(8, 150, 112, 150), 'o')),
        S('D’abord, une graine.', K({ d: C(22, 144, 4), f: 1 }, 'o')),
        S('Puis une petite pousse.', K([L(58, 150, 58, 130), 'M58 140 Q66 130 72 138 Q66 146 58 140'], 'g')),
        S('Et, bien plus tard, une fleur.', K([L(98, 150, 98, 98), 'M98 134 Q88 124 82 132 Q88 140 98 134', 'M98 120 Q108 110 114 118 Q108 126 98 120'], 'g'), N('Sa fleur : un rond.'), K(C(98, 88, 10), 'r')),
        S('Deux flèches : il faut du temps.', W(K([arrow(32, 138, 46, 138, 5), arrow(72, 138, 86, 138, 5)], 'gris'), 3)),
        todo(['BONTÉ', 'JOIE', 'FIDÉLITÉ', 'HUMILITÉ'], 'À toi ! Choisis une de ces qualités. Quelle image y fait penser ? Dessine la tienne.')]);

    /* Leçon 14 */
    ex('a-toi-objet', 'À toi : un objet qui parle', 'objet', 'objet symbole idée protéger parapluie grandir choisir attendre partager',
      'Cherche un objet que tout le monde connaît. S’il faut l’expliquer longtemps, choisis-en un autre.', [
        S('Choisis un verbe. Par exemple : protéger. Écris le mot.', word('PROTÉGER', 14)),
        S('Quel objet protège ? Un parapluie. Sa toile : un demi-rond.', K('M14 104 A46 46 0 0 1 106 104 Z', 'r')),
        S('Son manche, avec une petite canne au bout.', 'M60 104 V146 Q60 156 50 154'),
        S('La pluie tombe dessus, pas dessous.', W(K([L(22, 44, 19, 54), L(46, 40, 43, 50), L(72, 40, 69, 50), L(98, 44, 95, 54)], 'b'), 3.5)),
        todo(['GRANDIR', 'CHOISIR', 'ATTENDRE', 'PARTAGER'], 'À toi ! Quel objet pourrait dire chacun de ces mots ? Dessine-le et écris le mot à côté.')]);

    /* Leçon 15 */
    ex('a-toi-recit', 'À toi : le moment le plus fort', 'recit', 'récit moment fort élie carmel feu autel samson gédéon ruth pierre choisir',
      'Raconte le récit à voix haute. Le moment où ta voix change, c’est celui qu’il faut dessiner.', [
        S('Choisis un récit. Par exemple : Élie au mont Carmel. Écris le titre.', word('ÉLIE AU CARMEL', 11)),
        S('Quel est le moment le plus fort ? Le feu tombe sur l’autel. L’autel : un tas de pierres.', R(34, 124, 52, 40, 3), N('Ses pierres : des traits.'), W([L(34, 144, 86, 144), L(52, 124, 52, 144), L(70, 144, 70, 164)], 3)),
        S('Du bois, posé dessus.', K([L(36, 120, 84, 120), L(40, 114, 80, 114)], 'o')),
        S('Le feu tombe du ciel : un grand zigzag.', K(L(60, 34, 48, 62, 66, 66, 54, 96), 'o'), N('Des flammes sur le bois.'), K('M44 112 Q38 94 50 84 Q52 96 58 90 Q66 100 60 112 Q72 100 70 90 Q82 100 76 112', 'o')),
        S('Le sol. Un seul dessin, et tout le récit revient.', GROUND),
        todo(['SAMSON', 'GÉDÉON', 'RUTH', 'PIERRE'], 'À toi ! Choisis un de ces récits, ou un autre. Dessine seulement son moment le plus fort.')]);

    /* Leçon 16 */
    ex('a-toi-ranger', 'À toi : choisis ta forme de page', 'page', 'page ranger forme chemin journée organiser choisir modèle',
      'Des choses qui se suivent : un chemin ou une ligne. Des choses de même importance : des cases ou une étoile.', [
        S('Tu veux noter ta journée. Quelle forme choisir ? Ta feuille, d’abord.', R(18, 14, 84, 150, 3)),
        S('Le titre, en haut.', K(T(60, 34, 11, 'MA JOURNÉE'), 'r')),
        S('Une journée, ça se suit : un chemin.', K('M36 54 H84 Q96 54 96 68 Q96 82 84 82 H36 Q24 82 24 96 Q24 110 36 110 H84 Q96 110 96 124 Q96 138 84 138 H36', 'gris')),
        S('Quatre arrêts sur le chemin : matin, midi, après-midi, soir.', C(40, 54, 6), C(80, 82, 6), C(40, 110, 6), C(80, 138, 6)),
        todo(['UN RÉCIT', 'TES AMIS', 'UNE RECETTE'], 'À toi ! Pour chacun de ces sujets, choisis une forme de page et dessine-la.')]);

    /* Leçon 17 */
    ex('a-toi-animal', 'À toi : dessine un animal', 'objet', 'animal chat chien oiseau vache éléphant ovale tête détail',
      'Trois questions : quelle forme a le corps ? Où est la tête ? Quel est le détail que lui seul possède ?', [
        S('Choisis un animal. Par exemple : un chat. Écris le mot.', word('CHAT')),
        S('Le corps : un ovale couché.', E(52, 132, 34, 20)),
        S('La tête : un rond.', C(92, 104, 16)),
        S('Le détail qui fait le chat : deux oreilles pointues.', L(80, 94, 80, 78, 90, 89), N('L’autre oreille.'), L(95, 88, 106, 79, 105, 96)),
        S('Sa longue queue, en l’air.', 'M20 126 Q4 104 16 84'),
        S('Quatre pattes.', L(34, 149, 34, 164), L(46, 151, 46, 164), L(62, 151, 62, 164), L(74, 148, 74, 164)),
        S('Deux yeux et des moustaches.', D(86, 102, 2.2), D(98, 102, 2.2), N('Les moustaches.'), W([L(104, 108, 116, 105), L(104, 112, 116, 114)], 2.5)),
        todo(['CHIEN', 'OISEAU', 'VACHE', 'ÉLÉPHANT'])]);

    /* Leçon 18 */
    ex('a-toi-objets-bible', 'À toi : un objet du récit', 'objet', 'objet bible jarre cruche panier fronde filet sandale récit',
      'Quand tu lis un récit, repère les objets : ce sont eux qui te diront quoi dessiner.', [
        S('Choisis un objet d’un récit. Par exemple : une jarre. Écris le mot.', word('JARRE')),
        S('Le ventre de la jarre : large au milieu.', K('M48 84 Q16 116 44 158 H76 Q104 116 72 84', 'o')),
        S('Le col, en haut : un petit rectangle.', K(R(46, 70, 28, 14, 3), 'o')),
        S('Deux anses, de chaque côté.', K(['M46 90 Q24 88 32 108', 'M74 90 Q96 88 88 108'], 'o')),
        S('Une bande décorée : deux traits.', K([L(31, 124, 89, 124), L(32, 132, 88, 132)], 'o')),
        todo(['PANIER', 'FRONDE', 'FILET', 'SANDALE'])]);

    /* Leçon 19 */
    (function () {
      var f = fig({ x: 36, y: 152, s: 0.8, robe: 1, aL: [-20, -8], aR: [70, 110] });
      add({ id: 'a-toi-parabole', n: 'À toi : une image de Jésus', cat: 'recit', ex: 1, r: 'Matthieu 13:45, 46',
        k: 'à toi exercice parabole image perle marchand trésor caché filet levain lampe royaume',
        tip: 'Une parabole, c’est déjà une image. Cherche l’objet au centre de l’histoire et dessine-le en grand.',
        steps: [
          S('Choisis une image de Jésus. Par exemple : la perle de grande valeur. Écris le titre.', word('LA PERLE', 14)),
          S('L’objet au centre de l’histoire : une perle. Un rond.', C(94, 86, 13), N('Un petit reflet, dedans.'), W(K(Q(87, 84, 88, 78, 94, 78), 'b'), 3)),
          S('Elle brille : trois petits éclats.', K(rays(100, 76, 12, 21, [0, 45, 90]), 'y')),
          S('Le marchand qui la trouve : une longue robe et la tête.', f.body, f.head, f.legs),
          S('Il tend le bras vers elle.', f.arms),
          S('Il est très heureux.', face(f)),
          S('Le sol.', GROUND),
          todo(['LE TRÉSOR', 'LE FILET', 'LE LEVAIN', 'LA LAMPE'], 'À toi ! Lis une de ces images dans Matthieu 13:33, 44, 47 ou 5:15, puis dessine-la.')] });
    })();

    /* Leçon 20 */
    ex('a-toi-histoire', 'À toi : découpe une histoire', 'recit', 'histoire quatre cases découper début problème aide fin bande dessinée gédéon rahab naaman pierre',
      'Quatre questions, toujours les mêmes : qui et où ? Quel est le problème ? Qui apporte l’aide ? Comment ça finit ?', [
        S('Plie ta feuille en quatre : quatre cases.', R(10, 16, 104, 144, 3), N('Un trait debout, un trait couché.'), W([L(62, 16, 62, 160), L(10, 88, 114, 88)], 3.5)),
        S('Numérote les cases.', K([T(20, 34, 13, '1'), T(72, 34, 13, '2'), T(20, 106, 13, '3'), T(72, 106, 13, '4')], 'r')),
        S('Case 1 : qui, et où ?', T(36, 62, 11, 'qui ?')),
        S('Case 2 : quel est le problème ?', T(88, 62, 10, 'problème')),
        S('Case 3 : d’où vient l’aide ?', T(36, 134, 11, 'l’aide')),
        S('Case 4 : comment ça finit ?', T(88, 134, 11, 'la fin')),
        todo(['GÉDÉON', 'RAHAB', 'NAAMAN', 'PIERRE'], 'À toi ! Choisis un de ces récits, ou un autre, et dessine ses quatre moments.')]);

    /* Leçon 21 */
    ex('a-toi-journee', 'À toi : ta journée en trois cases', 'idee', 'journée trois cases bon moment difficile aide vie quotidien semaine école',
      'Tu n’as pas besoin de montrer ce dessin. Il est pour toi : il t’aide à voir ce qui t’a fait du bien.', [
        S('Trois cases, côte à côte.', R(8, 50, 34, 44, 3), R(46, 50, 34, 44, 3), R(84, 50, 34, 44, 3)),
        S('Case 1, un bon moment : un soleil.', K(C(25, 72, 7), 'y'), N('Ses rayons.'), W(K(rays(25, 72, 10, 15, [0, 60, 120, 180, -60, -120]), 'y'), 3)),
        S('Case 2, un moment difficile : un nuage.', W(K(cloud(63, 68, 24, 14), 'gris'), 3.5), N('Et la pluie.'), W(K([L(56, 78, 54, 85), L(63, 78, 61, 85), L(70, 78, 68, 85)], 'b'), 3)),
        S('Case 3, ce qui t’a aidé : un cœur.', K(heart(101, 72, 9), 'r')),
        S('Un mot sous chaque case.', T(25, 108, 9, 'bien'), T(63, 108, 9, 'dur'), T(101, 108, 9, 'aidé')),
        todo(['AUJOURD’HUI', 'TA SEMAINE', 'À L’ÉCOLE'], 'À toi ! Dessine tes trois cases : un bon moment, un moment difficile, et ce qui t’a aidé.')]);
  })();

  var SEEDS = [
    { n: 'une spirale', p: ['M100 100 a8 8 0 1 1 8 -8 a18 18 0 1 1 -26 10 a30 30 0 1 1 48 -20 a42 42 0 1 1 -66 30'] },
    { n: 'trois traits penchés', p: [L(50, 150, 80, 50), L(90, 150, 120, 50), L(130, 150, 160, 50)] },
    { n: 'deux triangles qui se touchent', p: [Z(50, 50, 150, 50, 100, 100), Z(50, 150, 150, 150, 100, 100)] },
    { n: 'un croissant', p: ['M92 40 A46 46 0 1 0 140 128 A36 36 0 1 1 92 40 Z'] },
    { n: 'quatre points', p: [D(60, 60, 6), D(140, 60, 6), D(60, 140, 6), D(140, 140, 6)] },
    { n: 'un zigzag', p: [L(30, 60, 65, 140, 100, 60, 135, 140, 170, 60)] },
    { n: 'un rond', p: [C(100, 100, 50)] },
    { n: 'un carré', p: [R(50, 50, 100, 100, 4)] },
    { n: 'un triangle', p: [Z(100, 45, 155, 150, 45, 150)] },
    { n: 'un ovale', p: [E(100, 100, 60, 36)] },
    { n: 'une vague', p: ['M30 100 q17.5 -40 35 0 t35 0 t35 0 t35 0'] },
    { n: 'un pont', p: ['M40 130 A60 60 0 0 1 160 130 Z'] },
    { n: 'un bol', p: ['M40 80 H160 A60 60 0 0 1 40 80 Z'] },
    { n: 'deux ronds côte à côte', p: [C(68, 100, 30), C(132, 100, 30)] },
    { n: 'un rond dans un rond', p: [C(100, 100, 56), C(100, 100, 20)] },
    { n: 'trois petits ronds', p: [C(55, 100, 18), C(100, 100, 18), C(145, 100, 18)] },
    { n: 'une goutte', p: ['M100 40 Q150 110 100 150 Q50 110 100 40 Z'] },
    { n: 'un nuage', p: flat([cloud(100, 100, 120, 70)]) },
    { n: 'un coin', p: [L(70, 45, 70, 150, 150, 150)] },
    { n: 'un U', p: ['M55 50 V110 A45 45 0 0 0 145 110 V50'] },
    { n: 'une boucle', p: ['M40 130 Q100 130 120 90 Q130 50 100 50 Q70 50 80 90 Q100 130 160 130'] },
    { n: 'un rectangle couché', p: [R(35, 75, 130, 50, 4)] },
    { n: 'un rectangle debout', p: [R(72, 35, 56, 130, 4)] },
    { n: 'un escalier', p: [L(40, 150, 40, 120, 80, 120, 80, 90, 120, 90, 120, 60, 160, 60)] },
    { n: 'un cœur', p: ['M100 150 Q40 105 55 70 Q72 45 100 72 Q128 45 145 70 Q160 105 100 150 Z'] },
    { n: 'un haricot', p: ['M70 60 Q110 40 125 75 Q135 100 120 125 Q95 160 65 135 Q50 115 75 100 Q90 85 70 60 Z'] },
    { n: 'une colline', p: [Q(40, 140, 100, 20, 160, 140)] },
    { n: 'un losange', p: [Z(100, 40, 155, 100, 100, 160, 45, 100)] },
    { n: 'un point et un trait', p: [D(100, 60, 7), L(100, 85, 100, 150)] },
    { n: 'deux traits couchés', p: [L(40, 80, 160, 80), L(40, 120, 160, 120)] },
    { n: 'un trapèze', p: [Z(70, 60, 130, 60, 160, 140, 40, 140)] },
    { n: 'des montagnes', p: [L(30, 140, 80, 60, 110, 110, 135, 80, 170, 140)] },
    { n: 'un huit', p: ['M100 100 C30 20 170 20 100 100 C30 180 170 180 100 100 Z'] }
  ];

  /* Le parcours : des leçons courtes, dans l'ordre que propose Mike Rohde
     (formes, personnages, visages, lettres, flèches et cadres), puis les idées et la page. */
  var LESSONS = [
    { n: 'Les cinq formes', d: 'Si tu sais faire un point, un trait, un rond, un carré et un triangle, tu sais tout dessiner.', ids: ['point', 'trait', 'rond', 'carre', 'triangle', 'cinq-formes', 'voir-formes', 'a-toi-formes'], go: 'Regarde autour de toi. Choisis trois objets et dessine-les avec les cinq formes seulement.' },
    { n: 'Des objets tout simples', d: 'On assemble les formes. Cherche d’abord quelles formes tu vois dans l’objet.', ids: ['soleil', 'coeur', 'arbre', 'bible', 'salle', 'arche', 'a-toi-objets'], go: 'Dessine ta maison, ton cartable et ton goûter, chacun en moins de dix traits.' },
    { n: 'Choisis ton bonhomme', d: 'Quatre façons de dessiner quelqu’un : le rectangle, le bâton, l’étoile et le haricot. Essaie-les toutes, puis garde ta préférée.', link: ['#style', 'Changer le bonhomme de tous les dessins'], ids: ['quatre-bonshommes', 'bonhomme', 'bonhomme-baton', 'bonhomme-etoile', 'bonhomme-haricot', 'baton-bouge', 'etoile-bouge', 'haricot-bouge', 'a-toi-famille'], go: 'Dessine ta famille avec ton bonhomme préféré. Une seule différence par personne : la taille, les cheveux ou un objet.' },
    { n: 'Le bonhomme bouge', d: 'Trois questions suffisent pour dessiner n’importe quel mouvement. Le dos : droit ou penché ? Les jambes : serrées, écartées ou pliées ? Les bras : en bas, devant ou en haut ? Chaque dessin te montre pourquoi on reconnaît le mouvement, pour que tu puisses inventer les tiens.', ids: ['ligne-dos', 'marcher', 'courir', 'monter', 'sauter', 'se-pencher', 'pousser', 'tirer', 'reculer', 'tomber', 's-asseoir', 'a-toi-bouger'], go: 'Dessine ce que tu as fait ce matin, en trois bonshommes qui bougent.' },
    { n: 'Le corps parle', d: 'Même sans visage, on devine ce que quelqu’un ressent. Ce qui monte dit la joie et la force. Ce qui tombe dit la tristesse et la fatigue.', ids: ['sur-de-lui', 'reussi', 'abattu', 'courbe', 'prier', 'aider', 'a-toi-corps'], go: 'Dessine le même bonhomme trois fois, sans visage : joyeux, fatigué, courageux. Puis fais deviner à quelqu’un.' },
    { n: 'Les gestes de tous les jours', d: 'Lire, écouter, chanter, prêcher : les gestes de la vie de tous les jours. Souvent, un bonhomme et un objet suffisent.', ids: ['lire', 'ecouter', 'parler', 'chanter', 'donner', 'porter', 'reflechir', 'avoir-peur', 'dormir', 'precher', 'a-toi-gestes'], go: 'Dessine ta soirée d’hier en quatre gestes. Par exemple : manger, lire, chanter, dormir.' },
    { n: 'Les visages', d: 'Ce sont les sourcils et la bouche qui disent l’émotion.', ids: ['content', 'triste', 'fache', 'surpris', 'paisible', 'effraye', 'perdu', 'rieur', 'grille-visages', 'a-toi-visages'], go: 'Dessine six ronds. Dans chacun, une émotion différente, et son nom écrit dessous.' },
    { n: 'Le détail qui fait reconnaître', d: 'Un bonhomme devient Moïse grâce à un bâton, David grâce à une fronde.', ids: ['coiffures', 'moise', 'noe', 'david', 'esther', 'daniel', 'jesus', 'a-toi-detail'], go: 'Choisis un personnage de la Bible qui n’est pas dans la leçon. Quel détail le ferait reconnaître ? Dessine-le et fais deviner.' },
    { n: 'Flèches, cadres et bulles', d: 'Ils relient les idées et montrent ce qui compte.', ids: ['fleche', 'cadre', 'bulle', 'banniere', 'puces', 'separateur', 'frise', 'toile', 'a-toi-fleches'], go: 'Écris trois mots sur ta feuille. Relie-les par des flèches et encadre le plus important.' },
    { n: 'La boîte à déco', d: 'D’autres bannières, cadres, puces et séparateurs, pour varier quand tu es à l’aise.', ids: ['bannieres', 'cadres-deco', 'puces-deco', 'separateurs-deco', 'a-toi-deco'], go: 'Écris le titre de ta lecture de la Bible du jour dans une bannière, avec un séparateur dessous.' },
    { n: 'Les lettres', d: 'Un dessin et un mot, toujours ensemble. Le mot important s’écrit en gros.', ids: ['tailles', 'lettres-bloc', 'lettres-vivantes', 'important', 'numeros', 'nom-de-dieu', 'a-toi-lettres'], go: 'Écris ton verset préféré : le mot le plus important en très gros, le reste en petit.' },
    { n: 'Faire ressortir', d: 'Traits fins et gros, ombre grise, effet waouh, une couleur vive : quatre gestes simples, à faire à la fin.', ids: ['trait-fin-gros', 'lignes', 'ombre', 'waouh', 'couleur-accent', 'fluo', 'a-toi-ressortir'], go: 'Reprends un de tes anciens dessins. Ajoute une ombre grise et une seule couleur vive.' },
    { n: 'Dessiner une idée', d: 'L’amour ou la foi ne se voient pas : on cherche une image qui y fait penser. Avant de regarder, imagine la tienne.', ids: ['amour', 'priere', 'foi', 'courage', 'esperance', 'rancon', 'resurrection', 'a-toi-idee'], go: 'Choisis une qualité : la patience, la bonté ou la joie. Quelle image y fait penser ? Dessine la tienne.' },
    { n: 'Un objet pour une idée', d: 'Une clé pour « comprendre », une boussole pour « être guidé », une balance pour « la justice » : un objet tout simple peut porter une grande idée.', ids: ['ampoule', 'cle', 'cible', 'loupe', 'boussole', 'balance', 'phare', 'pont', 'echelle', 'puzzle', 'chaines', 'tresor', 'a-toi-objet'], go: 'Cherche un objet pour dire « protéger », « grandir » ou « choisir ». Dessine-le et écris le mot à côté.' },
    { n: 'Un récit en un seul dessin', d: 'On choisit le moment le plus fort de l’histoire, et on ne dessine que lui.', ids: ['arche', 'buisson', 'mer-rouge', 'fournaise', 'marche-eau', 'pains-poissons', 'zachee', 'tombe-vide', 'a-toi-recit'], go: 'Choisis un récit que tu aimes. Quel est son moment le plus fort ? Dessine seulement celui-là.' },
    { n: 'Ranger sa page', d: 'Avant d’écouter, on choisit comment les idées vont se placer.', ids: ['page-prete', 'page-ligne', 'page-colonne', 'page-etoile', 'page-chemin', 'page-cases', 'page-tours', 'page-popcorn', 'page-semaine', 'a-toi-ranger'], go: 'Avant la prochaine réunion, prépare ta page : le titre, la date, et la forme que tu as choisie.' },
    { n: 'Des animaux', d: 'Un ovale, une tête, et le détail qui change tout : les oreilles de l’âne, la bosse du chameau.', ids: ['mouton', 'poisson', 'lion', 'ane', 'chameau', 'grenouille', 'coq', 'papillon', 'a-toi-animal'], go: 'Dessine un animal qui n’est pas dans la leçon : un ovale, une tête, puis le détail qui le fait reconnaître.' },
    { n: 'Les objets de la Bible', d: 'Un rouleau, une lampe à huile, une harpe, une tente : les objets des récits. Avec eux, on sait tout de suite où et quand l’histoire se passe.', ids: ['rouleau', 'lampe', 'harpe', 'tente', 'couronne', 'epee', 'trone', 'temple', 'pain', 'raisin', 'a-toi-objets-bible'], go: 'Pendant ta lecture de la Bible, repère un objet du récit et dessine-le dans la marge de ton carnet.' },
    { n: 'Les paraboles de Jésus', d: 'Jésus enseignait avec des images. Elles sont faites pour être dessinées.', ids: ['maison-roc', 'graine', 'brebis-perdue', 'samaritain', 'fils-prodigue', 'a-toi-parabole'], go: 'Lis Matthieu 13:45, 46 : le marchand et la perle de grande valeur. Dessine cette image de Jésus en un seul dessin.' },
    { n: 'Une histoire en quatre cases', d: 'Quatre cases, quatre moments : David et Goliath. Ensuite, seize autres histoires t’attendent.', link: ['#histoire', 'Voir les dix-sept histoires', 'path'], ids: ['david-1', 'david-2', 'david-3', 'david-4', 'a-toi-histoire'], go: 'Choisis un autre récit et découpe-le toi-même : quels sont ses quatre moments ?' },
    { n: 'Ta vie à toi', d: 'Les amis, les moqueries, la colère, le temps, les écrans : ce que tu vis tous les jours se dessine aussi.', ids: ['amis', 'dire-non', 'en-parler', 'garder-calme', 'temps', 'ecrans', 'a-toi-journee'], go: 'Dessine ta journée en trois cases : un bon moment, un moment difficile, et ce qui t’a aidé.' },
    { n: 'Ta première page', d: 'Tu sais tout faire : un titre, des petits dessins, des mots, des flèches, un cadre. Il reste à tout réunir sur une seule page.', ids: ['premiere-page', 'a-toi-page'], go: 'À la prochaine réunion, prends tes notes sur une seule page : un titre, trois idées, un verset.' }
  ];
  /* Le matériel (d'après les livres : peu de choses, et un feutre plutôt qu'un crayon) */
  var GEAR = [
    ['Un feutre noir fin', 'Pointe de 0,5 mm environ, comme les auteurs des livres. Plutôt qu’un crayon à papier : on ne gomme pas, on avance. Une erreur se transforme.'],
    ['Une feuille ou un carnet', 'N’importe lequel. Un carnet permet de voir ses progrès en tournant les pages.'],
    ['Une ou deux couleurs', 'Pas plus, et à la fin. Une couleur pour ce qui est important, c’est déjà beaucoup.'],
    ['Un feutre gris, si tu veux', 'Pour ajouter une ombre sous un cadre ou un personnage : le dessin ressort.'],
    ['Un surligneur, pour les textes', 'Pour surligner les mots-clés d’un texte imprimé avant de dessiner dans la marge.']
  ];
  /* Pour l'adulte qui accompagne un jeune enfant */
  /* Où s'en servir, et quoi se dire quand ça coince */
  var WHERE = [
    ['Ta lecture de la Bible', 'Après ta lecture, un seul petit dessin dans un carnet : ce que tu veux retenir du chapitre.', 'bible'],
    ['L’étude en famille', 'Chacun dessine le même récit, puis on compare. Personne n’a retenu la même chose, et c’est ça qui est intéressant.', 'famille'],
    ['Les réunions', 'Une page par discours. Les premières fois, choisis un seul discours, pas toute la réunion.', 'salle'],
    ['Préparer un commentaire', 'Deux ou trois petits dessins dans la marge. Un coup d’œil, et tu sais quoi dire.', 'parler'],
    ['Apprendre un verset', 'Dessine-le morceau par morceau, avec une image pour chaque idée. Le dessin t’aide à le retrouver de mémoire.', 'rouleau'],
    ['À l’école', 'Une leçon d’histoire ou de sciences se résume très bien en une page dessinée.', 'ecouter'],
    ['Pour quelqu’un', 'Un verset dessiné fait une belle carte pour encourager un ami ou une personne âgée.', 'donner']
  ];
  var STUCK = [
    ['« Je ne sais pas dessiner »', 'Si tu sais écrire, tu sais déjà faire les cinq formes. Tout le reste, ce sont des assemblages.', 'cinq-formes'],
    ['« Mon dessin est raté »', 'Est-ce qu’on comprend l’idée ? Alors il est réussi. Sinon, écris le mot à côté : c’est permis.', 'content'],
    ['« Ça va trop vite »', 'Note un mot, laisse un espace vide, et reviens-y après. Personne ne note tout.', 'courir'],
    ['« Je ne trouve pas d’image »', 'Demande-toi : à quoi ça ressemble dans la vraie vie ? Ou dessine simplement quelqu’un en train de le faire.', 'ampoule'],
    ['« Ma page est en désordre »', 'Choisis ta forme de page avant de commencer, et laisse du blanc entre les idées.', 'page-cases'],
    ['« J’oublie de m’entraîner »', 'Un dessin par jour suffit. Le dessin du jour, sur l’écran d’accueil, est là pour ça.', 'soleil'],
    ['« Les autres dessinent mieux »', 'Ta page est faite pour toi. Deux personnes ne retiennent jamais la même chose.', 'amis']
  ];
  var PARENTS = [
    ['Dessinez vous aussi', 'L’enfant recopie plus volontiers quelqu’un qui dessine à côté de lui que l’écran tout seul.'],
    ['Du papier, pas l’écran', 'L’écran montre le geste. Le dessin, lui, se fait sur une vraie feuille, avec un vrai feutre.'],
    ['Pas de note, pas de « c’est raté »', 'Demandez plutôt : « Raconte-moi ton dessin. » C’est l’idée qui compte.'],
    ['Laissez-le prendre son temps', 'Pas de chrono pour les petits : pressés, tous les enfants font le même dessin. Tranquilles, chacun invente le sien.'],
    ['Gardez les dessins', 'Datez-les et rangez-les. Dans trois mois, comparez : le progrès se voit tout seul.'],
    ['Reliez au récit', 'Avant ou après le dessin, lisez ensemble le passage de la Bible indiqué sur la fiche.'],
    ['Lisez, il dessine', 'Lisez une histoire à voix haute pendant qu’il dessine ce qu’il entend. C’est le tout premier sketchnote.']
  ];
  /* Où lire dans la Bible, pour les objets et les actions */
  var REFS = { 'arche': 'Genèse 6:14-16', 'arc-en-ciel': 'Genèse 9:13', 'lampe': 'Psaume 119:105', 'epee': 'Éphésiens 6:17', 'chemin': 'Matthieu 7:13, 14',
    'raisin': 'Nombres 13:23', 'mouton': 'Jean 10:11', 'trone': 'Révélation 4:2', 'dormir': 'Jean 11:11', 'temple': '1 Rois 6 ; 7:21', 'terre': 'Psaume 37:29', 'precher': 'Matthieu 24:14',
    'ane': 'Matthieu 21:5-7', 'chameau': 'Genèse 24:10', 'grenouille': 'Exode 8:1-6', 'coq': 'Luc 22:60-62', 'papillon': 'Romains 12:2', 'cle': 'Luc 11:52', 'couronne': 'Révélation 2:10',
    'phare': '2 Pierre 1:19', 'tresor': 'Matthieu 6:21', 'chaines': 'Jean 8:32', 'cible': 'Philippiens 3:14', 'loupe': 'Actes 17:11', 'echelle': '1 Timothée 4:15', 'balance': 'Deutéronome 32:4', 'boussole': 'Psaume 32:8', 'puzzle': '1 Corinthiens 12:18', 'pas': '1 Pierre 2:21',
    'lion': 'Proverbes 28:1', 'poisson': 'Matthieu 4:19', 'pain': 'Matthieu 6:11', 'harpe': '1 Samuel 16:23', 'rouleau': 'Luc 4:17', 'ble': 'Matthieu 13:30', 'porte': 'Matthieu 7:13, 14', 'montagne': 'Isaïe 2:2, 3', 'soleil': 'Psaume 19:1', 'pluie': 'Actes 14:17', 'arbre': 'Psaume 1:3', 'fleur': 'Matthieu 6:28, 29',
    'prier': 'Philippiens 4:6', 'chanter': 'Psaume 96:1', 'donner': 'Actes 20:35', 'aider': 'Galates 6:10', 'lire': 'Josué 1:8', 'ecouter': 'Jacques 1:19' };
  CARDS.forEach(function (c) { if (REFS[c.id] && !c.r) c.r = REFS[c.id]; });
  /* Ce qu'un objet peut vouloir dire dans une page de notes : un dessin, plusieurs idées */
  var MEANS = {
    'cle': 'Une clé ouvre. Elle peut dire : comprendre, trouver la solution.',
    'couronne': 'Une couronne peut dire : un roi, le Royaume, une récompense.',
    'phare': 'Un phare guide les bateaux la nuit. Il peut dire : guider, montrer le chemin.',
    'tresor': 'Un trésor peut dire : ce qui a beaucoup de valeur pour toi.',
    'chaines': 'Des chaînes cassées peuvent dire : être libre.',
    'cible': 'Une cible peut dire : un but, ce que tu veux réussir.',
    'balance': 'Une balance peut dire : la justice, ce qui est juste et égal.',
    'pas': 'Des traces de pas peuvent dire : suivre quelqu’un, suivre un exemple.',
    'papillon': 'La chenille devient papillon. Il peut dire : changer, devenir nouveau.',
    'ampoule': 'Une ampoule qui s’allume peut dire : une idée, ou « j’ai compris ! ».',
    'porte': 'Une porte ouverte peut dire : une occasion, ou « tu es le bienvenu ».',
    'chemin': 'Un chemin peut dire : la vie, un choix, avancer vers un but.',
    'lampe': 'Une lampe peut dire : la Bible éclaire, on voit où aller.',
    'epee': 'Dans la Bible, l’épée fait penser à la parole de Dieu.',
    'coeur': 'Un cœur peut dire : l’amour. Ou bien : ce qu’on pense et ce qu’on ressent tout au fond.',
    'main': 'Une main peut dire : aider, donner, ou « stop ».',
    'arbre': 'Un arbre peut dire : grandir, la vie, une famille.',
    'loupe': 'Une loupe peut dire : chercher, examiner, vérifier.',
    'echelle': 'Une échelle peut dire : progresser, une étape après l’autre.',
    'montagne': 'Une montagne peut dire : quelque chose de difficile, ou un but tout en haut.',
    'pont': 'Un pont relie deux côtés. Il peut dire : relier, faire la paix, passer d’une idée à une autre.',
    'boussole': 'Une boussole montre où aller. Elle peut dire : la direction, un guide.',
    'puzzle': 'Une pièce de puzzle peut dire : chacun a sa place. Ou bien : tout s’assemble, je comprends !'
  };
  CARDS.forEach(function (c) { if (MEANS[c.id] && !c.m) c.m = MEANS[c.id]; });
  /* Jeux sans écran, tirés du livre de Sylvia Duckworth */
  window.DTF.OFFLINE = [
    ['Échauffement', 'Une minute de gribouillis, de boucles et de zigzags pour délier la main.'],
    ['La grille des formes', 'Trace une grille. Dans chaque ligne, répète la même forme : des ronds, des carrés, des triangles, petits puis grands. La main apprend le geste, et le trait devient sûr.'],
    ['Dessin à deux', 'Une seule feuille. Chacun ajoute un trait à son tour, sans parler. On découvre le dessin à la fin.'],
    ['Empreintes', 'Un doigt dans la peinture, une empreinte sur la feuille. Ajoutez des pattes, des yeux, un chapeau.'],
    ['Devine mon dessin', 'Quinze secondes pour dessiner un mot. Les autres devinent. Personne ne compte les points.'],
    ['Portrait en une minute', 'Chacun dessine son voisin en une minute, puis on échange. On rit beaucoup.'],
    ['Lis, je dessine', 'Quelqu’un lit une histoire à voix haute. Les autres dessinent ce qu’ils entendent.'],
    ['Dessine l’expression', 'Prends une image de Jésus et dessine-la telle quelle : le sel de la terre, la lampe sous le panier, la poutre dans l’œil (Matthieu 5:13-15 ; 7:3).'],
    ['De mémoire', 'Sans regarder, dessine cinq objets de la cuisine. Puis cinq objets d’un récit de la Bible.'],
    ['Dix secondes, dix minutes', 'Trace un simple angle, comme un L. En dix secondes, transforme-le en dessin : presque tout le monde fait une horloge. Recommence en prenant dix minutes : les idées deviennent bien plus originales. Les bonnes idées demandent du temps.'],
    ['Avant de parler', 'Tu prépares un commentaire ou un exposé ? Dessine en tout petit les deux ou trois idées que tu veux dire. Tu les retiendras mieux, et un coup d’œil suffira.'],
    ['Dans la marge', 'Prenez un texte imprimé. Entourez les mots importants et ajoutez un petit dessin dans la marge.'],
    ['Formes au hasard', 'Quelqu’un trace six petites formes sans réfléchir : une spirale, trois traits, un W, un croissant… Chacun en choisit une et la transforme en dessin. Puis une autre. Il n’y a pas de bonne réponse.'],
    ['Le cœur qui grandit', 'Dessine un petit cœur au milieu de la feuille et passe-la à ton voisin. Il ajoute un tour décoré autour : des points, des vagues, des pétales. Puis tu en ajoutes un. On continue jusqu’au bord de la feuille.'],
    ['Ma page à moi', 'Dessine-toi au milieu de la feuille. Tout autour, dessine ce que tu aimes : ta famille, un ami, un animal, ton récit préféré de la Bible, ce que tu aimes faire. Un petit mot à côté de chaque dessin. C’est une très bonne première page.'],
    ['Que dessiner aujourd’hui ?', 'Pas d’idée ? Choisis dans cette liste : ton verset préféré, un récit de la Bible, une recette de cuisine, comment on joue à ton jeu préféré, ta journée d’hier, ce que tu as retenu d’une réunion.'],
    ['Le mot qui se montre', 'Écris FROID avec des lettres qui tremblent ou qui gèlent. Puis CHAUD avec une seule lettre qui transpire. À toi d’inventer : LOURD, RAPIDE, JOIE, PAIX… Montre ton mot à quelqu’un : le comprend-il avant même de le lire ?'],
    ['Ta boîte à dessins', 'Tu as trouvé comment dessiner une idée difficile, comme « le courage » ou « la patience » ? Dessine-la sur un petit papier, écris le mot dessous, et garde-le dans une boîte ou colle-le au mur. La prochaine fois, tu n’auras plus à chercher.']
  ];
  /* Jamais un conseil en texte seul : chacun a son petit dessin (un dessin de l'app, ou quelques traits). */
  (function () {
    var clock = [C(100, 100, 62), L(100, 100, 100, 60), L(100, 100, 128, 114), D(100, 100, 4)];
    var pics = [
      [RULES, ['ampoule', 'cinq-formes', 'moise', 'david', 'soleil', 'numeros', 'cadre', 'tailles', 'couleur-accent', 'page-prete', 'waouh', 'bonhomme-etoile', 'content', 'baton-bouge', 'lire', 'lampe']],
      [LIVE, ['page-prete', 'page-etoile', 'ecouter', 'puces', 'bible', 'ampoule', 'page-ligne', 'reflechir', 'pensee', clock, 'page-cases', 'trait', 'rieur']],
      [GEAR, ['trait-fin-gros', 'page-cases', 'couleur-accent', 'ombre', 'fluo']],
      [PARENTS, ['ensemble', 'main', 'parler', 'paisible', 'tresor', 'lire', 'ecouter']],
      [window.DTF.OFFLINE, ['lignes', 'cinq-formes', 'amis', 'main', 'surpris', 'grille-visages', 'lire', 'lampe', 'reflechir', [L(70, 60, 70, 140, 140, 140), C(100, 100, 66)], 'parler', 'fluo', ['M62 66 q-2 -14 -14 -10 q-12 6 -4 18 q12 12 26 0 q10 -14 -4 -28 q-18 -12 -34 6', L(104, 78, 122, 42), L(118, 80, 132, 52), L(132, 80, 140, 64), L(44, 122, 54, 158, 66, 132, 78, 158, 88, 122), 'M140 116 q26 22 0 46 q10 -22 0 -46 Z'], 'coeur', 'page-etoile', 'page-cases', 'lettres-vivantes', 'tresor']]
    ];
    pics.forEach(function (x) { x[0].forEach(function (r, i) { r[2] = x[1][i]; }); });
  })();
  window.DTF.GEAR = GEAR;
  window.DTF.PARENTS = PARENTS;
  window.DTF.WHERE = WHERE; window.DTF.STUCK = STUCK;
  window.DTF.LESSONS = LESSONS;
  window.DTF.LIVE = LIVE;
  window.DTF.SEEDS = SEEDS;
  window.DTF.CATS = CATS;
  window.DTF.CARDS = CARDS;
  window.DTF.RULES = RULES;
  window.DTF.COL = COL;
};
window.DTF.build();
