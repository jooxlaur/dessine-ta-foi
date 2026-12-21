/* Dessine ta foi — outils de dessin.
   Tout dessin est une liste d'étapes ; chaque étape est une liste de traits.
   Un trait est un chemin SVG (texte) ou { d: chemin, f: 1 } pour une forme pleine (un point).
   Le cadre de dessin fait 200 x 200. */
(function () {
  'use strict';
  var r1 = function (n) { return Math.round(n * 10) / 10; };

  /* Ligne brisée : L(x1, y1, x2, y2, ...) */
  function L() {
    var a = arguments, d = 'M' + r1(a[0]) + ' ' + r1(a[1]);
    for (var i = 2; i < a.length; i += 2) d += ' L' + r1(a[i]) + ' ' + r1(a[i + 1]);
    return d;
  }
  /* Forme fermée */
  function Z() { return L.apply(null, arguments) + ' Z'; }
  /* Ovale et rond */
  function E(cx, cy, rx, ry) {
    return 'M' + r1(cx - rx) + ' ' + r1(cy) + ' a' + r1(rx) + ' ' + r1(ry) + ' 0 1 1 ' + r1(2 * rx) + ' 0 a' + r1(rx) + ' ' + r1(ry) + ' 0 1 1 ' + r1(-2 * rx) + ' 0';
  }
  function C(cx, cy, r) { return E(cx, cy, r, r); }
  /* Rectangle aux coins doux */
  function R(x, y, w, h, q) {
    q = q == null ? 5 : q;
    return 'M' + (x + q) + ' ' + y + ' h' + (w - 2 * q) + ' q' + q + ' 0 ' + q + ' ' + q + ' v' + (h - 2 * q) + ' q0 ' + q + ' ' + (-q) + ' ' + q +
      ' h' + (-(w - 2 * q)) + ' q' + (-q) + ' 0 ' + (-q) + ' ' + (-q) + ' v' + (-(h - 2 * q)) + ' q0 ' + (-q) + ' ' + q + ' ' + (-q) + ' Z';
  }
  /* Point plein */
  function D(cx, cy, r) { return { d: C(cx, cy, r || 4), f: 1 }; }
  /* Courbe simple : départ, point qui tire la courbe, arrivée */
  function Q(x1, y1, cx, cy, x2, y2) { return 'M' + r1(x1) + ' ' + r1(y1) + ' Q' + r1(cx) + ' ' + r1(cy) + ' ' + r1(x2) + ' ' + r1(y2); }
  function heart(cx, cy, s) {
    return 'M' + r1(cx) + ' ' + r1(cy + s * 0.9) +
      ' C' + r1(cx - s * 1.6) + ' ' + r1(cy - s * 0.3) + ' ' + r1(cx - s * 0.7) + ' ' + r1(cy - s * 1.3) + ' ' + r1(cx) + ' ' + r1(cy - s * 0.4) +
      ' C' + r1(cx + s * 0.7) + ' ' + r1(cy - s * 1.3) + ' ' + r1(cx + s * 1.6) + ' ' + r1(cy - s * 0.3) + ' ' + r1(cx) + ' ' + r1(cy + s * 0.9) + ' Z';
  }
  function star(cx, cy, ro, ri) {
    ri = ri || ro * 0.42;
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro;
      pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    return Z.apply(null, pts);
  }
  /* Rayons autour d'un centre : angles en degrés, 0 = vers le haut */
  function rays(cx, cy, ra, rb, angles) {
    return angles.map(function (deg) {
      var a = (deg - 90) * Math.PI / 180;
      return L(cx + ra * Math.cos(a), cy + ra * Math.sin(a), cx + rb * Math.cos(a), cy + rb * Math.sin(a));
    });
  }
  /* Flèche : un trait puis sa pointe */
  function arrow(x1, y1, x2, y2, h) {
    h = h || 10;
    var a = Math.atan2(y2 - y1, x2 - x1);
    return [L(x1, y1, x2, y2),
      L(x2 - h * Math.cos(a - 0.6), y2 - h * Math.sin(a - 0.6), x2, y2, x2 - h * Math.cos(a + 0.6), y2 - h * Math.sin(a + 0.6))];
  }
  /* Nuage en bosses */
  function cloud(cx, cy, w, h) {
    var x = cx - w / 2, y = cy + h / 2;
    return 'M' + r1(x + w * 0.2) + ' ' + r1(y) + ' q' + r1(-w * 0.22) + ' ' + r1(-h * 0.05) + ' ' + r1(-w * 0.16) + ' ' + r1(-h * 0.42) +
      ' q' + r1(w * 0.02) + ' ' + r1(-h * 0.4) + ' ' + r1(w * 0.26) + ' ' + r1(-h * 0.3) +
      ' q' + r1(w * 0.16) + ' ' + r1(-h * 0.42) + ' ' + r1(w * 0.36) + ' ' + r1(-h * 0.08) +
      ' q' + r1(w * 0.3) + ' ' + r1(-h * 0.1) + ' ' + r1(w * 0.26) + ' ' + r1(h * 0.34) +
      ' q' + r1(w * 0.16) + ' ' + r1(h * 0.34) + ' ' + r1(-w * 0.1) + ' ' + r1(h * 0.46) + ' Z';
  }

  /* ---------- Le bonhomme articulé (méthode du rectangle) ----------
     o.x, o.y : milieu du bas du corps.   o.s : taille.   o.lean : penché (degrés, + = vers la droite).
     o.robe : longue robe au lieu de jambes.   o.dir : 1 regarde à droite, -1 à gauche.
     o.aL, o.aR, o.lL, o.lR : [angle du haut, angle du bas] pour chaque bras et jambe.
        0 = vers le bas, 90 = vers la droite, -90 = vers la gauche, 180 = vers le haut.
     Rend { body, head, legs, arms, pts } ; pts donne la tête, les mains et les pieds pour poser un accessoire. */
  function fig(o) {
    o = o || {};
    var s = o.s || 1, robe = !!o.robe, dir = o.dir || 1;
    var x = o.x == null ? 100 : o.x, y = o.y == null ? (robe ? 150 : 118) : o.y;
    var lean = (o.lean || 0) * Math.PI / 180;
    var bl = (robe ? 72 : 40) * s, tw = 11 * s, bw = (robe ? 17 : 11) * s;
    var rot = function (dx, dy) { return [x + dx * Math.cos(lean) - dy * Math.sin(lean), y + dx * Math.sin(lean) + dy * Math.cos(lean)]; };
    var v = function (p, deg, len) { var a = deg * Math.PI / 180; return [p[0] + len * Math.sin(a), p[1] + len * Math.cos(a)]; };
    var tl = rot(-tw, -bl), tr = rot(tw, -bl), br = rot(bw, 0), blp = rot(-bw, 0);
    var T = rot(0, -bl), N = rot(0, -bl - 5 * s), H = rot(0, -bl - 20 * s), hr = 15 * s;
    var body = [Z(tl[0], tl[1], tr[0], tr[1], br[0], br[1], blp[0], blp[1])];
    var head = [L(T[0], T[1], N[0], N[1]), C(H[0], H[1], hr)];
    var limb = function (p, ang, len) { var p1 = v(p, ang[0], len), p2 = v(p1, ang[1], len); return [p, p1, p2]; };
    var al = 19 * s, ll = (robe ? 5 : 21) * s;
    var SL = rot(-tw, -bl + 4 * s), SR = rot(tw, -bl + 4 * s);
    var HL = rot(-bw * 0.6, 0), HR = rot(bw * 0.6, 0);
    var aL = limb(SL, o.aL || [-20, -8], al), aR = limb(SR, o.aR || [20, 8], al);
    var lL = limb(HL, o.lL || [0, 0], ll), lR = limb(HR, o.lR || [0, 0], ll);
    var path = function (q, foot) {
      var d = [q[0][0], q[0][1], q[1][0], q[1][1], q[2][0], q[2][1]];
      if (foot) d.push(q[2][0] + 7 * s * dir, q[2][1]);
      return L.apply(null, d);
    };
    return {
      body: body, head: head, legs: [path(lL, 1), path(lR, 1)], arms: [path(aL), path(aR)],
      pts: { h: H, r: hr, T: T, hl: aL[2], hr: aR[2], el: aL[1], er: aR[1], fl: lL[2], fr: lR[2], s: s, dir: dir }
    };
  }
  /* Visage simple posé sur un bonhomme : deux yeux et une bouche, tournés du côté où il regarde */
  function face(f, mood) {
    var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.18;
    var out = [D(h[0] - r * 0.36 + k, h[1] - r * 0.12, r * 0.13), D(h[0] + r * 0.36 + k, h[1] - r * 0.12, r * 0.13)];
    var y = h[1] + r * 0.36;
    if (mood === 'triste') out.push(Q(h[0] - r * 0.4 + k, y + r * 0.2, h[0] + k, y - r * 0.15, h[0] + r * 0.4 + k, y + r * 0.2));
    else if (mood === 'oh') out.push(C(h[0] + k, y + r * 0.08, r * 0.18));
    else if (mood === 'calme') out.push(L(h[0] - r * 0.3 + k, y + r * 0.05, h[0] + r * 0.3 + k, y + r * 0.05));
    else out.push(Q(h[0] - r * 0.42 + k, y - r * 0.05, h[0] + k, y + r * 0.42, h[0] + r * 0.42 + k, y - r * 0.05));
    return out;
  }
  /* Le nez : un petit trait qui montre de quel côté le bonhomme regarde (étape 6 de la méthode de Dave Gray) */
  function nose(f) {
    var h = f.pts.h, r = f.pts.r, d = f.pts.dir;
    return L(h[0] + d * r * 0.18, h[1] - r * 0.02, h[0] + d * r * 0.42, h[1] + r * 0.14);
  }
  /* Barbe : un U sous la tête */
  function beard(f, short) {
    var h = f.pts.h, r = f.pts.r, k = f.pts.dir * r * 0.18;
    return [D(h[0] - r * 0.36 + k, h[1] - r * 0.15, r * 0.13), D(h[0] + r * 0.36 + k, h[1] - r * 0.15, r * 0.13),
      Q(h[0] - r * 0.92, h[1] + r * 0.4, h[0], h[1] + r * (short ? 2.2 : 3.1), h[0] + r * 0.92, h[1] + r * 0.4)];
  }
  /* Cheveux longs : deux courbes de chaque côté de la tête */
  function hair(f) {
    var h = f.pts.h, r = f.pts.r;
    return [Q(h[0] - r * 0.7, h[1] - r * 0.75, h[0] - r * 1.7, h[1] + r * 0.2, h[0] - r * 1.25, h[1] + r * 1.7),
      Q(h[0] + r * 0.7, h[1] - r * 0.75, h[0] + r * 1.7, h[1] + r * 0.2, h[0] + r * 1.25, h[1] + r * 1.7)];
  }
  /* Petite couronne posée sur la tête */
  function crownOn(f) {
    var h = f.pts.h, r = f.pts.r, y = h[1] - r * 0.85;
    return L(h[0] - r * 0.8, y, h[0] - r * 0.8, y - r * 0.9, h[0] - r * 0.35, y - r * 0.4, h[0], y - r * 1.0, h[0] + r * 0.35, y - r * 0.4, h[0] + r * 0.8, y - r * 0.9, h[0] + r * 0.8, y);
  }
  /* Les étapes d'un bonhomme, dans l'ordre de la méthode du rectangle */
  function figSteps(f, robe, extra) {
    var st = [
      { t: robe ? 'Un grand rectangle, plus large en bas : la robe.' : 'Un rectangle : le corps.', p: f.body },
      { t: 'Un petit cou et un rond : la tête.', p: f.head },
      { t: robe ? 'Deux petits pieds.' : 'Deux jambes, avec les pieds.', p: f.legs },
      { t: 'Deux bras.', p: f.arms }
    ];
    return st.concat(extra || []);
  }

  window.DTF = window.DTF || {};
  window.DTF.draw = { L: L, Z: Z, E: E, C: C, R: R, D: D, Q: Q, heart: heart, star: star, rays: rays, arrow: arrow, cloud: cloud,
    fig: fig, face: face, nose: nose, beard: beard, hair: hair, crownOn: crownOn, figSteps: figSteps };
})();
