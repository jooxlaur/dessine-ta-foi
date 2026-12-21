/* Dessine ta foi — les styles de dessin.
   Un style remplace les briques du bonhomme (corps, visage, barbe, cheveux) de draw.js,
   puis tous les dessins sont reconstruits avec DTF.build() (voir cards.js).
   Cinq styles : trait doux (par défaut), kawaii, BD / manga, sketchnote (avec ou sans ombres), bonhomme-bâton.
   Dans les styles en couleurs, un trait marqué paint se colorie à la DERNIÈRE étape :
     paint 1 = forme à colorier (fill), paint 2 = n'apparaît qu'au coloriage (les joues), paint 3 = trait de couleur à l'intérieur d'un bras ou d'une jambe. */
(function () {
  'use strict';
  var DTF = window.DTF, d = DTF.draw, L = d.L, C = d.C, E = d.E, D = d.D, Q = d.Q, Z = d.Z;
  var BRICKS = ['fig', 'face', 'nose', 'beard', 'hair', 'crownOn', 'figSteps'], BASE = {};
  BRICKS.forEach(function (k) { BASE[k] = d[k]; });

  var r1 = function (n) { return Math.round(n * 10) / 10; };
  var P = function (p) { return r1(p[0]) + ' ' + r1(p[1]); };
  var toward = function (a, b, len) {
    var dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(len, n * 0.48) / n;
    return [a[0] + dx * k, a[1] + dy * k];
  };
  /* Forme fermée aux coins arrondis */
  function soft(pts, q) {
    var out = '', n = pts.length;
    for (var i = 0; i < n; i++) {
      var p = pts[i], a = toward(p, pts[(i + n - 1) % n], q), b = toward(p, pts[(i + 1) % n], q);
      out += (i ? ' L' : 'M') + P(a) + ' Q' + P(p) + ' ' + P(b);
    }
    return out + ' Z';
  }
  /* Bras ou jambe : le coude (ou le genou) est arrondi */
  function limb(q, s, foot, dir, bend, toe) {
    bend = bend || 9;
    var a = toward(q[1], q[0], bend * s), b = toward(q[1], q[2], bend * s);
    var out = 'M' + P(q[0]) + ' L' + P(a) + ' Q' + P(q[1]) + ' ' + P(b);
    if (!foot) return out + ' L' + P(q[2]);
    var c = toward(q[2], q[1], (toe ? 4 : 5) * s);
    return out + ' L' + P(c) + ' Q' + P(q[2]) + ' ' + P([q[2][0] + (toe || 8) * s * dir, q[2][1]]);
  }
  /* Une jambe posée par terre (à genoux) : pas de pied au bout. */
  function flat(q) { return Math.abs(q[2][1] - q[1][1]) < 3 && Math.abs(q[2][0] - q[1][0]) > 8; }
  /* Le squelette commun : mêmes mesures que le bonhomme de draw.js, pour que mains et pieds restent à leur place. */
  function bones(o, tw0, bwRobe, bwLegs, headR, headUp) {
    o = o || {};
    var s = o.s || 1, robe = !!o.robe, dir = o.dir || 1;
    var x = o.x == null ? 100 : o.x, y = o.y == null ? (robe ? 150 : 118) : o.y;
    var lean = (o.lean || 0) * Math.PI / 180;
    var bl = (robe ? 72 : 40) * s, tw = tw0 * s, bw = (robe ? bwRobe : bwLegs) * s;
    var rot = function (dx, dy) { return [x + dx * Math.cos(lean) - dy * Math.sin(lean), y + dx * Math.sin(lean) + dy * Math.cos(lean)]; };
    var v = function (p, deg, len) { var a = deg * Math.PI / 180; return [p[0] + len * Math.sin(a), p[1] + len * Math.cos(a)]; };
    var seg = function (p, ang, len) { var p1 = v(p, ang[0], len), p2 = v(p1, ang[1], len); return [p, p1, p2]; };
    return { o: o, s: s, robe: robe, dir: dir, bl: bl, tw: tw, bw: bw, rot: rot, seg: seg, al: 19 * s, ll: (robe ? 5 : 21) * s,
      tl: rot(-tw, -bl), tr: rot(tw, -bl), br: rot(bw, 0), blp: rot(-bw, 0),
      T: rot(0, -bl), N: rot(0, -bl - 5 * s), H: rot(0, -bl - (headUp == null ? 20 : headUp) * s), hr: (headR || 15) * s };
  }
  function pts(b, aL, aR, lL, lR) { return { h: b.H, r: b.hr, T: b.T, hl: aL[2], hr: aR[2], el: aL[1], er: aR[1], fl: lL[2], fr: lR[2], s: b.s, dir: b.dir }; }

  /* ================= TRAIT DOUX ================= */
  function douxFig(o) {
    var b = bones(o, 11, 17, 11), s = b.s, O = b.o;
    var aL = b.seg(b.rot(-b.tw, -b.bl + 5 * s), O.aL || [-20, -8], b.al), aR = b.seg(b.rot(b.tw, -b.bl + 5 * s), O.aR || [20, 8], b.al);
    var lL = b.seg(b.rot(-b.bw * 0.6, 0), O.lL || [0, 0], b.ll), lR = b.seg(b.rot(b.bw * 0.6, 0), O.lR || [0, 0], b.ll);
    var leg = function (q) { return b.robe ? L(q[0][0], q[0][1], q[2][0], q[2][1], q[2][0] + 7 * s * b.dir, q[2][1]) : limb(q, s, flat(q) ? 0 : 1, b.dir); };
    return { body: [soft([b.tl, b.tr, b.br, b.blp], (b.robe ? 7 : 6) * s)], head: [L(b.T[0], b.T[1], b.N[0], b.N[1]), C(b.H[0], b.H[1], b.hr)],
      legs: [leg(lL), leg(lR)], arms: [limb(aL, s), limb(aR, s)], pts: pts(b, aL, aR, lL, lR) };
  }
  var fin = function (path) { return { d: path, sw: 3.4 }; };
  function douxFace(f, mood) {
    var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.1;
    var ex = r * 0.34, ey = h[1] - r * 0.1, er = Math.max(1.2, r * 0.1);
    var out = [D(h[0] - ex + k, ey, er), D(h[0] + ex + k, ey, er)];
    var y = h[1] + r * 0.38, w = r * 0.32;
    if (mood === 'triste') out.push(fin(Q(h[0] - w + k, y + r * 0.18, h[0] + k, y - r * 0.12, h[0] + w + k, y + r * 0.18)));
    else if (mood === 'oh') out.push(fin(C(h[0] + k, y + r * 0.08, r * 0.15)));
    else if (mood === 'calme') out.push(fin(L(h[0] - w * 0.8 + k, y + r * 0.05, h[0] + w * 0.8 + k, y + r * 0.05)));
    else out.push(fin(Q(h[0] - w + k, y, h[0] + k, y + r * 0.36, h[0] + w + k, y)));
    return out;
  }
  function douxNose(f) {
    var h = f.pts.h, r = f.pts.r, dd = f.pts.dir, k = dd * r * 0.1;
    return fin(Q(h[0] + k, h[1] - r * 0.02, h[0] + k + dd * r * 0.2, h[1] + r * 0.1, h[0] + k + dd * r * 0.02, h[1] + r * 0.17));
  }
  function douxBeard(f, short) {
    var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.1;
    return [D(h[0] - r * 0.34 + k, h[1] - r * 0.18, Math.max(1.2, r * 0.1)), D(h[0] + r * 0.34 + k, h[1] - r * 0.18, Math.max(1.2, r * 0.1)),
      Q(h[0] - r * 0.92, h[1] + r * 0.4, h[0], h[1] + r * (short ? 2.2 : 3.1), h[0] + r * 0.92, h[1] + r * 0.4),
      fin(Q(h[0] - r * 0.26 + k, h[1] + r * 0.38, h[0] + k, h[1] + r * 0.62, h[0] + r * 0.26 + k, h[1] + r * 0.38))];
  }
  function stepsWith(body, robeTxt, legs) {
    return function (f, robe, extra) {
      return [{ t: robe ? robeTxt : body, p: f.body }, { t: 'Un petit cou et un rond : la tête.', p: f.head },
        { t: robe ? 'Deux petits pieds.' : legs, p: f.legs }, { t: 'Deux bras.', p: f.arms }].concat(extra || []);
    };
  }

  /* ================= BONHOMME-BÂTON ================= */
  function batonFig(o) {
    var b = bones(o, 0, 17, 0), s = b.s, O = b.o, robe = b.robe, B = b.rot(0, 0), tw = (robe ? 4 : 0) * s;
    var from = function (start, q) { return [start, q[1], q[2]]; };
    /* Coudes, mains, genoux et pieds restent là où le bonhomme-rectangle les met : ce que le personnage tient reste en place. */
    var aL = from(b.rot(-tw * 1.3, -b.bl + 6 * s), b.seg(b.rot(-11 * s, -b.bl + 4 * s), O.aL || [-20, -8], b.al));
    var aR = from(b.rot(tw * 1.3, -b.bl + 6 * s), b.seg(b.rot(11 * s, -b.bl + 4 * s), O.aR || [20, 8], b.al));
    var lL, lR;
    if (robe) { lL = b.seg(b.rot(-b.bw * 0.6, 0), O.lL || [0, 0], b.ll); lR = b.seg(b.rot(b.bw * 0.6, 0), O.lR || [0, 0], b.ll); }
    else { lL = from(B, b.seg(b.rot(-6.6 * s, 0), O.lL || [0, 0], b.ll)); lR = from(B, b.seg(b.rot(6.6 * s, 0), O.lR || [0, 0], b.ll)); }
    var leg = function (q) { return robe ? L(q[0][0], q[0][1], q[2][0], q[2][1], q[2][0] + 7 * s * b.dir, q[2][1]) : limb(q, s, flat(q) ? 0 : 1, b.dir, 6, 7); };
    var tl = b.rot(-tw, -b.bl), tr = b.rot(tw, -b.bl);
    return { body: [robe ? Z(tl[0], tl[1], tr[0], tr[1], b.br[0], b.br[1], b.blp[0], b.blp[1]) : L(b.N[0], b.N[1], B[0], B[1])],
      head: robe ? [L(b.T[0], b.T[1], b.N[0], b.N[1]), C(b.H[0], b.H[1], b.hr)] : [C(b.H[0], b.H[1], b.hr)],
      legs: [leg(lL), leg(lR)], arms: [limb(aL, s, 0, 1, 6), limb(aR, s, 0, 1, 6)], pts: pts(b, aL, aR, lL, lR) };
  }
  function batonSteps(f, robe, extra) {
    return [{ t: robe ? 'Un triangle, étroit en haut et large en bas : la robe.' : 'Un trait bien droit : le corps.', p: f.body },
      { t: robe ? 'Un petit cou et un rond : la tête.' : 'Un rond posé sur le trait : la tête.', p: f.head },
      { t: robe ? 'Deux petits pieds.' : 'Deux jambes qui partent du bas du trait, avec les pieds.', p: f.legs },
      { t: robe ? 'Deux bras.' : 'Deux bras qui partent du haut du trait.', p: f.arms }].concat(extra || []);
  }

  /* ================= STYLES EN COULEURS : KAWAII ET BD / MANGA ================= */
  var SKIN = '#f8cfa6', HAIR = '#6b4a2f', GREY = '#e4e1da', PANTS = '#3f5a8a';
  var TOON = {
    kawaii: { head: 23, ex: 0.42, rx: 0.12, ry: 0.15, hl: 0.05, cheek: 0.19, ey: 0.12,
      top: ['#ffc6d9', '#bfe3ff', '#c9f2c7', '#ffe6a8', '#e0ccff'], robe: ['#fff0cf', '#dff5ea', '#ffe1d6', '#ebe6ff'] },
    manga: { head: 19, spiky: 1, ex: 0.38, rx: 0.13, ry: 0.25, hl: 0.07, cheek: 0, brow: 1, ey: 0.08, hair: '#3b2a22',
      top: ['#e8505b', '#3d7ea6', '#f9d56e', '#5aa469', '#8e6bbf'], robe: ['#e8d9b5', '#bcd8c1', '#e3b5a4', '#cfc7e8'] }
  };
  var count = 0;
  function toon(K) {
    function cap(h, r, col) {
      if (K.spiky) return { d: 'M' + P([h[0] - r * 0.97, h[1] - r * 0.22]) + ' A' + r1(r) + ' ' + r1(r) + ' 0 0 1 ' + P([h[0] + r * 0.97, h[1] - r * 0.22]) +
        ' L' + P([h[0] + r * 0.62, h[1] - r * 0.5]) + ' L' + P([h[0] + r * 0.4, h[1] - r * 0.08]) + ' L' + P([h[0] + r * 0.12, h[1] - r * 0.55]) + ' L' + P([h[0] - r * 0.15, h[1] - r * 0.1]) + ' L' + P([h[0] - r * 0.45, h[1] - r * 0.55]) + ' L' + P([h[0] - r * 0.7, h[1] - r * 0.12]) + ' Z',
        fill: col === GREY ? GREY : (K.hair || col), sw: 3, paint: 1 };
      return { d: 'M' + P([h[0] - r * 0.95, h[1] - r * 0.3]) + ' A' + r1(r) + ' ' + r1(r) + ' 0 0 1 ' + P([h[0] + r * 0.95, h[1] - r * 0.3]) +
        ' Q' + P([h[0] + r * 0.2, h[1] - r * 0.85]) + ' ' + P([h[0] - r * 0.95, h[1] - r * 0.3]) + ' Z', fill: col, sw: 3, paint: 1 };
    }
    function fig(o) {
      var hd = K.head, b = bones(o, 12, 19, 12, hd, hd - 3), s = b.s, O = b.o, robe = b.robe;
      var col = (robe ? K.robe : K.top)[count % (robe ? 4 : 5)]; count++;
      var aL = b.seg(b.rot(-b.tw + 2 * s, -b.bl + 7 * s), O.aL || [-20, -8], b.al), aR = b.seg(b.rot(b.tw - 2 * s, -b.bl + 7 * s), O.aR || [20, 8], b.al);
      var lL = b.seg(b.rot(-b.bw * 0.5, 0), O.lL || [0, 0], b.ll), lR = b.seg(b.rot(b.bw * 0.5, 0), O.lR || [0, 0], b.ll);
      var arm = function (q) {
        var p = limb(q, s);
        return [{ d: p, sw: 10.5 * s }, { d: p, c: col, sw: 5.5 * s, paint: 3 }, { d: C(q[2][0], q[2][1], 3.8 * s), fill: SKIN, sw: 2.6, paint: 1 }];
      };
      var leg = function (q) {
        var shoe = { d: E(q[2][0] + 3 * s * b.dir, q[2][1] + (robe ? 1 : 0), 7 * s, 4 * s), f: 1 };
        if (robe) return [shoe];
        var p = limb(q, s);
        return [{ d: p, sw: 12 * s }, { d: p, c: PANTS, sw: 7 * s, paint: 3 }, shoe];
      };
      return { body: [{ d: soft([b.tl, b.tr, b.br, b.blp], (robe ? 9 : 7) * s), fill: col, sw: 4, paint: 1 }],
        head: [{ d: C(b.H[0], b.H[1], b.hr), fill: SKIN, sw: 4, paint: 1 }, cap(b.H, b.hr, HAIR)],
        legs: leg(lL).concat(leg(lR)), arms: arm(aL).concat(arm(aR)), pts: pts(b, aL, aR, lL, lR) };
    }
    function eyes(h, r, k, y) {
      var out = [];
      y += r * (K.ey || 0);
      [-1, 1].forEach(function (m) {
        var ex = h[0] + m * r * K.ex + k;
        out.push({ d: E(ex, y, Math.max(1.3, r * K.rx), Math.max(1.7, r * K.ry)), f: 1 },
          { d: C(ex + r * 0.04, y - r * K.ry * 0.4, Math.max(0.5, r * K.hl)), fill: '#fff', c: '#fff', sw: 0.4 });
        if (K.cheek) out.push({ d: C(h[0] + m * r * 0.62 + k * 0.5, y + r * 0.34, r * K.cheek), fill: '#f4907f', c: '#f4907f', sw: 0.1, o: 0.65, paint: 2 });
        if (K.brow) out.push({ d: Q(ex - r * 0.16, y - r * (K.ry + 0.16), ex, y - r * (K.ry + 0.24), ex + r * 0.16, y - r * (K.ry + 0.16)), sw: Math.max(1.6, r * 0.1) });
      });
      return out;
    }
    function face(f, mood) {
      var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.1, sw = Math.max(2, r * 0.14);
      var out = eyes(h, r, k, h[1] + r * 0.05), y = h[1] + r * 0.48, w = r * 0.28;
      if (mood === 'triste') out.push({ d: Q(h[0] - w + k, y + r * 0.14, h[0] + k, y - r * 0.1, h[0] + w + k, y + r * 0.14), sw: sw });
      else if (mood === 'oh') out.push({ d: C(h[0] + k, y + r * 0.05, r * 0.13), fill: '#7a2e2e', sw: sw, paint: 1 });
      else if (mood === 'calme') out.push({ d: L(h[0] - w * 0.8 + k, y, h[0] + w * 0.8 + k, y), sw: sw });
      else out.push({ d: Q(h[0] - w + k, y - r * 0.04, h[0] + k, y + r * 0.3, h[0] + w + k, y - r * 0.04), sw: sw });
      return out;
    }
    function nose(f) {
      var h = f.pts.h, r = f.pts.r, dd = f.pts.dir, k = dd * r * 0.1;
      return { d: Q(h[0] + k, h[1] + r * 0.14, h[0] + k + dd * r * 0.16, h[1] + r * 0.24, h[0] + k, h[1] + r * 0.3), sw: Math.max(2, r * 0.12) };
    }
    function beard(f, short) {
      var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.1, bb = short ? 1.55 : 2.1, sw = Math.max(2, r * 0.14);
      var shape = 'M' + P([h[0] - r * 0.98, h[1] + r * 0.1]) + ' C' + P([h[0] - r * 1.05, h[1] + r * (bb - 0.5)]) + ' ' + P([h[0] - r * 0.45, h[1] + r * bb]) + ' ' + P([h[0], h[1] + r * bb]) +
        ' C' + P([h[0] + r * 0.45, h[1] + r * bb]) + ' ' + P([h[0] + r * 1.05, h[1] + r * (bb - 0.5)]) + ' ' + P([h[0] + r * 0.98, h[1] + r * 0.1]) +
        ' C' + P([h[0] + r * 0.7, h[1] + r * 0.55]) + ' ' + P([h[0] + r * 0.3, h[1] + r * 0.3]) + ' ' + P([h[0], h[1] + r * 0.42]) +
        ' C' + P([h[0] - r * 0.3, h[1] + r * 0.3]) + ' ' + P([h[0] - r * 0.7, h[1] + r * 0.55]) + ' ' + P([h[0] - r * 0.98, h[1] + r * 0.1]) + ' Z';
      var col = short ? (K.hair || HAIR) : GREY;
      return [cap(h, r, short ? HAIR : GREY), { d: shape, fill: col, sw: 3, paint: 1 }].concat(eyes(h, r, k, h[1] - r * 0.02),
        [{ d: Q(h[0] - r * 0.22 + k, h[1] + r * 0.66, h[0] + k, h[1] + r * 0.88, h[0] + r * 0.22 + k, h[1] + r * 0.66), sw: sw }]);
    }
    function hair(f) {
      var h = f.pts.h, r = f.pts.r;
      return [-1, 1].map(function (m) {
        return { d: 'M' + P([h[0] + m * r * 0.9, h[1] - r * 0.42]) + ' Q' + P([h[0] + m * r * 1.55, h[1] + r * 0.3]) + ' ' + P([h[0] + m * r * 1.2, h[1] + r * 1.55]) +
          ' L' + P([h[0] + m * r * 0.72, h[1] + r * 1.35]) + ' Q' + P([h[0] + m * r * 1.05, h[1] + r * 0.5]) + ' ' + P([h[0] + m * r * 0.86, h[1] - r * 0.1]) + ' Z', fill: K.hair || HAIR, sw: 3, paint: 1 };
      });
    }
    function steps(f, robe, extra) {
      return [{ t: robe ? 'Un grand rectangle aux coins ronds, plus large en bas : la robe.' : 'Un rectangle aux coins ronds : le corps.', p: f.body },
        { t: K.spiky ? 'Un gros rond pour la tête, et des mèches pointues.' : 'Un très gros rond pour la tête, et les cheveux.', p: f.head },
        { t: robe ? 'Deux chaussures.' : 'Deux jambes épaisses, et les chaussures.', p: f.legs },
        { t: 'Deux bras épais, et un rond pour chaque main.', p: f.arms }].concat(extra || []);
    }
    return { fig: fig, face: face, nose: nose, beard: beard, hair: hair, figSteps: steps };
  }

  /* ================= SKETCHNOTE : l'ombre grise, d'un seul côté ================= */
  /* Rend le trait d'ombre d'une forme fermée : à droite et en dessous. null si la forme n'est pas reconnue. */
  function shadowOf(p) {
    var m, g = 4.5;
    if ((m = /^M([-\d.]+) ([-\d.]+) a([\d.]+) ([\d.]+) 0 1 1 [-\d.]+ 0 a[\d.]+ [\d.]+ 0 1 1 [-\d.]+ 0$/.exec(p))) {
      var rx = +m[3], ry = +m[4], cx = +m[1] + rx, cy = +m[2];
      if (Math.min(rx, ry) < 12) return null;
      var a1 = -35 * Math.PI / 180, a2 = 125 * Math.PI / 180, X = rx + g * 0.75, Y = ry + g * 0.75;
      return { d: 'M' + r1(cx + X * Math.cos(a1)) + ' ' + r1(cy + Y * Math.sin(a1)) + ' A' + r1(X) + ' ' + r1(Y) + ' 0 0 1 ' + r1(cx + X * Math.cos(a2)) + ' ' + r1(cy + Y * Math.sin(a2)), size: rx * ry * 3.1 };
    }
    if ((m = /^M([-\d.]+) ([-\d.]+) h([\d.]+) q([\d.]+) 0 [\d.]+ [\d.]+ v([\d.]+) /.exec(p)) && / Z$/.test(p)) {
      var q = +m[4], w = +m[3] + 2 * q, h = +m[5] + 2 * q, x = +m[1] - q, y = +m[2];
      if (Math.min(w, h) < 22) return null;
      return { d: 'M' + r1(x + w + g) + ' ' + r1(y + q + g) + ' V' + r1(y + h - q) + ' Q' + r1(x + w + g) + ' ' + r1(y + h + g) + ' ' + r1(x + w - q) + ' ' + r1(y + h + g) + ' H' + r1(x + q + g), size: w * h };
    }
    if (!/ Z$/.test(p) || /[aAcChHvVsStT]/.test(p)) return null;
    /* Polygone : M x y L x y … Z, ou la même forme aux coins arrondis (les points de contrôle Q sont les sommets). */
    var ptsL = [], re = /([MLQ])([-\d.]+) ([-\d.]+)(?: ([-\d.]+) ([-\d.]+))?/g, t, hasQ = / Q/.test(p);
    while ((t = re.exec(p))) { if (hasQ ? t[1] === 'Q' : true) ptsL.push([+t[2], +t[3]]); }
    if (ptsL.length < 3) return null;
    var area = 0, n = ptsL.length, i;
    for (i = 0; i < n; i++) { var A = ptsL[i], B = ptsL[(i + 1) % n]; area += A[0] * B[1] - B[0] * A[1]; }
    if (Math.abs(area) / 2 < 500) return null;
    var sign = area > 0 ? 1 : -1, runs = [], cur = null;
    for (i = 0; i < n; i++) {
      var a = ptsL[i], b2 = ptsL[(i + 1) % n], dx = b2[0] - a[0], dy = b2[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = sign * dy / len, ny = -sign * dx / len; /* la normale qui sort de la forme */
      if (nx + ny > 0.35) { if (!cur) { cur = [a]; runs.push(cur); } cur.push(b2); } else cur = null;
    }
    if (runs.length > 1 && runs[0][0] === ptsL[0] && runs[runs.length - 1][runs[runs.length - 1].length - 1] === ptsL[0]) { runs[0] = runs.pop().concat(runs[0].slice(1)); }
    if (!runs.length) return null;
    var out = runs.map(function (run) { return run.map(function (pt, k) { return (k ? 'L' : 'M') + r1(pt[0] + g * 0.8) + ' ' + r1(pt[1] + g * 0.8); }).join(' '); }).join(' ');
    return { d: out, size: Math.abs(area) / 2 };
  }
  function addShadows(cards) {
    cards.forEach(function (c) {
      if (/^(base|outil|page|emo)$/.test(c.cat)) return; /* ces fiches enseignent déjà leurs propres traits */
      var found = [];
      c.steps.forEach(function (s) {
        s.p.forEach(function (x) {
          var p = typeof x === 'string' ? x : (!x.txt && !x.f && !x.o && (x.sw == null || x.sw >= 3) ? x.d : null);
          var sh = p && shadowOf(p);
          if (sh) found.push(sh);
        });
      });
      if (!found.length) return;
      found.sort(function (a, b) { return b.size - a.size; });
      c.steps.push({ t: 'Au feutre gris : une ombre à droite et en dessous. Toujours du même côté !', shade: 1,
        p: found.slice(0, 3).map(function (sh) { return { d: sh.d, c: '#b3bccd', sw: 7 }; }) });
    });
  }
  /* Styles en couleurs : la dernière étape, c'est le coloriage. */
  function tint(hex) { /* la même couleur, très claire */
    var n = parseInt(hex.slice(1), 16), m = function (v) { return Math.round(v + (255 - v) * 0.72); };
    return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')';
  }
  var CLOSED = /( Z$)|(a[\d.]+ [\d.]+ 0 1 1 [-\d.]+ 0$)/;
  function addColoring(cards) {
    cards.forEach(function (c) {
      if (/^(base|outil|page|emo)$/.test(c.cat)) return;
      var person = c.steps.some(function (s) { return s.p.some(function (x) { return x && x.paint; }); });
      /* Les objets : chaque forme fermée tracée en couleur reçoit sa couleur en clair, glissée sous le dessin. */
      var under = [];
      c.steps.forEach(function (s) {
        s.p.forEach(function (x) {
          if (!x || typeof x === 'string' || x.txt || x.f || x.paint || x.fill || x.o || x.bg || !x.d || !/^#[0-9a-f]{6}$/i.test(x.c || '')) return;
          if (CLOSED.test(x.d)) under.push({ d: x.d, fill: tint(x.c), c: 'none', sw: 0.1, paint: 2 });
        });
      });
      if (!person && !under.length) return;
      if (under.length) c.steps[0].p = under.concat(c.steps[0].p);
      c.steps.push({ t: person ? (under.length ? 'Maintenant, colorie : la peau, les cheveux, les habits et le décor.' : 'Maintenant, colorie : la peau, les cheveux et les habits.') : 'Maintenant, colorie, sans appuyer trop fort.', color: 1, p: [] });
    });
  }

  /* Épaisseur du feutre selon la taille du personnage : 1 = feutre normal. */
  function thinK(s) { return Math.max(0.5, Math.min(1, 0.15 + 0.85 * (s || 1))); }
  function thin(items, k, pen) {
    var one = function (x) {
      if (Array.isArray(x)) return x.map(one);
      if (typeof x === 'string') return { d: x, sw: r1(pen * k) };
      if (!x || x.txt || !x.d) return x;
      var y = {}; for (var key in x) y[key] = x[key];
      y.sw = r1((x.sw != null ? x.sw : (x.f ? 2 : pen)) * k);
      return y;
    };
    return Array.isArray(items) ? items.map(one) : one(items);
  }
  /* Chaque trait d'un bonhomme porte une étiquette (g : quel bonhomme, quelle partie).
     Elle sert à découper une étape trop chargée en petites étapes : le corps, la tête, les jambes, les bras (voir add dans cards.js). */
  var FID = 0;
  function tag(items, fid, part, robe) {
    var one = function (x) {
      if (Array.isArray(x)) return x.map(one);
      if (typeof x === 'string') return { d: x, g: [fid, part, robe] };
      if (!x) return x;
      var y = {}; for (var key in x) y[key] = x[key];
      y.g = [fid, part, robe]; return y;
    };
    return Array.isArray(items) ? items.map(one) : one(items);
  }
  function slimFig(raw, pen) {
    return function (o) {
      var f = raw(o), k = thinK(f.pts.s), fid = ++FID, robe = o && o.robe ? 1 : 0;
      f.pts.fid = fid;
      ['body', 'head', 'legs', 'arms'].forEach(function (part) { f[part] = tag(k < 1 ? thin(f[part], k, pen) : f[part], fid, part, robe); });
      return f;
    };
  }
  function slimPart(raw, pen, name) {
    return function (f, a) {
      var out = raw(f, a), k = thinK(f.pts.s);
      if (k < 1) out = thin(out, k, pen);
      return f.pts.fid ? tag(out, f.pts.fid, name || 'face', 0) : out;
    };
  }

  var LIST = [
    { id: 'doux', n: 'Trait doux', d: 'Coins et coudes arrondis. Le plus simple à refaire.', bricks: { fig: douxFig, face: douxFace, nose: douxNose, beard: douxBeard, figSteps: stepsWith('Un rectangle aux coins ronds : le corps.', 'Un grand rectangle aux coins ronds, plus large en bas : la robe.', 'Deux jambes, avec les pieds.') } },
    { id: 'kawaii', n: 'Kawaii', d: 'Grosse tête, grands yeux, couleurs douces.', color: 1, bricks: toon(TOON.kawaii) },
    { id: 'manga', n: 'BD / manga', d: 'Mèches pointues, grands yeux, couleurs vives.', color: 1, bricks: toon(TOON.manga) },
    { id: 'sketch', n: 'Sketchnote', d: 'Gros feutre noir et ombre grise, comme dans un carnet.', shade: 1, bricks: { fig: douxFig, face: douxFace, nose: douxNose, beard: douxBeard, figSteps: stepsWith('Un rectangle aux coins ronds : le corps.', 'Un grand rectangle aux coins ronds, plus large en bas : la robe.', 'Deux jambes, avec les pieds.') } },
    { id: 'baton', n: 'Bonhomme-bâton', d: 'Un seul trait pour le corps. Le plus rapide.', bricks: { fig: batonFig, face: douxFace, nose: douxNose, beard: douxBeard, figSteps: batonSteps } }
  ];
  var BYID = {}; LIST.forEach(function (s) { BYID[s.id] = s; });

  /* Change de style et reconstruit tous les dessins. opt.shadow = false : sketchnote sans ombres. */
  function setStyle(id, opt) {
    var st = id === 'base' ? { id: 'base', bricks: {} } : (BYID[id] || LIST[0]); /* « base » : les briques d'origine, pour la planche de contrôle */
    BRICKS.forEach(function (k) { d[k] = st.bricks[k] || BASE[k]; });
    /* Un petit personnage se dessine avec un feutre plus fin, sinon son visage se bouche. */
    var pen = st.id === 'sketch' ? 5.8 : 5;
    d.fig = slimFig(d.fig, pen);
    ['face', 'nose', 'beard', 'hair', 'crownOn'].forEach(function (name) { d[name] = slimPart(d[name], pen, name); });
    count = 0; FID = 0;
    DTF.STYLE = st.id;
    DTF.build();
    if (st.color) addColoring(DTF.CARDS);
    if (st.shade && !(opt && opt.shadow === false)) addShadows(DTF.CARDS);
    return st;
  }
  /* ================= LE BONHOMME HARICOT : la tête et le corps en une seule forme ================= */
  function haricotFig(o) {
    var b = bones(o, 13, 13, 13), s = b.s, O = b.o, top = -b.bl - 26 * s;
    var shape = soft([b.rot(-13 * s, top), b.rot(11 * s, top), b.rot(20 * s, top * 0.5), b.rot(15 * s, 0), b.rot(-15 * s, 0), b.rot(-9 * s, top * 0.5)], 14 * s);
    var aL = b.seg(b.rot(-12 * s, -b.bl + 8 * s), O.aL || [-20, -8], b.al), aR = b.seg(b.rot(16 * s, -b.bl + 8 * s), O.aR || [20, 8], b.al);
    var lL = b.seg(b.rot(-7 * s, 0), O.lL || [0, 0], b.ll), lR = b.seg(b.rot(7 * s, 0), O.lR || [0, 0], b.ll);
    var leg = function (q) { return limb(q, s, flat(q) ? 0 : 1, b.dir); };
    var p = pts(b, aL, aR, lL, lR); p.h = b.rot(0, top + 15 * s); p.r = 12 * s;
    return { body: [shape], head: [], legs: [leg(lL), leg(lR)], arms: [limb(aL, s), limb(aR, s)], pts: p };
  }
  /* Les façons de dessiner un bonhomme, toujours les mêmes quel que soit le style choisi (fiches « Choisis ton bonhomme »). */
  DTF.FIGS = { rect: slimFig(douxFig, 5), baton: slimFig(batonFig, 5), haricot: slimFig(haricotFig, 5), face: slimPart(douxFace, 5), nose: slimPart(douxNose, 5), thin: thin, thinK: thinK };
  DTF.STYLES = LIST;
  DTF.setStyle = setStyle;
  DTF.shadowOf = shadowOf;
})();
