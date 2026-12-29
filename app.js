/* SMJ 3D — visionneuse des assemblages SMJ (codes QR des plans, fichiers de job .smj3d).
   Aucune bibliothèque externe, aucun compte, rien envoyé sur Internet : tout reste sur le téléphone. */
"use strict";
const VERSION_APP = "1.0.85";

/* ================================================================ L'OUVERTURE (Jean-Julien 2026-12-27 : « J'aimerais avoir cette animation dans SMJ 3D aussi à l'ouverture »)
   La même que celle de SMJ sur le PC (smj/demarrage.py, mêmes nombres : un changement là-bas se refait ici) : un point blanc, une ligne, une plaque,
   l'escalier marche par marche, la cage en U, les marches deviennent les barreaux de l'échelle, le cube, S M J. 8 secondes. Téléphone en hauteur : S M J
   sous le cube. L'application se prépare derrière. Une fois par ouverture : la page que la mise à jour recharge ne la rejoue pas. */
const ouverture = (() => {
  const LONG = [[0, 0], [.09, 2.2], [.58, 1.95], [.63, 1.9], [.81, .26], [.89, .26], [1, 1]], LARG = [[0, 0], [.055, 0], [.17, .78], [.36, .78], [.48, 1.45], [.61, 1.45], [.78, 1], [1, 1]],
    PLAQUE = [[0, 0], [.07, 0], [.17, .2], [1, .2]], NB = 6, PAS = .15, VOLEE1 = [.145, .027, .10], VOLEE2 = [.425, .024, .085], DERRIERE = [.35, .45, .615, .735],
    REDRESSE = [.65, .805], OUVRE = [.738, .842], FERME = [.885, 1], ECHELLE = 2.35, CUBE = .93;
  // (2026-12-28) l'escalier complet attend ses garde-corps ; les barotins de l'échelle sont ronds ; la vue tourne dans un seul sens et finit en face, sur le logo
  const TEMPS = [[0, 0], [.455, .605], [.635, .622], [.835, .848], [.905, .884], [1, 1]], GC = [.447, .0062, .055], GC_FIN = [.635, .715], GC_H = .50,
    ROND = [.785, .848, .884, .955], BAROTIN = .125, TOURNE = [[0, -43], [.10, -41], [.72, -9], [.985, 0], [1, 0]];
  const FONDU = 560, installee = /Android/.test(navigator.userAgent) && matchMedia("(display-mode:standalone)").matches;
  const POINT = installee ? FONDU + 105 : 275, BOUGE = 6900 - POINT, FIN = 7700, TOTAL = 8000, DEPART = .03;             // ms : le point seul, le mouvement, le logo complet jusqu'à FIN, il s'efface
  const FOND = "#141414", DESSUS = [240, 132, 58], DROITE = [199, 95, 27], GAUCHE = [147, 69, 15], CLAIR = [222, 114, 44], SOMBRE = [96, 44, 10], BLANC = "#F5F5F5", ORANGE = "#E8772A", RAIL = "#333333";
  const SMJ = ["M148.10 21.00Q143.32 21.00 138.94 19.63Q134.57 18.26 132.00 16.10L134.62 10.21Q137.07 12.13 140.69 13.42Q144.31 14.70 148.10 14.70Q151.31 14.70 153.29 14.00Q155.27 13.30 156.21 12.10Q157.14 10.91 157.14 9.39Q157.14 7.53 155.80 6.39Q154.46 5.25 152.33 4.58Q150.20 3.91 147.60 3.33Q145.01 2.74 142.41 1.95Q139.82 1.17 137.69 -0.09Q135.56 -1.34 134.22 -3.44Q132.87 -5.54 132.87 -8.81Q132.87 -12.13 134.65 -14.90Q136.43 -17.68 140.08 -19.34Q143.72 -21.00 149.32 -21.00Q153.00 -21.00 156.62 -20.07Q160.23 -19.13 162.92 -17.38L160.52 -11.49Q157.78 -13.12 154.87 -13.91Q151.95 -14.70 149.27 -14.70Q146.12 -14.70 144.16 -13.94Q142.21 -13.18 141.30 -11.96Q140.40 -10.73 140.40 -9.16Q140.40 -7.29 141.71 -6.15Q143.02 -5.02 145.15 -4.38Q147.28 -3.73 149.91 -3.12Q152.53 -2.51 155.13 -1.75Q157.72 -0.99 159.85 0.23Q161.98 1.46 163.30 3.56Q164.61 5.66 164.61 8.87Q164.61 12.13 162.83 14.90Q161.05 17.68 157.38 19.34Q153.70 21.00 148.10 21.00Z", "M189.11 20.42V-20.42H195.35L213.20 9.39H209.93L227.49 -20.42H233.73L233.79 20.42H226.62L226.56 -9.16H228.07L213.14 15.75H209.76L194.59 -9.16H196.34V20.42Z", "M270.89 21.00Q266.98 21.00 263.69 19.48Q260.39 17.97 258.29 15.11L262.61 9.92Q264.30 12.25 266.31 13.42Q268.32 14.58 270.72 14.58Q277.07 14.58 277.07 7.06V-14.06H262.55V-20.42H284.66V6.65Q284.66 13.88 281.13 17.44Q277.60 21.00 270.89 21.00Z"];
  const borne = u => Math.min(1, Math.max(0, u));
  const doux = (t, a, b) => { const u = borne((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
  const courbe = (K, t) => {                              // courbe lisse par les points K, sans jamais dépasser
    const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
    const d = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
    const p = i => i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    let i = 0; while (i < n - 2 && K[i + 1][0] <= t) i++;
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h;
    return (1 + 2 * u) * (1 - u) ** 2 * K[i][1] + u * (1 - u) ** 2 * h * p(i) + u * u * (3 - 2 * u) * K[i + 1][1] + u * u * (u - 1) * h * p(i + 1);
  };
  const angle = t => { const a = courbe(TOURNE, t) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
  const vue = (x, y, z, c = 1, s = 0) => { const a = x * c - y * s, b = x * s + y * c; return [(a - b) * .8660254, (a + b) * .5 - z]; };
  const teinte = (nx, ny, nz, c = 1, s = 0) => {          // la couleur d'une face selon où elle regarde ; de face : les 3 oranges du logo
    const x = nx * c - ny * s, y = nx * s + ny * c, A = x > 0 ? DROITE : SOMBRE, B = y > 0 ? GAUCHE : CLAIR, C = nz > 0 ? DESSUS : SOMBRE;
    return `rgb(${[0, 1, 2].map(i => Math.round(A[i] * x * x + B[i] * y * y + C[i] * nz * nz))})`;
  };
  const barotin = ([x0, x1, y0, y1, z0, z1], u, milieu) => {                  // une marche qui s'arrondit : 0, la boîte ; 1, une barre ronde ; avec ses faces
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2 + (milieu - (z0 + z1) / 2) * u, a = (x1 - x0) / 2 * (1 - u) + BAROTIN / 2 * u, c = (z1 - z0) / 2 * (1 - u) + BAROTIN / 2 * u, r = Math.min(a, c) * u, P = [], F = [];
    [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([sx, sz], k) => { for (let j = 0; j < 9; j++){ const q = (k - 1 + j / 8) * Math.PI / 2; P.push([cx + sx * (a - r) + r * Math.cos(q), cz + sz * (c - r) + r * Math.sin(q)]); } });
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], nx = q[1] - p[1], nz = p[0] - q[0], g = Math.hypot(nx, nz); if (g > 1e-7) F.push([p[0], p[1], q[0], q[1], nx / g, nz / g]); });
    return [cx - a, cx + a, y0, y1, cz - c, cz + c, F];
  };
  const forme0 = t => {                                    // [boîtes de l'arrière vers l'avant, lignes blanches, points]
    const x = courbe(LONG, t), y = courbe(LARG, t), n = NB, I = [...Array(n).keys()];
    if (t >= 1 || t <= VOLEE1[0]){
      const h = t >= 1 ? 1 : courbe(PLAQUE, t), A = [x, y, h], G = [0, y, h], D = [x, 0, h], P = [x, y, 0];
      return [[[0, x, 0, y, 0, h]], [[A, G], [A, D], [A, P]], [A, G, D, P]];
    }
    const base = courbe(PLAQUE, t), ferme = doux(t, ...FERME), monte = (V, k) => doux(t, V[0] + V[1] * k, V[0] + V[1] * k + V[2]);
    const somme = (V, m) => { let s = 0; for (let k = 0; k < m; k++) s += monte(V, k); return PAS * s; };
    const haut = ECHELLE + (1 - ECHELLE) * ferme, r = doux(t, ...REDRESSE), o = doux(t, ...OUVRE);
    const M = I.map(i => { const a = base + somme(VOLEE1, n - 1 - i); return a + ((n - i) * haut / n - a) * r; }), X = [...I, n].map(i => x * i / n);
    const plein = doux(t, DERRIERE[0], DERRIERE[1]), fond = doux(t, DERRIERE[2], DERRIERE[3]);
    let B = [], y0 = 0, V = null;
    if (plein > 0 && fond < 1){
      y0 = y * .5 * plein;
      V = I.map(i => { const a = base + (M[0] - base) * plein + somme(VOLEE2, i + 1); return a + (M[i] - a) * fond; });
      B = I.map(i => [X[i], X[i + 1], 0, y0, 0, V[i]]);
    }
    const S = M.map(a => a + (haut - a) * o);
    if (o <= 0) B.push(...I.map(i => [X[i], X[i + 1], y0, y, 0, M[i]]));
    else {
      const q = .11 * (y - y0), e = haut * (.03 + (1 / n - .03) * ferme), c = doux(t, (OUVRE[0] + OUVRE[1]) / 2, OUVRE[1] + .02);
      let R = I.map(i => [X[i] * (1 - c), X[i + 1] + (x - X[i + 1]) * c, y0 + q, y - q, (M[i] - e) * o, M[i]]);
      const rond = doux(t, ROND[0], ROND[1]) * (1 - doux(t, ROND[2], ROND[3])); if (rond > 0) R = R.map((b, i) => barotin(b, rond, M[i] - haut / n / 2));
      B.push(...I.map(i => [X[i], X[i + 1], y0, y0 + q, 0, S[i]]), ...(o < 1 ? R : R.reverse()), ...I.map(i => [X[i], X[i + 1], y - q, y, 0, S[i]]));
    }
    const cote = []; for (let i = n - 1; i >= 0; i--) cote.push([X[i + 1], y, S[i]], [X[i], y, S[i]]);
    const A = cote[0], P = [x, y, 0], bout = [A, [x, y0, S[n - 1]]]; if (V && y0 > 0) bout.push([x, y0, V[n - 1]], [x, 0, V[n - 1]]);
    const marches = I.map(i => [(X[n - 1 - i] + X[n - i]) / 2, y, S[n - 1 - i]]), haute = y0 > 0 ? I.map(i => [(X[i] + X[i + 1]) / 2, y0, V[i]]) : [];      // le milieu des marches, en montant
    return [B, [cote, bout, [A, P]], [A, cote[cote.length - 1], bout[bout.length - 1], P], marches, haute];
  };
  const forme = t => {                                    // … et les garde-corps, par volée : [x, y, z du pied, hauteur, 0 à 1]
    const r = forme0(courbe(TEMPS, t)); if (r.length === 3 || !(t > GC[0] && t < GC_FIN[1])) return [r[0], r[1], r[2], []];
    const retire = 1 - doux(t, ...GC_FIN), G = [];
    for (const [m, k0] of [[r[4], NB], [r[3], 0]]){
      const g = m.map((_, k) => doux(t, GC[0] + GC[1] * (k0 + k), GC[0] + GC[1] * (k0 + k) + GC[2]) * retire);
      if (m.length && Math.max(...g) > 0) G.push(m.map((a, k) => [...a, GC_H * g[k], g[k]]));
    }
    return [r[0], r[1], r[2], G];
  };
  const centres = () => {                                 // le milieu de la forme à chaque moment, adouci : elle reste à sa place sans secousse
    const n = 160, r = 7, c = [], g = []; for (let d = -r; d <= r; d++) g.push(Math.exp(-((d / 3) ** 2) / 2));
    for (let i = 0; i <= n; i++){
      let a = 1e9, b = -1e9, e = 1e9, f = -1e9;
      const f0 = forme(i / n), cs = angle(i / n), T = f0[0].concat(...f0[3].map(g => g.map(q => [q[0], q[0], q[1], q[1], q[2], q[2] + q[3]])));
      for (const q of T) for (let m = 0; m < 8; m++){ const v = vue(q[m & 1], q[2 + (m >> 1 & 1)], q[4 + (m >> 2)], ...cs); a = Math.min(a, v[0]); b = Math.max(b, v[0]); e = Math.min(e, v[1]); f = Math.max(f, v[1]); }
      c.push([(a + b) / 2, (e + f) / 2]);
    }
    const G = g.reduce((s, v) => s + v, 0);
    return c.map((_, i) => [0, 1].map(k => { let s = 0; g.forEach((v, j) => { s += v * c[Math.min(n, Math.max(0, i + j - r))][k]; }); s /= G; return s + (c[n][k] - s) * doux(i, n - 2 * r, n); }));
  };
  const o = {active: false, fin: [], forme, centres, angle, apres(f){ if (o.active) o.fin.push(f); else f(); }};       // (`apres` : ce qui doit attendre la fin de l'animation)
  const boite = document.getElementById("ouverture"); if (!boite) return o;
  let deja = false; try { deja = sessionStorage.getItem("smj3d.ouverture") === "1"; sessionStorage.setItem("smj3d.ouverture", "1"); } catch (e) { /* (téléphone qui ne garde rien : on la joue) */ }
  if (deja || matchMedia("(prefers-reduced-motion:reduce)").matches){ boite.remove(); return o; }
  const toile = boite.firstElementChild, g = toile.getContext("2d"), C = centres(), traces = SMJ.map(d => new Path2D(d)), t0 = performance.now();
  let garde = 0;
  /* L'ÉCRAN D'ANDROID (Jean-Julien 2026-12-28 : « Quand j'ouvre SMJ 3D le logo apparaît, je veux pas ça, l'ouverture est l'animation »). Android montre
     toujours l'icône d'une application installée avant de la démarrer : ça ne s'enlève pas. L'animation commence donc EXACTEMENT sur cette image (même
     cube, même place, même fond) et le cube se referme en point blanc : on ne voit qu'une seule animation. Ailleurs (lien, ordinateur) : le point tout de suite. */
  const ICONE = 72.8, DISQUE = 120;      // (mesuré sur son Pixel 8, en px CSS)
  const finir = () => { if (!o.active) return; o.active = false; clearTimeout(garde); boite.remove(); for (const f of o.fin.splice(0)) try { f(); } catch (e) { /* rien */ } };
  const dessiner = ms => {
    const L = boite.clientWidth, H = boite.clientHeight, k = Math.min(3, devicePixelRatio || 1), debout = H > L;
    if (toile.width !== Math.round(L * k) || toile.height !== Math.round(H * k)){ toile.width = Math.round(L * k); toile.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1;
    const ferme = installee ? doux(ms, 0, FONDU) : 1; g.fillStyle = ferme < 1 ? `rgb(${[30, 30, 30].map(c => Math.round(c - 10 * ferme))})` : FOND; g.fillRect(0, 0, L, H);
    const E = debout ? Math.min(L * .2, H * .11) : Math.min(L / 7.6, H / 6.4, 96), cx = debout ? L / 2 : L / 2 - 1.842 * E, cy = debout ? H / 2 - .8 * E : H / 2 - .45 * E;
    const v = borne((ms - POINT) / BOUGE), t = v > 0 ? DEPART + (1 - DEPART) * borne(v / CUBE) : 0, [B, lignes, points, GCS] = forme(t), cs = angle(t), droite = teinte(1, 0, 0, ...cs), gauche = teinte(0, 1, 0, ...cs), i = Math.min(159, Math.floor(t * 160)), u = t * 160 - i;
    const ox = C[i][0] + (C[i + 1][0] - C[i][0]) * u, oy = C[i][1] + (C[i + 1][1] - C[i][1]) * u, p = a => { const b = vue(a[0], a[1], a[2], ...cs); return [cx + (b[0] - ox) * E, cy + (b[1] - oy) * E]; };
    const chemin = q => { g.beginPath(); q.forEach((a, j) => { const b = p(a); if (j) g.lineTo(b[0], b[1]); else g.moveTo(b[0], b[1]); }); };
    const face = (coul, ...q) => { g.fillStyle = g.strokeStyle = coul; chemin(q); g.closePath(); g.fill(); g.stroke(); };
    g.lineJoin = "round"; g.lineCap = "round"; g.lineWidth = .6;             // (le mince contour de la même couleur ferme les joints entre deux faces)
    if (ferme < 1){                                       // le cube d'Android se referme en point, en glissant à la place du point
      const reste = screen.height - H, y0 = debout ? screen.height / 2 - (reste >= 64 ? reste - 24 : Math.max(0, reste)) : H / 2, X = L / 2 + (cx - L / 2) * ferme, Y = y0 + (cy - y0) * ferme;
      const d = g.createLinearGradient(0, y0 - DISQUE, 0, y0 + DISQUE), e = ICONE * (1 - ferme), w = e * .8660254, h = e / 2, r = .13 * (ICONE + (E - ICONE) * ferme);
      d.addColorStop(0, "#3B3B3B"); d.addColorStop(1, "#1E1E1E"); g.globalAlpha = 1 - borne(ferme * 1.6); g.fillStyle = d; g.beginPath(); g.arc(L / 2, y0, DISQUE, 0, 7); g.fill(); g.globalAlpha = 1;
      const poly = (c0, ...q) => { g.fillStyle = `rgb(${c0})`; g.beginPath(); q.forEach((b, j) => { if (j) g.lineTo(X + b[0], Y + b[1]); else g.moveTo(X + b[0], Y + b[1]); }); g.closePath(); g.fill(); };
      poly(GAUCHE, [0, 0], [-w, -h], [-w, h], [0, e]); poly(DROITE, [0, 0], [w, -h], [w, h], [0, e]); poly(DESSUS, [0, 0], [-w, -h], [0, -e], [w, -h]);
      g.strokeStyle = g.fillStyle = BLANC; g.lineWidth = .08 * ICONE;
      for (const b of [[-w, -h], [w, -h], [0, e]]){ g.beginPath(); g.moveTo(X, Y); g.lineTo(X + b[0], Y + b[1]); g.stroke(); g.beginPath(); g.arc(X + b[0], Y + b[1], r, 0, 7); g.fill(); }
      g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
    }
    if (t > 0) for (const [x0, x1, y0, y1, z0, z1, rond] of B){
      if (rond){                                          // un barotin rond, d'un montant à l'autre (seulement ce qui fait face)
        for (const [xa, za, xb, zb, nx, nz] of rond) if (nx * (cs[0] + cs[1]) + nz > 1e-9) face(teinte(nx, 0, nz, ...cs), [xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]);
        continue;
      }
      face(gauche, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]); face(droite, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
      face(`rgb(${DESSUS})`, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    }
    g.strokeStyle = g.fillStyle = BLANC; g.lineWidth = .08 * E;
    if (ferme >= 1) for (const q of lignes){ chemin(q); g.stroke(); }
    for (const G of GCS){                                 // les garde-corps : un barreau par marche, puis la main courante
      const q = G.map(([x, y, z, h, u]) => [p([x, y, z]), p([x, y, z + h]), u]), trait = (a, b, w) => { if (w < .02 * E * .03) return; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      q.forEach(([a, b, u], j) => trait(a, b, E * (j === 0 || j === q.length - 1 ? .05 : .036) * u)); for (let j = 1; j < q.length; j++) trait(q[j - 1][1], q[j][1], E * .055 * Math.min(q[j - 1][2], q[j][2]));
    }
    if (ferme >= 1) for (const a of points){ const b = p(a); g.beginPath(); g.arc(b[0], b[1], .13 * E, 0, 7); g.fill(); }
    const s = debout ? .0144 * E : .02 * E, [d0, d1, d2] = debout ? [.875, .03, .065] : [.83, .04, .09];      // S, M, J (tracés du logo : arête de 50, coin avant à x = 50)
    traces.forEach((d, j) => {
      const w = doux(v, d0 + d1 * j, d0 + d1 * j + d2); if (!w) return;
      g.save(); g.globalAlpha = w; g.translate(debout ? cx - 208.3 * s : cx - 50 * s - .15 * E * (1 - w), debout ? cy + 1.85 * E + .12 * E * (1 - w) : cy); g.scale(s, s); g.fill(d); g.restore();
    });
    g.globalAlpha = installee ? doux(ms, FONDU / 2, FONDU + 200) : 1;
    const f = borne(ms / (POINT + BOUGE)), av = f * f * (3 - 2 * f), lb = 1.36 * E, by = cy + (debout ? 2.95 : 2.25) * E, mx = L / 2;       // la petite barre et le pourcentage
    g.lineWidth = 3; g.strokeStyle = RAIL; g.beginPath(); g.moveTo(mx - lb, by); g.lineTo(mx + lb, by); g.stroke();
    g.strokeStyle = g.fillStyle = ORANGE; g.beginPath(); g.moveTo(mx - lb, by); g.lineTo(mx - lb + 2 * lb * av, by); g.stroke(); g.beginPath(); g.arc(mx - lb + 2 * lb * av, by, 5, 0, 7); g.fill();
    g.fillStyle = "#8C8C8C"; g.font = "13px system-ui,-apple-system,Roboto,sans-serif"; g.textAlign = "center"; g.fillText(Math.round(av * 100) + " %", mx, by + 34);
  };
  o.dessiner = dessiner; o.active = true; garde = setTimeout(finir, TOTAL + 400);             // (page en veille pendant l'animation : on n'est jamais pris derrière)
  const pas = () => {
    if (!o.active) return;
    const ms = performance.now() - t0; if (ms >= TOTAL) return finir();
    dessiner(ms); boite.style.opacity = ms > FIN ? String(1 - (ms - FIN) / (TOTAL - FIN)) : "1"; requestAnimationFrame(pas);
  };
  pas();
  return o;
})();

/* ================================================================ langues */
const TXT = {
  fr: {
    reglages: "Réglages", scanner: "Scanner un code QR", ouvrirFichier: "Ouvrir un fichier de job (.smj3d)",
    mesJobs: "Mes jobs", terminees: "Terminées",
    vide: "Aucune job pour l'instant. Scannez le code QR d'un plan d'assemblage SMJ.",
    viser: "Visez le code QR du plan", photo: "Prendre une photo", annuler: "Annuler",
    dansLaJob: "Dans la job", numeros: "Numéros", numAucun: "aucun", numAsm: "assemblages", numTout: "assemblages et pièces", mesurer: "Mesurer", recentrer: "Recentrer", dalleC: "Dalle de béton", coulisC: "Coulis sans retrait", finiC: "Fini de plancher", enfonc: "Enfoncement", murC: "Mur", parAutre: "par autre", masquerDalle: "Masquer la dalle", masquerMur: "Masquer le mur", murs: "Murs", longueur: "Longueur", poids: "Poids", jobC: "Job", piecesC: "Pièces",
    autoSuppr: "Supprimer du téléphone les jobs pas ouvertes depuis (jours)", jamais: "Jamais",
    unites: "Mesures", imperial: "mm + pieds-pouces",
    noteTerminees: "Une job marquée « Terminée » est supprimée du téléphone 7 jours plus tard.",
    notePrive: "SMJ 3D ne demande aucun compte et n'envoie rien sur Internet : les jobs restent sur ce téléphone.",
    aideTourner: "1 doigt : tourner · 2 doigts : zoomer et déplacer", annLent: "Envoi plus long que d’habitude… garde la page ouverte.", annEnvoi: "Envoi…", annEnvoye: "✓ Envoyé à Claude. Écris-lui : « photo »", annErreur: "L’image n’a pas pu être faite, réessaie.", annAnnuler: "↶ Défaire", annDroite: "╱ Ligne", ann11: "1:1 (vue entière)", annAide: "1 doigt : dessiner · 2 doigts : zoomer et déplacer", annEffacer: "Effacer", annEnvoyer: "Envoyer", annAClaude: "À Claude", annPartager: "Courriel · Texto · Messenger…", annEnregistre2: "Image enregistrée dans tes téléchargements : ouvre ton courriel, tes textos ou Messenger et joins le fichier SMJ_annotation.", annFermer: "Fermer", annApercu: "Ici, ni le partage ni l'enregistrement ne sont permis : fais une capture d'écran de cette image.", annEnregistre: "Image enregistrée dans tes téléchargements : dans la conversation avec Claude, touche + puis joins le fichier SMJ_annotation.", directe: "Directe", aideMesurer: "Mesurer : touchez 2 points", angle: "Angle", aideAngle: "Angle : touchez 3 points, le 2e est le sommet", ancrage: "Ancrage", boulon: "Boulon", dansLaJobN: n => n + " de ce type dans la vue",
    mesPlan: "Mesurer : posez le doigt, glissez avec la loupe, levez-le pour poser le point (2 points, accrochés au coin le plus proche). 2 doigts : zoomer et déplacer.", mesAngle: "Angle : 3 points, le 2e est le sommet (posez, glissez avec la loupe, levez). 2 doigts : zoomer et déplacer.", mesHors: "Pas dans une vue à l'échelle (vue 3D ou texte) : mesure impossible ici.", sommet: "Touchez le sommet de l'angle (2e point).", troisieme: "Touchez le 3e point.", pente: "pente", complement: "complément", pentePiece: "Pente de la pièce", pieceLab: "Pièce", poidsAsm: "Poids de l'assemblage", planPiece: "Plan de la pièce", planAsm: "Plan de l'assemblage", planCharge: "Plan en téléchargement…", planIntrouvable: "Ce plan n'est pas encore en ligne. Dans SMJ : générer de nouveau le dossier de cette job (jeton GitHub entré dans « Entreprise… »), attendre 1 à 2 minutes, puis rouvrir le plan.", fermer: "Fermer", imprimer: "Imprimer", fini: "Fini", finiAsm: "assemblage", isolerPiece: "Isoler la pièce", isolerAsm: "Isoler l'assemblage", masquerPiece: "Masquer la pièce", masquerAsm: "Masquer l'assemblage", toutAfficher: "Tout afficher", isolerC: "Isoler", masquerC: "Masquer", planC: "Plan", asmC: "Assemblage", details: "Détails", fermerFiche: "Fermer la fiche",
    jobComplete: "Job complète", assemblage: "Assemblage", toute: "Toute la job", pieces: "pièces",
    fois: "fois", ouvrir: "Ouvrir", terminee: "Terminée", reprendre: "Remettre en cours", supprimer: "Supprimer",
    confirmeSuppr: "Supprimer cette job du téléphone ?", ajoutee: "Ajoutée", vue: "Ouverte",
    pasCode: "Ce code ou ce fichier n'est pas un 3D SMJ.",
    pasCamera: "La caméra n'est pas disponible. Essayez « Prendre une photo ».",
    pasLecteur: "Ce téléphone ne sait pas lire les codes QR dans l'application. Mettez à jour Chrome et les services Google Play.",
    rienTrouve: "Aucun code QR SMJ trouvé sur la photo.",
    deuxiemePoint: "Touchez le 2e point (il s'accroche aux coins, aux milieux et aux arêtes visibles).",
    copies: n => `Cet assemblage est fait ${n} fois : les ${n} endroits sont en rouge dans la petite fenêtre.`,
    sansJob: "Petite fenêtre : la job en traits. Ouvrez le fichier de la job pour la voir au complet.",
    horiz: "horiz.", vert: "vert.", piece: "Pièce", sansTitre: "Sans titre", jobFichier: "fichier de job",
    suppAuto: n => `${n} job(s) supprimée(s) du téléphone (pas ouvertes depuis longtemps ou terminées).`,
    version: "Version", majFaite: "Mise à jour faite ·", codesAsm: "assemblage(s)",
    majBouton: "Mettre à jour l'application", majCherche: "Recherche d'une mise à jour…", majInstalle: v => `Installation de la version ${v}…`,
    majAJour: v => `À jour : la ${v} est la dernière version en ligne.`, majHorsLigne: "Pas de réponse du site. Vérifiez Internet, puis réessayez.",
    majPasPrete: v => `La version ${v} n'est pas encore complète en ligne. Réessayez dans quelques minutes.`, majLong: v => `La version ${v} se télécharge encore : elle s'installera toute seule.`,
    telechargement: "Téléchargement de la job…", pasInternet: "Pas d'Internet : la job complète se télécharge une seule fois, ensuite elle reste sur le téléphone.", lienBrise: "Cette job n'est pas encore en ligne. Dans SMJ : générer le dossier (ou l'aperçu de la feuille Installation) avec le jeton GitHub entré dans « Entreprise… ».",
    raBouton: "Sur place", raReposer: "Reposer", raAligner: "Aligner", raMurs: "Dalles et murs", raNiveau: "Niveau", raFin: "Quitter",
    vPasApple: "« Vérifier » ne marche pas sur un iPhone : Safari ne laisse pas l'application suivre la pièce. Prenez un téléphone Android. « Sur place » marche ici.", raPasApple: "Ouvrez l'application dans Safari pour voir la job sur place.",
    raPas: "La réalité augmentée n'est pas disponible sur ce téléphone. Il faut un téléphone Android avec Chrome à jour.",
    raRefus: "La caméra n'a pas été autorisée : la vue sur place ne peut pas s'ouvrir.",
    raCherche: "Bougez lentement le téléphone en visant le plancher.", raPoser: "Visez l'endroit sur le plancher, puis touchez l'écran pour poser.",
    raPlace: "Grandeur réelle, à quelques centimètres près. 1 doigt : déplacer · 2 doigts : tourner",
    raAligner1: "Aligner : touchez le plancher au pied d'un mur.", raAligner2: "Touchez un 2e point au pied du même mur.",
    raPerdu: "Repère perdu : bougez lentement le téléphone.",
    raSol: "Calibrer le sol", raSolOk: "Sol calibré", raSolPoser: "Posez le bas du téléphone au sol, debout. Puis basculez-le doucement d'avant en arrière.",
    raSolBascule: "C'est ça. Basculez encore, le bas reste au sol.", raSolFait: "Sol calibré. Relevez le téléphone.",
    raSolBouge: d => "Sol calibré : la job " + (d < 0 ? "descend" : "monte") + " de " + Math.abs(d) + " cm.",
    vBouton: "Vérifier", vChoisir: "Touchez la pièce repère : celle que vous montrerez sur l'acier.", vPasCoins: "Cette pièce n'a pas de coins nets. Choisissez un plat, un U ou une cornière.",
    
    
    vPrecision: "Précision", vContour: "Contour", vTransp: "Transparence", vOk: "Conforme", vKo: "À corriger",
    vConforme: "CONFORME", vACorriger: "À CORRIGER", vEnvoyer: "Envoyer", vFermer: "Fermer",
    vRecommencer: "Recommencer", vAnnuler: "Annuler",
    vAuto: "Reculez pour voir toute la pièce repère, puis tournez lentement autour : je cherche ses coins.", vAutoBord: "Gardez toute la pièce repère à l'écran et tournez lentement autour d'elle.",
    vAutoCoins: n => n === 1 ? "1 coin trouvé sur 3. Continuez de tourner autour de la pièce." : "2 coins trouvés sur 3. Continuez de tourner autour de la pièce.", vAutoBouge: "3 coins trouvés. Continuez de tourner autour de la pièce.", vAutoRecule: "Reculez : il faut voir 3 coins de la pièce à la fois.",
    vAutoSansCoins: "Cette pièce n'a pas 3 coins bien écartés : elle ne peut pas servir de repère. Touchez-en une autre.", vAutoVite: "Moins vite : l'image est floue.",
    vAutoPas: "Bien aligné sur la vraie pièce\u00a0? Touchez «\u00a0Verrouiller\u00a0».", vAutoPlace: "Verrouillé. Faites le tour : la précision s'améliore toute seule.",
    vAutoPlace2: "Verrouillé. Comparez, puis touchez « Conforme » ou « À corriger ».", vVerrou: "Verrouiller", vDeverrou: "Déverrouiller", vUnCote: "vu d'un seul côté", vAutoPerdu: "Visez la pièce repère : l'assemblage se replace tout seul.",
    vAutoPasCam: "Ce téléphone ne donne pas l'image de la caméra à l'application : « Vérifier » ne peut pas marcher avec lui.", vCamDebut: "La caméra démarre…", 
    vAutoReparti: "Dessin perdu : je le replace. Visez la pièce repère.", vAutoRepris: "Dessin replacé, toujours verrouillé.",
    vAutoLong: "Ça n'accroche pas ? Reculez encore et tournez autour de la pièce, ou recommencez avec une autre pièce repère."
  },
  en: {
    reglages: "Settings", scanner: "Scan a QR code", ouvrirFichier: "Open a job file (.smj3d)",
    mesJobs: "My jobs", terminees: "Completed",
    vide: "No jobs yet. Scan the QR code of an SMJ assembly drawing.",
    viser: "Aim at the drawing's QR code", photo: "Take a photo", annuler: "Cancel",
    dansLaJob: "In the job", numeros: "Numbers", numAucun: "none", numAsm: "assemblies", numTout: "assemblies and parts", mesurer: "Measure", recentrer: "Recenter", dalleC: "Concrete slab", coulisC: "Non-shrink grout", finiC: "Floor finish", enfonc: "Embedment", murC: "Wall", parAutre: "by others", masquerDalle: "Hide the slab", masquerMur: "Hide the wall", murs: "Walls", longueur: "Length", poids: "Weight", jobC: "Job", piecesC: "Parts",
    autoSuppr: "Remove jobs from the phone when not opened for (days)", jamais: "Never",
    unites: "Measurements", imperial: "mm + feet-inches",
    noteTerminees: "A job marked “Completed” is removed from the phone 7 days later.",
    notePrive: "SMJ 3D needs no account and sends nothing over the Internet: jobs stay on this phone.",
    aideTourner: "1 finger: rotate · 2 fingers: zoom and pan", annLent: "Sending is taking longer than usual… keep the page open.", annEnvoi: "Sending…", annEnvoye: "✓ Sent to Claude. Write: “photo”", annErreur: "The image could not be made, try again.", annAnnuler: "↶ Undo", annDroite: "╱ Line", ann11: "1:1 (whole view)", annAide: "1 finger: draw · 2 fingers: zoom and pan", annEffacer: "Clear", annEnvoyer: "Send", annAClaude: "To Claude", annPartager: "Email · Text · Messenger…", annEnregistre2: "Image saved to your downloads: open your email, texts or Messenger and attach the SMJ_annotation file.", annFermer: "Close", annApercu: "Sharing and saving are not allowed here: take a screenshot of this image.", annEnregistre: "Image saved to your downloads: in the conversation with Claude, tap + and attach the SMJ_annotation file.", directe: "Direct", aideMesurer: "Measure: tap 2 points", angle: "Angle", aideAngle: "Angle: tap 3 points, the 2nd is the vertex", ancrage: "Anchor", boulon: "Bolt", dansLaJobN: n => n + " of this type in the view",
    mesPlan: "Measure: touch, slide with the magnifier, lift to set the point (2 points, snapped to the nearest corner). 2 fingers: zoom and pan.", mesAngle: "Angle: 3 points, the 2nd is the vertex (touch, slide with the magnifier, lift). 2 fingers: zoom and pan.", mesHors: "Not in a view drawn to scale (3D view or text): cannot measure here.", sommet: "Tap the vertex of the angle (2nd point).", troisieme: "Tap the 3rd point.", pente: "slope", complement: "complement", pentePiece: "Part slope", pieceLab: "Part", poidsAsm: "Assembly weight", planPiece: "Part drawing", planAsm: "Assembly drawing", planCharge: "Loading drawing…", planIntrouvable: "This drawing is not online yet. In SMJ: generate this job's folder again (GitHub token entered in « Entreprise… »), wait 1 to 2 minutes, then reopen the drawing.", fermer: "Close", imprimer: "Print", fini: "Finish", finiAsm: "assembly", isolerPiece: "Isolate part", isolerAsm: "Isolate assembly", masquerPiece: "Hide part", masquerAsm: "Hide assembly", toutAfficher: "Show all", isolerC: "Isolate", masquerC: "Hide", planC: "Drawing", asmC: "Assembly", details: "Details", fermerFiche: "Close the card",
    jobComplete: "Complete job", assemblage: "Assembly", toute: "Whole job", pieces: "parts",
    fois: "times", ouvrir: "Open", terminee: "Completed", reprendre: "Back in progress", supprimer: "Delete",
    confirmeSuppr: "Delete this job from the phone?", ajoutee: "Added", vue: "Opened",
    pasCode: "This code or file is not an SMJ 3D.",
    pasCamera: "The camera is not available. Try “Take a photo”.",
    pasLecteur: "This phone cannot read QR codes in the app. Update Chrome and Google Play services.",
    rienTrouve: "No SMJ QR code found in the photo.",
    deuxiemePoint: "Tap the 2nd point (it snaps to visible corners, midpoints and edges).",
    copies: n => `This assembly is made ${n} times: the ${n} locations are red in the small window.`,
    sansJob: "Small window: the job as lines. Open the job file to see all of it.",
    horiz: "horiz.", vert: "vert.", piece: "Part", sansTitre: "Untitled", jobFichier: "job file",
    suppAuto: n => `${n} job(s) removed from the phone (not opened for a long time or completed).`,
    version: "Version", majFaite: "Updated ·", codesAsm: "assembly(ies)",
    majBouton: "Update the app", majCherche: "Checking for an update…", majInstalle: v => `Installing version ${v}…`,
    majAJour: v => `Up to date: ${v} is the latest version online.`, majHorsLigne: "No answer from the site. Check your Internet connection, then try again.",
    majPasPrete: v => `Version ${v} is not fully online yet. Try again in a few minutes.`, majLong: v => `Version ${v} is still downloading: it will install by itself.`,
    telechargement: "Downloading the job…", pasInternet: "No Internet: the complete job downloads once, then it stays on the phone.", lienBrise: "This job is not (or no longer) online.",
    raBouton: "On site", raReposer: "Place again", raAligner: "Align", raMurs: "Slabs and walls", raNiveau: "Level", raFin: "Exit",
    vPasApple: "“Check” does not work on an iPhone: Safari does not let the app track the part. Use an Android phone. “On site” works here.", raPasApple: "Open the app in Safari to see the job on site.",
    raPas: "Augmented reality is not available on this phone. It needs an Android phone with an up-to-date Chrome.",
    raRefus: "The camera was not allowed: the on-site view cannot open.",
    raCherche: "Move the phone slowly while aiming at the floor.", raPoser: "Aim at the spot on the floor, then tap the screen to place.",
    raPlace: "Full size, within a few centimetres. 1 finger: move · 2 fingers: rotate",
    raAligner1: "Align: tap the floor at the foot of a wall.", raAligner2: "Tap a 2nd point at the foot of the same wall.",
    raPerdu: "Tracking lost: move the phone slowly.",
    raSol: "Calibrate floor", raSolOk: "Floor calibrated", raSolPoser: "Stand the bottom of the phone on the floor. Then rock it gently back and forth.",
    raSolBascule: "That's it. Keep rocking, the bottom stays on the floor.", raSolFait: "Floor calibrated. Pick the phone up.",
    raSolBouge: d => "Floor calibrated: the job moves " + (d < 0 ? "down" : "up") + " " + Math.abs(d) + " cm.",
    vBouton: "Check", vChoisir: "Tap the reference part: the one you will point out on the steel.", vPasCoins: "This part has no sharp corners. Choose a flat bar, a channel or an angle.",
    
    
    vPrecision: "Accuracy", vContour: "Outline", vTransp: "Transparency", vOk: "Conforming", vKo: "To fix",
    vConforme: "CONFORMING", vACorriger: "TO FIX", vEnvoyer: "Send", vFermer: "Close",
    vRecommencer: "Start over", vAnnuler: "Cancel",
    vAuto: "Step back to see the whole reference part, then walk slowly around it: I am looking for its corners.", vAutoBord: "Keep the whole reference part on screen and walk slowly around it.",
    vAutoCoins: n => n === 1 ? "1 corner of 3 found. Keep walking around the part." : "2 corners of 3 found. Keep walking around the part.", vAutoBouge: "3 corners found. Keep walking around the part.", vAutoRecule: "Step back: 3 corners of the part must be in view at once.",
    vAutoSansCoins: "This part does not have 3 well-spread corners: it cannot be the reference. Touch another one.", vAutoVite: "Slower: the image is blurred.",
    vAutoPas: "Lined up with the real part? Tap “Lock”.", vAutoPlace: "Locked. Walk around: accuracy improves by itself.",
    vAutoPlace2: "Locked. Compare, then tap “Conforming” or “To fix”.", vVerrou: "Lock", vDeverrou: "Unlock", vUnCote: "seen from one side only", vAutoPerdu: "Aim at the reference part: the assembly realigns by itself.",
    vAutoPasCam: "This phone does not give the camera image to the app: “Check” cannot work with it.", vCamDebut: "Camera starting…", 
    vAutoReparti: "Drawing lost: realigning it. Aim at the reference part.", vAutoRepris: "Drawing realigned, still locked.",
    vAutoLong: "Not catching? Step back further and walk around the part, or start again with another reference part."
  }
};
const reglage = (k, d) => { try { const v = localStorage.getItem("smj3d." + k); return v === null ? d : v; } catch (e) { return d; } };
const garder = (k, v) => { try { localStorage.setItem("smj3d." + k, v); } catch (e) { /* rien */ } };
let LANGUE = reglage("langue", (navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en");
const t = k => TXT[LANGUE][k];
const $ = id => document.getElementById(id);
function traduire(){
  document.documentElement.lang = LANGUE;
  document.querySelectorAll("[data-t]").forEach(e => { const v = t(e.dataset.t); if (typeof v === "string") e.textContent = v; });
  $("bLangue").textContent = LANGUE === "fr" ? "EN" : "FR";
  $("version").textContent = t("version") + " " + VERSION_APP;
}
function toast(m, ms){
  const e = $("toast"); e.textContent = m; e.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => { e.hidden = true; }, ms || 3500);
}

/* ================================================================ lecture d'un code : SMJ1.<base64url(deflate brut(JSON))> */
async function lire(texte){
  const m = String(texte).match(/SMJ1\.([A-Za-z0-9_-]+)/);
  if (!m) throw new Error("pas SMJ");
  const b = m[1].replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b + "===".slice((b.length + 3) % 4));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const flux = new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const J = JSON.parse(await new Response(flux).text());
  if (!J || !J.I || !J.F || !J.S) throw new Error("mauvais contenu");
  J.code = "SMJ1." + m[1];
  return J;
}

/* ================================================================ mémoire du téléphone (IndexedDB) */
const BD = {
  _db: null,
  ouvrir(){
    if (this._db) return Promise.resolve(this._db);
    return new Promise((ok, ko) => {
      const r = indexedDB.open("smj3d", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("jobs", {keyPath: "id"});
      r.onsuccess = () => { this._db = r.result; ok(r.result); };
      r.onerror = () => ko(r.error);
    });
  },
  async tx(mode, f){
    const db = await this.ouvrir();
    return new Promise((ok, ko) => {
      const x = db.transaction("jobs", mode), s = x.objectStore("jobs");
      let res; const r = f(s); if (r) r.onsuccess = () => { res = r.result; };
      x.oncomplete = () => ok(res); x.onerror = () => ko(x.error);
    });
  },
  tous(){ return this.tx("readonly", s => s.getAll()); },
  get(id){ return this.tx("readonly", s => s.get(id)); },
  put(o){ return this.tx("readwrite", s => s.put(o)); },
  del(id){ return this.tx("readwrite", s => s.delete(id)); }
};
async function enregistrer(J){
  const id = J.t || t("sansTitre");
  const o = (await BD.get(id)) || {id, titre: id, job: null, asm: {}, ajoute: Date.now(), vu: Date.now(), finie: null};
  if (J.a) o.asm[J.a] = J.code; else o.job = J.code;
  o.vu = Date.now();
  await BD.put(o);
  return o;
}
async function menage(){
  const jours = +reglage("auto", "0"), now = Date.now(), J = 864e5;
  let n = 0;
  for (const o of await BD.tous()){
    if ((o.finie && now - o.finie > 7 * J) || (jours > 0 && now - o.vu > jours * J)){ await BD.del(o.id); n++; }
  }
  if (n) toast(t("suppAuto")(n), 5000);
}

/* ================================================================ écrans + bouton retour d'Android */
const ECRANS = ["ecranJobs", "ecranScan", "ecranVue", "ecranReglages"];
/* LA MISE À JOUR ARRIVE TOUTE SEULE (v1.0.75, Jean-Julien 2026-12-24 : « la version SMJ 3D n'est pas à jour en ligne »).
   sw.js installe une nouvelle version en entier et vérifiée. Ici : dès que le service worker qui sert CETTE page n'a plus son
   numéro (`majVoir` le lui demande), la page SE RECHARGE TOUTE SEULE (`majAppliquer`) - mais seulement à l'accueil, quand
   personne n'y touche depuis 1,5 s et qu'aucune job n'est en train de s'ouvrir ; job ouverte ou séance « Sur place » / « Vérifier » :
   ce sera au retour à l'accueil. Un rechargement qui ne change rien n'est jamais refait (pas de boucle). */
let majPrete = "", majOccupe = 0, majDoigt = 0;           // (la version arrivée · une job s'ouvre · le dernier geste)
function majAppliquer(){
  clearTimeout(majAppliquer.h);
  if (!majPrete || $("ecranJobs").hidden || RA.session || majOccupe) return;
  const calme = majVoulue ? 0 : 1500 - (Date.now() - majDoigt);   // (v1.0.79 : demandée par le bouton des Réglages, elle n'attend pas que personne n'y touche)
  if (calme > 0){ majAppliquer.h = setTimeout(majAppliquer, calme + 100); return; }
  const cle = VERSION_APP + ">" + majPrete; majPrete = "";
  try {
    if (!majVoulue && sessionStorage.getItem("smj3d.maj") === cle) return;   // (déjà rechargé pour cette version-là sans que rien ne change : on n'insiste pas - sauf si on le demande)
    sessionStorage.setItem("smj3d.maj", cle);
  } catch (e) { if (!majVoulue) return; }
  location.reload();
}
function majVoir(){                                       // on demande son numéro au service worker qui sert cette page (sa réponse : tout en bas)
  try { const c = navigator.serviceWorker.controller; if (c) c.postMessage({smj3d: "version"}); } catch (e) { /* rien */ }
}
function majAnnoncer(){                                   // « Mise à jour faite · 1.0.76 » : une fois, à la première ouverture de la nouvelle version
  try {                                                   // (v1.0.79) le bouton des Réglages vient de recharger la page pour une version qui n'est pas celle-ci : on le dit
    const voulue = sessionStorage.getItem("smj3d.majVoulue"); sessionStorage.removeItem("smj3d.majVoulue");
    if (voulue && majAvant(VERSION_APP, voulue)) return toast(t("majPasPrete")(voulue), 7000);
  } catch (e) { /* rien */ }
  try {
    if (reglage("version", "") === VERSION_APP) return;
    garder("version", VERSION_APP);
    if (reglage("version", "") !== VERSION_APP) return;   // (téléphone qui ne garde rien : on ne le redirait pas à chaque ouverture)
    if (navigator.serviceWorker && navigator.serviceWorker.controller && $("toast").hidden) toast(t("majFaite") + " " + VERSION_APP, 5000);
  } catch (e) { /* (page d'un lien 3D, navigateur sans service worker : rien à annoncer) */ }
}
/* LE BOUTON « METTRE À JOUR L'APPLICATION » (Réglages, v1.0.79). Jean-Julien 2026-12-25, devant « Version 1.0.77 » dans les
   Réglages de son téléphone : « Rajoute un bouton pour mettre à jour l'application ». La mise à jour arrive déjà toute seule
   (ci-dessus) ; le bouton la fait TOUT DE SUITE et DIT CE QU'IL A TROUVÉ :
   - il redemande au site son numéro (sw.js, frais - jamais la mémoire du navigateur) ;
   - rien de plus récent : « À jour : la 1.0.77 est la dernière version en ligne » (ce jour-là c'était le cas : la 1.0.78 était
     sur son PC, pas encore en ligne - c'est SMJ qui met une version en ligne, à « Aperçu des plans ») ;
   - plus récent : la nouvelle version s'installe PAR LE MÊME CHEMIN que toute seule (sw.js : en entier, vérifiée, sinon rien),
     puis la page se recharge par `majAppliquer`, de l'accueil, sans attendre que personne n'y touche (`majVoulue`) ;
   - pas de réponse du site, ou version pas encore complète en ligne : il le dit, et rien ne change ; et si la page rechargée
     n'est toujours pas la version demandée (navigateur sans service worker, qui garde ses fichiers 10 minutes), `majAnnoncer` le dit.
   Rien d'autre n'est effacé : les jobs et les réglages restent dans le téléphone (plus besoin d'« effacer les données du site »). */
let majVoulue = false, majEnCours = false;                // (la personne a demandé la mise à jour · le bouton travaille)
const majAvant = (a, b) => {                              // la version a est-elle plus vieille que b ? (la même règle que `avant` dans sw.js)
  const A = a.split(".").map(Number), B = b.split(".").map(Number);
  for (let i = 0; i < 3; i++){ const x = A[i] || 0, y = B[i] || 0; if (x !== y) return x < y; }
  return false;
};
async function majEnLigne(){                              // le numéro de la version qui est EN LIGNE (sw.js redemandé frais) ; null : le site ne répond pas
  if (navigator.onLine === false) return null;
  const c = new AbortController(), h = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch("sw.js?maj=" + Date.now(), {cache: "no-store", signal: c.signal});
    const m = r.ok ? /const CACHE = "smj3d-v(\d+\.\d+\.\d+)";/.exec(await r.text()) : null;
    return m ? m[1] : null;
  } catch (e) { return null; } finally { clearTimeout(h); }
}
function majArrivee(reg, ms){                             // la version en train de s'installer : "ok" (en service), "non" (refusée par sw.js : pas complète en ligne), "long", "rien" (aucune)
  return new Promise(fin => {
    const w = reg.installing || reg.waiting; if (!w) return fin("rien");
    let h = 0;
    const voir = () => {
      if (w.state !== "activated" && w.state !== "redundant") return;
      clearTimeout(h); w.removeEventListener("statechange", voir); fin(w.state === "activated" ? "ok" : "non");
    };
    h = setTimeout(() => { w.removeEventListener("statechange", voir); fin("long"); }, ms);
    w.addEventListener("statechange", voir); voir();
  });
}
function majServie(reg){                                  // le numéro que sert le service worker en place (null : pas de réponse) - `majVoir`, mais avec la réponse
  return new Promise(fin => {
    const w = reg.active; if (!w) return fin(null);
    let h = 0;
    const lire = e => {
      const v = e.data && e.data.smj3d; if (typeof v !== "string" || !/^\d+\.\d+\.\d+$/.test(v)) return;
      clearTimeout(h); navigator.serviceWorker.removeEventListener("message", lire); fin(v);
    };
    h = setTimeout(() => { navigator.serviceWorker.removeEventListener("message", lire); fin(null); }, 3000);
    navigator.serviceWorker.addEventListener("message", lire);
    try { w.postMessage({smj3d: "version"}); } catch (e) { /* rien */ }
  });
}
function majMontrer(etat, v){                             // le bouton et la ligne dessous : "" (au repos), "cherche", "installe", "aJour", "horsLigne", "pasPrete", "long"
  const travail = etat === "cherche" || etat === "installe", b = $("bMaj"), e = $("majEtat");
  if (!b || !e) return;                                   // (une page plus vieille que ce code, le temps d'une publication : rien à montrer)
  b.disabled = travail; b.classList.toggle("cherche", travail);
  $("majTitre").textContent = etat === "cherche" ? t("majCherche") : etat === "installe" ? t("majInstalle")(v) : t("majBouton");
  const m = etat === "aJour" ? t("majAJour")(VERSION_APP) : etat === "horsLigne" ? t("majHorsLigne") : etat === "pasPrete" ? t("majPasPrete")(v) : etat === "long" ? t("majLong")(v) : "";
  e.hidden = true; e.className = "majEtat" + (etat === "aJour" ? " ok" : ""); $("majEtatT").textContent = m; e.hidden = !m;
}
async function majChercher(){
  if (majEnCours) return;
  majEnCours = true; majMontrer("cherche");
  let t0 = Date.now(), etat = "horsLigne", v = null;
  const lisible = () => new Promise(f => setTimeout(f, Math.max(0, 600 - (Date.now() - t0))));   // (chaque message se lit au moins une demi-seconde : pas d'éclair)
  try {
    v = await majEnLigne();
    if (v && !majAvant(VERSION_APP, v)) etat = "aJour";   // rien de plus récent en ligne
    else if (v){
      etat = "pasPrete"; await lisible(); majMontrer("installe", v); t0 = Date.now();
      const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
      if (!reg) etat = "recharge";                        // (navigateur sans service worker : la page vient du site à chaque ouverture)
      else {
        await reg.update();                               // le même chemin que toute seule : sw.js installe la version en entier et vérifiée, ou rien
        const r = await majArrivee(reg, 90000);
        if (r === "ok" || (r === "rien" && await majServie(reg) === v)) etat = "recharge";      // (« rien » : elle était déjà arrivée toute seule, la page ne s'était pas encore rechargée)
        else if (r === "long") etat = "long";
      }
    }
  } catch (e) { if (navigator.onLine === false) etat = "horsLigne"; }
  await lisible(); majEnCours = false;
  if (etat !== "recharge") return majMontrer(etat, v);
  majPrete = v;                                           // la nouvelle version est en service : la page se recharge, de l'accueil, comme toute seule
  try { sessionStorage.setItem("smj3d.majVoulue", v); } catch (e) { /* rien */ }      // (au retour, `majAnnoncer` vérifie que c'est bien elle)
  if (!$("ecranReglages").hidden){ majVoulue = true; history.back(); setTimeout(majAppliquer, 600); }
  else { majVoulue = !$("ecranJobs").hidden; majAppliquer(); }          // (parti ouvrir une job entre-temps : ce sera au retour à l'accueil)
}
function montrer(id, histo){
  ECRANS.forEach(e => { $(e).hidden = e !== id; });
  if (id !== "ecranScan") arreterScan();
  if (id === "ecranJobs"){ afficherJobs(); majAppliquer(); }
  if (id === "ecranReglages" && !majEnCours) majMontrer("");    // (on rouvre les Réglages : le bouton au repos, sans le résultat de la dernière fois)
  if (id === "ecranVue") { taille(); dessiner(); }
  if (histo && id !== "ecranJobs") history.pushState({e: id}, "");
}
window.addEventListener("popstate", () => montrer("ecranJobs"));

/* ================================================================ liste « Mes jobs » */
function fmtDate(ts){ try { return new Date(ts).toLocaleDateString(LANGUE === "fr" ? "fr-CA" : "en-CA"); } catch (e) { return ""; } }
const triNat = (a, b) => a.localeCompare(b, "fr", {numeric: true});
async function afficherJobs(){
  let L = [];
  try { L = await BD.tous(); } catch (e) { /* mémoire indisponible */ }
  L.sort((a, b) => b.vu - a.vu);
  const enCours = L.filter(o => !o.finie), finies = L.filter(o => o.finie);
  remplir($("listeJobs"), enCours); remplir($("listeTerminees"), finies);
  $("vide").hidden = L.length > 0; $("hTerminees").hidden = !finies.length;
}
function remplir(box, L){
  box.textContent = "";
  for (const o of L){
    const c = document.createElement("div"); c.className = "carteJob" + (o.finie ? " finie" : "");
    const h = document.createElement("div"); h.className = "haut";
    const tt = document.createElement("div"); tt.className = "t"; tt.textContent = o.titre;
    const s = document.createElement("div"); s.className = "s";
    const na = Object.keys(o.asm).length;
    s.textContent = (o.job ? t("jobComplete") + " · " : "") + (na ? na + " " + t("codesAsm") + " · " : "") + t("vue") + " " + fmtDate(o.vu);
    tt.append(s); h.append(tt);
    h.onclick = () => o.job ? ouvrirStocke(o, null) : ouvrirStocke(o, Object.keys(o.asm).sort(triNat)[0]);
    const a = document.createElement("div"); a.className = "asms";
    if (o.job){ const p = document.createElement("button"); p.type = "button"; p.className = "puce job"; p.textContent = t("jobComplete"); p.onclick = () => ouvrirStocke(o, null); a.append(p); }
    for (const n of Object.keys(o.asm).sort(triNat)){
      const p = document.createElement("button"); p.type = "button"; p.className = "puce"; p.textContent = n;
      p.onclick = () => ouvrirStocke(o, n); a.append(p);
    }
    const b = document.createElement("div"); b.className = "bas";
    const b1 = document.createElement("button"); b1.type = "button"; b1.textContent = o.finie ? t("reprendre") : t("terminee");
    b1.onclick = async () => { o.finie = o.finie ? null : Date.now(); o.vu = Date.now(); await BD.put(o); afficherJobs(); };
    const b2 = document.createElement("button"); b2.type = "button"; b2.textContent = t("supprimer");
    b2.onclick = async () => { if (confirm(t("confirmeSuppr") + "\n\n" + o.titre)){ await BD.del(o.id); afficherJobs(); } };
    b.append(b1, b2);
    c.append(h, a, b); box.append(c);
  }
}
async function ouvrirStocke(o, asm){
  majOccupe++;                                            // (une job s'ouvre : pas de rechargement de mise à jour pendant ce temps)
  try {
    o.vu = Date.now(); BD.put(o);
    const JOBo = o.job ? await lire(o.job) : null;
    if (asm && o.asm[asm]) await afficher(await lire(o.asm[asm]), JOBo);
    else if (JOBo) await afficher(JOBo, JOBo, asm || "");
  } catch (e) { toast(t("pasCode")); }
  finally { majOccupe--; }
}
/* LIEN DE JOB (prototype 2026-11-26) : le code QR contient https://smj-app.github.io/#j=<id>.<clé>.
   Le fichier j/<id> sur le site est chiffré ; la clé est après le #, elle n'est jamais envoyée sur Internet. */
function b64octets(s){ const b = s.replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(b + "===".slice((b.length + 3) % 4)), c => c.charCodeAt(0)); }
async function dechiffrerOctets(tout, kb){
  const ct = tout.slice(0, -16), tag = tout.slice(-16);
  const k = await crypto.subtle.importKey("raw", kb, {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  const te = new TextEncoder(), avec = (p, d) => { const o = new Uint8Array(p.length + d.length); o.set(p); o.set(d, p.length); return o; };
  const t2 = new Uint8Array(await crypto.subtle.sign("HMAC", k, avec(te.encode("smj-tag"), ct)));
  for (let i = 0; i < 16; i++) if (t2[i] !== tag[i]) throw new Error("mauvaise clé");
  const nb = Math.ceil(ct.length / 32), pt = new Uint8Array(ct.length), pre = te.encode("smj-flux");
  for (let d0 = 0; d0 < nb; d0 += 4096){                       // par paquets (gros plans : pas 30 000 promesses d'un coup)
    const blocs = [];
    for (let i = d0; i < Math.min(nb, d0 + 4096); i++){ const c = new Uint8Array(8); new DataView(c.buffer).setUint32(4, i); blocs.push(crypto.subtle.sign("HMAC", k, avec(pre, c))); }
    const fl = await Promise.all(blocs);
    for (let j = 0; j < fl.length; j++){ const f = new Uint8Array(fl[j]), o = (d0 + j) * 32; for (let q = 0; q < 32 && o + q < ct.length; q++) pt[o + q] = ct[o + q] ^ f[q]; }
  }
  return pt;
}
async function telechargerJob(id, cle64){
  const b = cle64.replace(/-/g, "+").replace(/_/g, "/"), kb = Uint8Array.from(atob(b + "===".slice((b.length + 3) % 4)), c => c.charCodeAt(0));
  let r = await fetch("j/" + id, {cache: "no-store"}).catch(() => null);
  if (!r || !r.ok){
    // job déposée il y a moins de 2 minutes : le site n'est pas encore republié -> la copie directe du dépôt GitHub
    const raw = "https://raw.githubusercontent.com/smj-app/smj-app.github.io/main/j/" + id;
    r = await fetch(raw, {cache: "no-store"}).catch(() => null);
  }
  if (!r || !r.ok) throw new Error("introuvable");
  const tout = new Uint8Array(await r.arrayBuffer()), ct = tout.slice(0, -16), tag = tout.slice(-16);
  const k = await crypto.subtle.importKey("raw", kb, {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  const te = new TextEncoder(), avec = (p, d) => { const o = new Uint8Array(p.length + d.length); o.set(p); o.set(d, p.length); return o; };
  const t2 = new Uint8Array(await crypto.subtle.sign("HMAC", k, avec(te.encode("smj-tag"), ct)));
  for (let i = 0; i < 16; i++) if (t2[i] !== tag[i]) throw new Error("mauvaise clé");
  const nb = Math.ceil(ct.length / 32), blocs = [];
  for (let i = 0; i < nb; i++){ const c = new Uint8Array(8); new DataView(c.buffer).setUint32(4, i); blocs.push(crypto.subtle.sign("HMAC", k, avec(te.encode("smj-flux"), c))); }
  const fl = await Promise.all(blocs), pt = new Uint8Array(ct.length);
  for (let i = 0; i < ct.length; i++) pt[i] = ct[i] ^ new Uint8Array(fl[i >> 5])[i & 31];
  let bin = ""; for (let i = 0; i < pt.length; i += 8192) bin += String.fromCharCode.apply(null, pt.subarray(i, i + 8192));
  return "SMJ1." + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/* PLANS DE FAB (Jean-Julien 2026-11-27) : images chiffrées p/<id>/<nom>, clé = HMAC(clé de la job, nom) ;
   gardées dans le téléphone une fois vues (chantier sans réseau) */
async function imagePlan(PL, fn, ver){
  return URL.createObjectURL(new Blob([await octetsPlan(PL, fn, ver)], {type: "image/jpeg"}));
}
/* PLAN GARDÉ DANS LE TÉLÉPHONE TOUJOURS À JOUR (Jean-Julien 2026-12-12 : en zoomant, « l'ancien plan apparaît ») :
   le nom d'un fichier de plan ne change pas d'une version à l'autre ; l'index donne l'EMPREINTE du contenu (ver) et
   le téléphone garde chaque page sous son empreinte - plan changé = page reprise en ligne, l'ancienne est effacée */
async function octetsPlan(PL, fn, ver){
  const chemin = "p/" + PL.id + "/" + fn, cle = ver ? chemin + "?v=" + ver : chemin;
  let r = null, cache = null;
  try { cache = await caches.open("smj3d-plans"); r = await cache.match(cle); } catch (e) { cache = null; }
  if (!r){
    const t_ = ver ? "?v=" + ver : "";
    r = await fetch(chemin + t_, {cache: "no-store"}).catch(() => null);
    if (!r || !r.ok) r = await fetch("https://raw.githubusercontent.com/smj-app/smj-app.github.io/main/" + chemin + t_, {cache: "no-store"}).catch(() => null);
    if (!r || !r.ok) throw new Error("introuvable");
    if (cache) try {
      if (ver){ for (const k of await cache.keys()){ const u = new URL(k.url); if (u.pathname.endsWith("/" + chemin)) await cache.delete(k); } }
      await cache.put(cle, r.clone());
    } catch (e) {}
  }
  const tout = new Uint8Array(await r.arrayBuffer());
  const kj = await crypto.subtle.importKey("raw", b64octets(PL.k), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  const kp = new Uint8Array(await crypto.subtle.sign("HMAC", kj, new TextEncoder().encode("smj-plan:" + fn))).slice(0, 16);
  return await dechiffrerOctets(tout, kp);
}
/* PLAN VECTORIEL (Jean-Julien 2026-12-11 : « zoomer plus et avoir la qualité pdf donc pas pixelliser ») : la page en
   PDF (<nom>v), dessinée par pdf.js (gardé dans l'app, marche sans Internet) par-dessus l'image, nette à chaque zoom */
let _pdfjs = null;
function chargerPdfjs(){
  if (_pdfjs) return _pdfjs;
  _pdfjs = new Promise((ok, ko) => {
    if (window.pdfjsLib){ ok(window.pdfjsLib); return; }
    const sc = document.createElement("script"); sc.src = "pdfjs/pdf.min.js";
    sc.onload = () => { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "pdfjs/pdf.worker.min.js"; ok(window.pdfjsLib); } catch (e) { ko(e); } };
    sc.onerror = () => { _pdfjs = null; ko(new Error("pdfjs")); };
    document.head.append(sc);
  });
  return _pdfjs;
}
async function ouvrirPlan(PL, pages, titre){
  const ov = document.createElement("div"); ov.className = "plan";
  const barre = document.createElement("div"); barre.className = "planBarre";
  const tt = document.createElement("span"); tt.textContent = titre + (PL.rev ? " · Rév. " + PL.rev : "") + (PL.date ? " · " + PL.date : "");
  const bx = document.createElement("button"); bx.type = "button"; bx.className = "petit"; bx.textContent = t("fermer");
  const zone = document.createElement("div"); zone.className = "planZone";
  const urls = [];
  bx.onclick = () => { ov.remove(); urls.forEach(u => URL.revokeObjectURL(u)); document.body.classList.remove("impPlan");
    if (ov._rs) window.removeEventListener("resize", ov._rs); };
  // IMPRIMER LE PLAN (Jean-Julien 2026-11-27) : seulement les pages du plan, une par feuille, à la largeur de la
  // feuille (orientation de l'image) ; la boîte d'impression du téléphone permet aussi « Enregistrer en PDF »
  const bp = document.createElement("button"); bp.type = "button"; bp.className = "petit"; bp.textContent = t("imprimer");
  bp.onclick = () => {
    const paysage = imgs.some(im => im.naturalWidth > im.naturalHeight);
    let st = document.getElementById("stylePage");
    if (!st){ st = document.createElement("style"); st.id = "stylePage"; document.head.append(st); }
    st.textContent = "@page{size:" + (paysage ? "landscape" : "portrait") + ";margin:6mm}";
    document.body.classList.add("impPlan");
    const fin = () => { document.body.classList.remove("impPlan"); window.removeEventListener("afterprint", fin); };
    window.addEventListener("afterprint", fin);
    setTimeout(() => { try { window.print(); } catch (e) { fin(); } }, 50);
  };
  const boutons = document.createElement("span"); boutons.className = "planBoutons"; boutons.append(bp, bx);
  barre.append(tt, boutons); ov.append(barre, zone); document.body.append(ov);
  toast(t("planCharge"), 2500);
  let ech = 1, manque = 0; const imgs = [], pgs = [];
  const largeur = () => zone.clientWidth;
  const appliquer = () => imgs.forEach(im => { im.parentElement.style.width = (largeur() * ech) + "px"; });
  for (const pg of pages){
    try {
      const u = await imagePlan(PL, pg[0], pg[6] || ""); urls.push(u);
      const w = document.createElement("div"); w.className = "planPg";
      const im = document.createElement("img"); im.src = u; im.alt = titre; im.draggable = false; imgs.push(im);
      const sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "planMes");
      sv.setAttribute("viewBox", "0 0 " + pg[1] + " " + pg[2]); sv.setAttribute("preserveAspectRatio", "none");
      const ovc = document.createElement("canvas"); ovc.className = "planVec"; ovc.hidden = true;
      w.append(im, ovc, sv); zone.append(w);
      pgs.push({im, sv, ovc, wr: w, w: pg[1], h: pg[2], z: pg[3] || [], fn: pg[0], fa: pg[4] || 0, fv: pg[5] || 0, ver: pg[6] || ""}); appliquer();
    } catch (e) { manque++; }
  }
  $("toast").hidden = true;
  // ---- rendu vectoriel de la partie visible de chaque page (après chaque zoom / défilement)
  const dprV = Math.min(3, window.devicePixelRatio || 1);
  let minuterieV = 0, apresRendu = () => {};
  const rendreVisible = async () => {
    const rz = zone.getBoundingClientRect();
    for (const q of pgs){
      if (!q.fv) continue;
      const rw = q.wr.getBoundingClientRect();
      const x0 = Math.max(rz.left, rw.left), y0 = Math.max(rz.top, rw.top), x1 = Math.min(rz.right, rw.right), y1 = Math.min(rz.bottom, rw.bottom);
      if (x1 - x0 < 4 || y1 - y0 < 4){ q.ovc.hidden = true; continue; }
      try {
        if (!q.pdfp){
          const lib = await chargerPdfjs();
          const oct = await octetsPlan(PL, q.fn + "v", q.ver);
          q.pdfd = await lib.getDocument({data: oct, isEvalSupported: false}).promise;
          q.pdfp = await q.pdfd.getPage(1);
        }
        const vx = x0 - rw.left, vy = y0 - rw.top, vw = x1 - x0, vh = y1 - y0;
        const v1 = q.pdfp.getViewport({scale: 1});
        const s_ = rw.width / v1.width * dprV;
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(vw * dprV)); cv.height = Math.max(1, Math.round(vh * dprV));
        const vp = q.pdfp.getViewport({scale: s_, offsetX: -vx * dprV, offsetY: -vy * dprV});
        if (q.tache) try { q.tache.cancel(); } catch (e) {}
        q.tache = q.pdfp.render({canvasContext: cv.getContext("2d"), viewport: vp, background: "#ffffff"});
        await q.tache.promise; q.tache = null;
        // (l'image nette remplace la précédente d'un coup : jamais de page blanche pendant le rendu)
        const ctx = q.ovc.getContext("2d");
        q.ovc.width = cv.width; q.ovc.height = cv.height; ctx.drawImage(cv, 0, 0);
        Object.assign(q.ovc.style, {left: vx + "px", top: vy + "px", width: vw + "px", height: vh + "px"});
        q.ovc.hidden = false;
        q.ovi = {vx, vy, Wd: rw.width, k: dprV};               // pour la loupe : pixels de l'image nette
      } catch (e) { q.ovc.hidden = true; q.ovi = null; }
    }
    apresRendu();
  };
  const planifierRendu = () => { clearTimeout(minuterieV); pgs.forEach(q => { if (q.fv && q.ovi && q.ovi.Wd !== q.wr.getBoundingClientRect().width){ q.ovc.hidden = true; q.ovi = null; } });
    minuterieV = setTimeout(rendreVisible, 180); };
  if (pgs.some(q => q.fv)){ zone.addEventListener("scroll", planifierRendu, {passive: true}); window.addEventListener("resize", planifierRendu); ov._rs = planifierRendu; planifierRendu(); }
  // PLAN PAS EN LIGNE (Jean-Julien 2026-12-11 : page blanche, le message disparaissait tout de suite) : le message
  // reste écrit dans la page du plan
  if (manque){
    const m_ = document.createElement("div"); m_.className = "planManque"; m_.textContent = t("planIntrouvable");
    zone.prepend(m_);
  }
  // MESURER / ANGLE SUR LE PLAN (Jean-Julien 2026-12-11 : « plus précis », « prendre des angles », bris des vues
  // raccourcies) : chaque point s'accroche au VRAI coin / bout de trait le plus proche (points envoyés par SMJ ; sinon
  // le trait foncé le plus proche) ; une LOUPE montre le point tant que le doigt touche, on glisse, le point est posé
  // quand on lève le doigt ; 2 doigts : zoomer et déplacer ; distance d'après l'échelle de la vue (zones envoyées par
  // SMJ : [x0, y0, x1, y1, mm par pixel, bris]) + la longueur enlevée par chaque bris traversé ; ANGLE : 3 points, le
  // 2e est le sommet ; jamais dans une vue 3D (pas à l'échelle)
  let tenuAnnule = () => {};
  if (pgs.some(q => q.z.length)){
    const bouton = tx => { const b = document.createElement("button"); b.type = "button"; b.className = "petit"; b.textContent = tx; return b; };
    const bm = bouton(t("mesurer")), ba = bouton(t("angle"));
    boutons.prepend(bm, ba);
    const loupe = document.createElement("div"); loupe.className = "loupe"; loupe.hidden = true;
    const lc = document.createElement("canvas"), dpr = Math.min(3, window.devicePixelRatio || 1), LT = 140;
    lc.width = lc.height = Math.round(LT * dpr); loupe.append(lc); ov.append(loupe);
    let mode = "", pts = [], pgA = null, tenu = null;
    const NS = "http://www.w3.org/2000/svg";
    const effacer = () => { pts = []; pgA = null; pgs.forEach(q => q.sv.textContent = ""); };
    const chargerAcc = async q => {
      if (q.acc !== undefined || !q.fa) return;
      q.acc = null;
      try { const J_ = JSON.parse(new TextDecoder().decode(await octetsPlan(PL, q.fn + "s", q.ver))); q.acc = J_.p || null; q.seg = J_.l || null; }
      catch (e) { q.acc = null; }
    };
    const choisir = m => {
      mode = mode === m ? "" : m; bm.classList.toggle("on", mode === "d"); ba.classList.toggle("on", mode === "a"); effacer();
      zone.style.touchAction = mode ? "none" : "";
      if (mode){ toast(t(mode === "a" ? "mesAngle" : "mesPlan"), 5000); pgs.forEach(q => { chargerAcc(q); }); }
    };
    bm.onclick = () => choisir("d"); ba.onclick = () => choisir("a");
    // ACCROCHE (Jean-Julien 2026-12-11, 2e fois : « ça snap pas toujours où on veut ») : seulement les traits des
    // PIÈCES (SMJ n'envoie plus les lignes de cote) ; un COIN tout près du doigt d'abord, sinon un point SUR LE TRAIT
    // le plus proche (le doigt glisse le long du trait), sinon un coin un peu plus loin
    const accroche = (q, x, y, r) => {
      if (q.acc){
        let b = null, bd = r * r;
        for (let i = 0; i < q.acc.length; i += 2){
          const d = (q.acc[i] - x) ** 2 + (q.acc[i + 1] - y) ** 2; if (d < bd){ bd = d; b = [q.acc[i], q.acc[i + 1]]; }
        }
        let s_ = null, sd = r * r;
        if (q.seg){
          const L_ = q.seg;
          for (let i = 0; i < L_.length; i += 4){
            const ax = L_[i], ay = L_[i + 1], bx2 = L_[i + 2], by2 = L_[i + 3];
            if (Math.min(ax, bx2) - r > x || Math.max(ax, bx2) + r < x || Math.min(ay, by2) - r > y || Math.max(ay, by2) + r < y) continue;
            const dx = bx2 - ax, dy = by2 - ay, l2 = dx * dx + dy * dy || 1e-9;
            const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), px = ax + u * dx, py = ay + u * dy;
            const d = (px - x) ** 2 + (py - y) ** 2; if (d < sd){ sd = d; s_ = [px, py]; }
          }
        }
        if (b && bd <= (0.45 * r) ** 2) return b;              // coin tout près
        if (s_ && sd <= (0.45 * r) ** 2) return s_;           // sur le trait
        if (b) return b;
        if (s_) return s_;
      }
      try {                                                // sinon le pixel foncé (trait) le plus proche
        if (!q.px){ const cv = document.createElement("canvas"); cv.width = q.w; cv.height = q.h;
          const cx = cv.getContext("2d"); cx.drawImage(q.im, 0, 0, q.w, q.h); q.px = cx.getImageData(0, 0, q.w, q.h).data; }
        let best = null, bd = 1e9; const R = Math.max(2, Math.round(r / 2));
        for (let j = Math.max(0, Math.round(y) - R); j <= Math.min(q.h - 1, Math.round(y) + R); j++)
          for (let i = Math.max(0, Math.round(x) - R); i <= Math.min(q.w - 1, Math.round(x) + R); i++){
            const k = 4 * (j * q.w + i), lum = q.px[k] + q.px[k + 1] + q.px[k + 2];
            if (lum > 300) continue;
            const d = (i - x) ** 2 + (j - y) ** 2; if (d < bd){ bd = d; best = [i, j]; }
          }
        return best || [x, y];
      } catch (e) { return [x, y]; }
    };
    // (tailles constantes à l'écran, quel que soit le zoom : f = pixels de l'image par pixel de l'écran)
    const fE = sv => { const q = pgs.find(q_ => q_.sv === sv); const r = q ? q.im.getBoundingClientRect() : null;
      return q && r && r.width ? q.w / r.width : 1; };
    const ligne = (sv, a, b, cl) => { const l = document.createElementNS(NS, "line"); l.setAttribute("x1", a[0]); l.setAttribute("y1", a[1]);
      l.setAttribute("x2", b[0]); l.setAttribute("y2", b[1]); l.setAttribute("class", cl || "mesL"); sv.append(l); };
    const point = (sv, a) => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", a[0]); c.setAttribute("cy", a[1]);
      c.setAttribute("r", 4 * fE(sv)); c.setAttribute("class", "mesP"); sv.append(c); };
    const texte = (sv, a, tx, dx_, dy_) => { const f_ = fE(sv), g = document.createElementNS(NS, "text");
      g.setAttribute("x", a[0] + (dx_ === undefined ? 8 : dx_) * f_); g.setAttribute("y", a[1] + (dy_ === undefined ? -9 : dy_) * f_);
      g.setAttribute("class", "mesT"); g.setAttribute("font-size", 15 * f_); g.setAttribute("stroke-width", 4 * f_); g.textContent = tx; sv.append(g); };
    const dedans = (z, p) => p[0] >= z[0] - 4 && p[0] <= z[2] + 4 && p[1] >= z[1] - 4 && p[1] <= z[3] + 4;
    const zoneDe = (q, P) => q.z.find(z => P.every(p => dedans(z, p))) || q.z.find(z => dedans(z, P[0]));
    // mm le long d'un axe (0 = x, 1 = y) entre 2 points : l'échelle de la vue + chaque bris traversé
    const mmAxe = (z, a, b, ax) => { let v = Math.abs(b[ax] - a[ax]) * z[4];
      for (const br of (z[5] || [])) if (br[0] === ax && (br[1] - a[ax]) * (br[1] - b[ax]) < 0) v += br[2];
      return v; };
    const dessiner = (q, P, fini, muet) => {
      q.sv.textContent = "";
      for (let i = 1; i < P.length; i++) ligne(q.sv, P[i - 1], P[i]);
      P.forEach(p => point(q.sv, p));
      if (!fini) return;
      const z = zoneDe(q, P);
      if (!z){ toast(t("mesHors"), 4000); return; }
      if (mode === "d"){
        // X, Y ET DIAGONALE (Jean-Julien 2026-12-11) : les 2 côtés en pointillé, chacun avec sa mesure
        const [a, b] = P, dx = mmAxe(z, a, b, 0), dy = mmAxe(z, a, b, 1), d = Math.hypot(dx, dy);
        const fm = v => v.toFixed(1) + (imp() ? " (" + pieds(v) + ")" : "");
        const c_ = [b[0], a[1]];
        if (dx > 0.5 && dy > 0.5){
          ligne(q.sv, a, c_, "mesL2"); ligne(q.sv, c_, b, "mesL2");
          texte(q.sv, [(a[0] + c_[0]) / 2, c_[1]], "X " + fm(dx), -20, b[1] > a[1] ? -8 : 20);
          texte(q.sv, [c_[0], (c_[1] + b[1]) / 2], "Y " + fm(dy), b[0] > a[0] ? 8 : -90, 5);
          texte(q.sv, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], "⟋ " + fm(d), b[0] > a[0] ? -100 : 8, b[1] > a[1] ? 18 : -9);
        } else texte(q.sv, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], fm(d) + " mm");
        if (!muet) toast("X " + dx.toFixed(1) + "   Y " + dy.toFixed(1) + "   ⟋ " + d.toFixed(1) + " mm" + (imp() ? "  (" + pieds(d) + ")" : ""), 9000);
      } else {
        const [a, s, b] = P, u = [a[0] - s[0], a[1] - s[1]], v = [b[0] - s[0], b[1] - s[1]];
        const nu = Math.hypot(...u), nv = Math.hypot(...v);
        if (nu < 1 || nv < 1) return;
        const ang = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (nu * nv)))) * 180 / Math.PI;
        texte(q.sv, s, ang.toFixed(1) + "°");
        if (!muet) toast(ang.toFixed(1) + "°   (" + t("complement") + " " + (Math.abs(90 - ang)).toFixed(1) + "°)", 8000);
      }
    };
    const pageSous = (x, y) => pgs.find(q => { const r = q.im.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    const suivre = ev => {
      const q = tenu.q, r = q.im.getBoundingClientRect(), f = q.w / r.width;
      const x = (ev.clientX - r.left) * f, y = (ev.clientY - r.top) * f;
      const p = accroche(q, x, y, 24 * f); tenu.p = p;
      const P = (pgA === q && pts.length < (mode === "a" ? 3 : 2) ? pts : []).concat([p]);
      dessiner(q, P, false);
      // loupe : 4x l'écran (au moins 1 pixel du plan par pixel de la loupe), au-dessus du doigt
      const S = Math.max(LT / (4 / f), 24), cx = lc.getContext("2d");
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = "#fff"; cx.fillRect(0, 0, LT, LT);
      const oi = q.ovi && !q.ovc.hidden ? q.ovi : null;
      if (oi){                                             // (image nette du plan vectoriel)
        const kk = oi.Wd / q.w * oi.k;
        cx.drawImage(q.im, p[0] - S / 2, p[1] - S / 2, S, S, 0, 0, LT, LT);
        cx.drawImage(q.ovc, (p[0] - S / 2) * kk - oi.vx * oi.k, (p[1] - S / 2) * kk - oi.vy * oi.k, S * kk, S * kk, 0, 0, LT, LT);
      } else cx.drawImage(q.im, p[0] - S / 2, p[1] - S / 2, S, S, 0, 0, LT, LT);
      const k = LT / S; cx.strokeStyle = "#e8590c"; cx.lineWidth = 2;
      if (P.length > 1){ const a = P[P.length - 2]; cx.beginPath(); cx.moveTo(LT / 2 + (a[0] - p[0]) * k, LT / 2 + (a[1] - p[1]) * k); cx.lineTo(LT / 2, LT / 2); cx.stroke(); }
      cx.beginPath(); cx.moveTo(LT / 2 - 14, LT / 2); cx.lineTo(LT / 2 + 14, LT / 2); cx.moveTo(LT / 2, LT / 2 - 14); cx.lineTo(LT / 2, LT / 2 + 14); cx.stroke();
      cx.beginPath(); cx.arc(LT / 2, LT / 2, 4, 0, 2 * Math.PI); cx.stroke();
      let ly = ev.clientY - LT - 60; if (ly < 8) ly = ev.clientY + 50;
      loupe.style.left = Math.max(8, Math.min(window.innerWidth - LT - 8, ev.clientX - LT / 2)) + "px"; loupe.style.top = ly + "px";
      loupe.hidden = false;
    };
    // après un zoom : la mesure redessinée (traits et chiffres à la même taille à l'écran)
    apresRendu = () => { if (pgA && pts.length && !tenu) dessiner(pgA, pts, pts.length === (mode === "a" ? 3 : 2), true); };
    tenuAnnule = () => { if (tenu){ const q = tenu.q; tenu = null; loupe.hidden = true;
      if (pgA === q && pts.length) dessiner(q, pts, false); else q.sv.textContent = ""; } };
    zone.addEventListener("pointerdown", ev => {
      if (!mode || !ev.isPrimary) return;
      const q = pageSous(ev.clientX, ev.clientY); if (!q) return;
      ev.preventDefault();
      if (pgA !== q || pts.length >= (mode === "a" ? 3 : 2)){ effacer(); }
      tenu = {q, id: ev.pointerId}; try { zone.setPointerCapture(ev.pointerId); } catch (e) {}
      suivre(ev);
    });
    zone.addEventListener("pointermove", ev => { if (tenu && ev.pointerId === tenu.id) suivre(ev); });
    zone.addEventListener("pointerup", ev => {
      if (!tenu || ev.pointerId !== tenu.id) return;
      const q = tenu.q, p = tenu.p; tenu = null; loupe.hidden = true;
      pgA = q; pts.push(p);
      dessiner(q, pts, pts.length === (mode === "a" ? 3 : 2));
    });
    zone.addEventListener("pointercancel", () => tenuAnnule());
    // DOIGT TENU = LOUPE, jamais le menu « Copier / Télécharger l'image » du téléphone (Jean-Julien 2026-12-11)
    zone.addEventListener("contextmenu", ev => { if (mode) ev.preventDefault(); });
    zone.addEventListener("dragstart", ev => ev.preventDefault());
  }
  // 2 doigts : zoom autour du milieu des doigts ; 1 doigt : défiler ; double touche : 1x / 3x
  // (plan vectoriel : jusqu'à 40x, toujours net - Jean-Julien 2026-12-11)
  const ZMAX = pgs.some(q => q.fv) ? 40 : 8;
  let d0 = 0, e0 = 1, m0 = null;
  const dist = ev => Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
  zone.addEventListener("touchstart", ev => { if (ev.touches.length === 2){ tenuAnnule(); d0 = dist(ev); e0 = ech;
    const r = zone.getBoundingClientRect(), cx = (ev.touches[0].clientX + ev.touches[1].clientX) / 2 - r.left, cy = (ev.touches[0].clientY + ev.touches[1].clientY) / 2 - r.top;
    m0 = {cx, cy, x: (zone.scrollLeft + cx) / ech, y: (zone.scrollTop + cy) / ech}; } }, {passive: true});
  zone.addEventListener("touchmove", ev => { if (ev.touches.length === 2 && d0){ ev.preventDefault();
    ech = Math.max(1, Math.min(ZMAX, e0 * dist(ev) / d0)); appliquer(); planifierRendu();
    const r = zone.getBoundingClientRect(), cx = (ev.touches[0].clientX + ev.touches[1].clientX) / 2 - r.left,
      cy = (ev.touches[0].clientY + ev.touches[1].clientY) / 2 - r.top;     // (2 doigts : zoomer ET déplacer)
    zone.scrollLeft = m0.x * ech - cx; zone.scrollTop = m0.y * ech - cy; } }, {passive: false});
  zone.addEventListener("touchend", ev => { if (ev.touches.length < 2){ d0 = 0; planifierRendu(); } });
  zone.addEventListener("dblclick", ev => { const r = zone.getBoundingClientRect(), cx = ev.clientX - r.left, cy = ev.clientY - r.top;
    const x = (zone.scrollLeft + cx) / ech, y = (zone.scrollTop + cy) / ech; ech = ech > 1.5 ? 1 : 3; appliquer();
    zone.scrollLeft = x * ech - cx; zone.scrollTop = y * ech - cy; planifierRendu(); });
  zone.addEventListener("wheel", ev => { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault();
    ech = Math.max(1, Math.min(ZMAX, ech * (ev.deltaY < 0 ? 1.15 : 1 / 1.15))); appliquer(); planifierRendu(); }, {passive: false});
}
async function ouvrirTexte(texte){
  majOccupe++;                                            // (une job s'ouvre : pas de rechargement de mise à jour pendant ce temps)
  try { return await ouvrirTexte_(texte); } finally { majOccupe--; }
}
async function ouvrirTexte_(texte){
  const lien = String(texte).match(/[#&]j=([0-9a-f]{8,32})\.([A-Za-z0-9_-]{16,})/);
  // lien court d'un assemblage (code QR des plans, 2026-11-27) : …#j=<id>.<clé>&a=<assemblage>
  const asmLien = (String(texte).match(/[#&]a=([^&#\s]+)/) || [])[1];
  if (lien){
    toast(t("telechargement"), 4000);
    try { texte = await telechargerJob(lien[1], lien[2]); $("toast").hidden = true; }
    catch (e) { toast(t(navigator.onLine === false ? "pasInternet" : "lienBrise"), 6000); return false; }
  }
  let J;
  try { J = await lire(texte); } catch (e) { toast(t("pasCode")); return false; }
  let o = null;
  try { o = await enregistrer(J); } catch (e) { /* mémoire pleine : on montre quand même */ }
  let JOBo = J.a ? null : J;
  if (J.a && o && o.job){ try { JOBo = await lire(o.job); } catch (e) { JOBo = null; } }
  let asmV = "";
  try { asmV = asmLien ? decodeURIComponent(asmLien) : ""; } catch (e) { asmV = ""; }
  if (!J.a && asmV && J.A && J.A.includes(asmV)) await afficher(J, J, asmV);
  else await afficher(J, JOBo);
  return true;
}

/* ================================================================ scanner (caméra) */
let flux = null, detecteur = null, boucleScan = 0;
async function lecteur(){
  if (detecteur) return detecteur;
  if (!("BarcodeDetector" in window)) return null;
  try {
    const f = await BarcodeDetector.getSupportedFormats();
    if (!f.includes("qr_code")) return null;
  } catch (e) { /* certains navigateurs n'ont pas getSupportedFormats */ }
  detecteur = new BarcodeDetector({formats: ["qr_code"]});
  return detecteur;
}
async function scanner(){
  montrer("ecranScan", true);
  $("scanMsg").textContent = t("viser");
  const d = await lecteur();
  if (!d){ $("scanMsg").textContent = t("pasLecteur"); return; }
  try {
    flux = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: "environment"}, width: {ideal: 1920}, height: {ideal: 1080}}, audio: false});
  } catch (e) { $("scanMsg").textContent = t("pasCamera"); return; }
  const v = $("video"); v.srcObject = flux; await v.play().catch(() => {});
  const id = ++boucleScan;
  const tour = async () => {
    if (id !== boucleScan || !flux) return;
    try {
      if (v.readyState >= 2){
        const r = await d.detect(v);
        const bon = r.find(x => /SMJ1\.|[#&]j=/.test(x.rawValue || ""));
        if (bon && id === boucleScan){
          if (navigator.vibrate) navigator.vibrate(60);
          arreterScan(); history.replaceState({e: "ecranVue"}, "");
          await ouvrirTexte(bon.rawValue); return;
        }
      }
    } catch (e) { /* image pas prête */ }
    setTimeout(tour, 160);
  };
  tour();
}
function arreterScan(){
  boucleScan++;
  if (flux){ flux.getTracks().forEach(k => k.stop()); flux = null; }
  const v = $("video"); if (v) v.srcObject = null;
}
$("fPhoto").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
  const d = await lecteur(); if (!d){ toast(t("pasLecteur")); return; }
  try {
    const im = await createImageBitmap(f);
    const r = await d.detect(im);
    const bon = r.find(x => /SMJ1\.|[#&]j=/.test(x.rawValue || ""));
    if (!bon){ toast(t("rienTrouve")); return; }
    arreterScan(); history.replaceState({e: "ecranVue"}, "");
    await ouvrirTexte(bon.rawValue);
  } catch (err) { toast(t("rienTrouve")); }
});
$("fJob").addEventListener("change", e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
  const r = new FileReader(); r.onload = () => ouvrirTexte(String(r.result)); r.readAsText(f);
});

/* ================================================================ géométrie : prisme (section x longueur), bouts coupés comme dans SMJ */
/* HSS creux (vraie forme) : cercle [cx, cy, r, -t] ; polygone dont le dernier nombre est -t (sinon 0) */
function paroiSec(s){
  if (s.length === 4) return -s[3] / 10;
  if (s.length > 4 && s.length % 2 === 1 && s[s.length - 1] < 0) return -s[s.length - 1] / 10;
  return 0;
}
/* contour intérieur d'un tube : même nombre de points, décalé de t vers l'intérieur (coins arrondis : rayon - t) */
function interieur(P, t){
  const m = P.length; let A = 0; for (let i = 0; i < m; i++){ const p = P[i], q = P[(i + 1) % m]; A += p[0] * q[1] - q[0] * p[1]; }
  const sg = A >= 0 ? 1 : -1;
  return P.map((p, i) => {
    const a = P[(i + m - 1) % m], c = P[(i + 1) % m];
    const n1 = [sg * (p[1] - a[1]), -sg * (p[0] - a[0])], n2 = [sg * (c[1] - p[1]), -sg * (c[0] - p[0])];
    const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
    const u1 = [n1[0] / l1, n1[1] / l1], u2 = [n2[0] / l2, n2[1] / l2];
    const b = [u1[0] + u2[0], u1[1] + u2[1]], lb = Math.hypot(...b);
    if (lb < 1e-6) return [p[0] - u1[0] * t, p[1] - u1[1] * t];
    const k = t / Math.max(0.3, (b[0] * u1[0] + b[1] * u1[1]) / lb);     // (normales vers l'extérieur : on rentre)
    return [p[0] - b[0] / lb * k, p[1] - b[1] / lb * k];
  });
}
function section(s){
  if (s.length === 3 || s.length === 4){
    const [cx, cy, r] = s.map(v => v / 10), P = [];
    for (let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return P;
  }
  const P = [];
  for (let i = 0; i + 1 < s.length; i += 2) P.push([s[i] / 10, s[i + 1] / 10]);
  return P;
}
function trianguler(P){                     // oreilles (polygone simple, convexe ou non)
  const n = P.length, idx = [...Array(n).keys()], T = [];
  let A = 0; for (let i = 0; i < n; i++){ const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  const sg = A >= 0 ? 1 : -1;
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  // un point SUR le bord de l'oreille la bloque aussi (ponts des trous), sauf s'il est un de ses 3 coins
  const meme = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
  const dans = (p, a, b, c) => !meme(p, a) && !meme(p, b) && !meme(p, c)
    && sg * cr(a, b, p) >= -1e-9 && sg * cr(b, c, p) >= -1e-9 && sg * cr(c, a, p) >= -1e-9;
  let garde = 0;
  while (idx.length > 3 && garde++ < 5000){
    let fait = false;
    for (let k = 0; k < idx.length; k++){
      const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length];
      const a = P[i0], b = P[i1], c = P[i2];
      if (sg * cr(a, b, c) <= 1e-9) continue;
      if (idx.some(j => j !== i0 && j !== i1 && j !== i2 && dans(P[j], a, b, c))) continue;
      T.push([i0, i1, i2]); idx.splice(k, 1); fait = true; break;
    }
    if (!fait){                              // bloqué (ponts des trous superposés) : enlever un sommet aligné
      for (let k = 0; k < idx.length && !fait; k++){
        const a = P[idx[(k + idx.length - 1) % idx.length]], b = P[idx[k]], c = P[idx[(k + 1) % idx.length]];
        if (Math.abs(cr(a, b, c)) <= 1e-7){ idx.splice(k, 1); fait = true; }
      }
    }
    if (!fait) break;
  }
  if (idx.length === 3) T.push([idx[0], idx[1], idx[2]]);
  else for (let k = 1; k + 1 < idx.length; k++) T.push([idx[0], idx[k], idx[k + 1]]);
  return T;
}
const cacheTri = new Map();
/* VRAIS TROUS (Jean-Julien 2026-11-30) : la face plane est percée (polygone avec trous) et le perçage a sa paroi.
   Tout bout de trou qui tombe sur une face plane perpendiculaire à son axe ; sinon, le disque foncé d'avant. */
const NTR = 16;
/* OBLONG (Jean-Julien 2026-12-01 : plaque de bout des marches en caillebotis, 12.7 x 22.2) : trou [8] = longueur
   hors-tout x 10, [9..11] = son axe (x 1000). Repère du trou : u le long de l'oblong (ou au hasard pour un rond), v. */
function formeTrou(h, nn, r){
  let a = Math.abs(nn[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], hl = 0;
  if (h.length > 11 && h[8] / 10 > 2 * r + 0.01){
    const s = [h[9], h[10], h[11]], ps = s[0] * nn[0] + s[1] * nn[1] + s[2] * nn[2];
    const t = [s[0] - ps * nn[0], s[1] - ps * nn[1], s[2] - ps * nn[2]];
    if (Math.hypot(...t) > 1){ hl = h[8] / 20 - r; a = null; var u0 = t; }
  }
  let u = a ? [nn[1] * a[2] - nn[2] * a[1], nn[2] * a[0] - nn[0] * a[2], nn[0] * a[1] - nn[1] * a[0]] : u0;
  const lu = Math.hypot(...u) || 1; u = u.map(x => x / lu);
  const v = [nn[1] * u[2] - nn[2] * u[1], nn[2] * u[0] - nn[0] * u[2], nn[0] * u[1] - nn[1] * u[0]];
  return { u, v, hl };
}
/* point k sur N du bord du trou (u, v) : cercle, ou oblong (2 demi-cercles écartés de 2 hl) */
function ptTrou(k, N, r, hl){
  const t = (hl > 0 ? (k + 0.5) : k) / N * Math.PI * 2, c = Math.cos(t);
  return [r * c + (hl > 0 ? Math.sign(c) * hl : 0), r * Math.sin(t)];
}
const STAT_TROUS = {reels: 0, disques: 0, quoi: {}};      // vérification (SMJ : tous les trous typiques doivent être percés)
function aireS(Q){ let A = 0; for (let i = 0; i < Q.length; i++){ const a = Q[i], b = Q[(i + 1) % Q.length]; A += a[0] * b[1] - b[0] * a[1]; } return A / 2; }
function dansPoly(Q, x, y){ let r = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++){ const a = Q[i], b = Q[j];
  if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
function distSeg(p, a, b){ const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
function coupe(a, b, c, d){ const cr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d);
  return ((d1 > 1e-9 && d2 < -1e-9) || (d1 < -1e-9 && d2 > 1e-9)) && ((d3 > 1e-9 && d4 < -1e-9) || (d3 < -1e-9 && d4 > 1e-9)); }
/* polygone (sommets [x, y, ...]) + anneaux intérieurs -> triangles (sommets), ou null si ça ne ferme pas juste */
function percerFace(outer, rings){
  const sgO = aireS(outer) >= 0 ? 1 : -1;
  let poly = outer.slice();
  const R = rings.map(r => (aireS(r) >= 0 ? 1 : -1) === sgO ? r.slice().reverse() : r.slice());
  R.sort((a, b) => Math.max(...b.map(p => p[0])) - Math.max(...a.map(p => p[0])));
  for (let h = 0; h < R.length; h++){
    const ring = R[h]; let im = 0; for (let i = 1; i < ring.length; i++) if (ring[i][0] > ring[im][0]) im = i;
    const M = ring[im], autres = R.slice(h + 1);
    const cand = poly.map((v, k) => [Math.hypot(v[0] - M[0], v[1] - M[1]), k]).sort((a, b) => a[0] - b[0]);
    let kb = -1;
    for (const [, k] of cand){
      const V = poly[k]; let ok = true;
      for (let i = 0; i < poly.length && ok; i++){ const a = poly[i], b = poly[(i + 1) % poly.length]; if (coupe(M, V, a, b)) ok = false; }
      for (const r of [ring].concat(autres)) for (let i = 0; i < r.length && ok; i++){ const a = r[i], b = r[(i + 1) % r.length]; if (coupe(M, V, a, b)) ok = false; }
      const mx = (M[0] + V[0]) / 2, my = (M[1] + V[1]) / 2;
      if (ok && (!dansPoly(outer, mx, my) || autres.some(r => dansPoly(r, mx, my)) || rings.some(r => dansPoly(r, mx, my)))) ok = false;
      if (ok){ kb = k; break; }
    }
    if (kb < 0) return null;
    const tour = []; for (let i = 0; i <= ring.length; i++) tour.push(ring[(im + i) % ring.length]);
    poly = poly.slice(0, kb + 1).concat(tour, [poly[kb]], poly.slice(kb + 1));
  }
  const T = trianguler(poly);
  const vise = Math.abs(aireS(outer)) - rings.reduce((s, r) => s + Math.abs(aireS(r)), 0);
  let somme = 0;
  for (const [a, b, c] of T){ const A = sgO * aireS([poly[a], poly[b], poly[c]]); if (A < -1e-6) return null; somme += A; }
  if (Math.abs(somme - vise) > Math.max(0.5, vise * 1e-3)) return null;
  return T.map(t => t.map(i => poly[i]));
}
/* ajoute la pièce « it » (déplacée de dx, moins l'origine O) ; rend ses coins */
function solide(J, it, dx, O, out){
  const f = J.F[it[0]], s = J.S[f[0]], P = section(s), d = f[1];
  const c0 = f[2] ? [f[2][0] / 1e4, f[2][1] / 1e4] : null, c1 = f[3] ? [f[3][0] / 1e4, f[3][1] / 1e4] : null;
  const Z = [it[5], it[6], it[7]], X = [it[8], it[9], it[10]];
  const nz = Math.hypot(...Z) || 1, nx = Math.hypot(...X) || 1;
  for (let i = 0; i < 3; i++){ Z[i] /= nz; X[i] /= nx; }
  const Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
  const ox = it[2] + (dx ? dx[0] : 0) - O[0], oy = it[3] + (dx ? dx[1] : 0) - O[1], oz = it[4] + (dx ? dx[2] : 0) - O[2];
  const W = (x, y, z) => {
    let zz = z;
    if (c0 && d > 0) zz += (1 - z / d) * (c0[0] * x + c0[1] * y);
    if (c1 && d > 0) zz += (z / d) * (c1[0] * x + c1[1] * y);
    return [ox + X[0] * x + Y[0] * y + Z[0] * zz, oy + X[1] * x + Y[1] * y + Z[1] * zz, oz + X[2] * x + Y[2] * y + Z[2] * zz];
  };
  const n = P.length, Zc = (f[8] && f[8][0] && f[8][0].length === n) ? f[8] : null;
  const tP = paroiSec(s), Pi = tP > 0 ? interieur(P, tP) : null;       // HSS creux : contour intérieur   // copes (selles) : bout de chaque génératrice
  const Wb = (x, y, zz) => [ox + X[0] * x + Y[0] * y + Z[0] * zz, oy + X[1] * x + Y[1] * y + Z[1] * zz, oz + X[2] * x + Y[2] * y + Z[2] * zz];
  const bas = Zc ? P.map((p, i) => Wb(p[0], p[1], Zc[0][i] / 10)) : P.map(p => W(p[0], p[1], 0));
  const haut = Zc ? P.map((p, i) => Wb(p[0], p[1], Zc[1][i] / 10)) : P.map(p => W(p[0], p[1], d));
  const basI = Pi ? (Zc ? Pi.map((p, i) => Wb(p[0], p[1], Zc[0][i] / 10)) : Pi.map(p => W(p[0], p[1], 0))) : null;
  const hautI = Pi ? (Zc ? Pi.map((p, i) => Wb(p[0], p[1], Zc[1][i] / 10)) : Pi.map(p => W(p[0], p[1], d))) : null;
  const tri = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx_ = uy * vz - uz * vy, ny_ = uz * vx - ux * vz, nz_ = ux * vy - uy * vx;
    const l = Math.hypot(nx_, ny_, nz_) || 1; nx_ /= l; ny_ /= l; nz_ /= l;
    out.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    out.n.push(nx_, ny_, nz_, nx_, ny_, nz_, nx_, ny_, nz_);
    if (out.id) out.id.push(out.k[0], out.k[1], out.k[2], out.k[0], out.k[1], out.k[2], out.k[0], out.k[1], out.k[2]);
  };
  // ---- vrais trous : quelles faces planes sont percées, et par quels anneaux
  const zLoc = (x, y, bout) => bout === 0 ? (c0 && d > 0 ? c0[0] * x + c0[1] * y : 0) : d + (c1 && d > 0 ? c1[0] * x + c1[1] * y : 0);
  const zb = P.map((p, i) => Zc ? Zc[0][i] / 10 : zLoc(p[0], p[1], 0)), zh = P.map((p, i) => Zc ? Zc[1][i] / 10 : zLoc(p[0], p[1], 1));
  let A2p = 0; for (let i = 0; i < n; i++){ const a = P[i], c = P[(i + 1) % n]; A2p += a[0] * c[1] - c[0] * a[1]; }
  const sgP = A2p >= 0 ? 1 : -1;
  const capR = [[], []], sideR = new Map(), murs = [], reels = new Set();
  if (Array.isArray(f[10]) && f[10].length){
    f[10].forEach((h, ih) => {
      const c = [h[0] / 10, h[1] / 10, h[2] / 10], nl = Math.hypot(h[3], h[4], h[5]) || 1, nn = [h[3] / nl, h[4] / nl, h[5] / nl];
      const r = h[6] / 20, dp = h[7] / 10;
      if (!(r > 0.5) || !(dp > 0)) return;
      const { u, v, hl } = formeTrou(h, nn, r);
      const anneau = q => { const L = []; for (let k = 0; k < NTR; k++){ const [cu, cv] = ptTrou(k, NTR, r, hl);
        L.push([0, 1, 2].map(i => q[i] + u[i] * cu + v[i] * cv)); } return L; };
      const bouts = [c, [c[0] + nn[0] * dp, c[1] + nn[1] * dp, c[2] + nn[2] * dp]], trouve = [];
      for (const q of bouts){
        let ok = null;
        // bouts du prisme (faces du contour) : seulement un bout plan non coupé
        if (Math.abs(nn[2]) > 0.98 && !Zc) for (const bt of [0, 1]){
          if ((bt === 0 ? c0 : c1) || Math.abs(q[2] - (bt ? d : 0)) > 1) continue;
          const Ln = anneau(q).map(p => [p[0], p[1], bt ? d : 0]);
          if (!Ln.every(p => dansPoly(P, p[0], p[1]) && P.every((a, i) => distSeg(p, a, P[(i + 1) % n]) > 0.3))) continue;
          ok = { f: "c" + bt, L: Ln }; break;
        }
        // côtés du prisme (bande bas-haut le long d'une arête du contour)
        if (!ok && Math.abs(nn[2]) < 0.02) for (let i = 0; i < n && !ok; i++){
          const A = P[i], B = P[(i + 1) % n], Lg = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Lg < 2 * r) continue;
          const e = [(B[0] - A[0]) / Lg, (B[1] - A[1]) / Lg], no = [sgP * e[1], -sgP * e[0]];
          if (Math.abs(nn[0] * no[0] + nn[1] * no[1]) < 0.98) continue;
          if (Math.abs((q[0] - A[0]) * no[0] + (q[1] - A[1]) * no[1]) > 1) continue;
          const j = (i + 1) % n, Q = [[0, zb[i]], [Lg, zb[j]], [Lg, zh[j]], [0, zh[i]]];
          const Ln = anneau(q).map(p => { const sx = (p[0] - A[0]) * e[0] + (p[1] - A[1]) * e[1]; return [A[0] + e[0] * sx, A[1] + e[1] * sx, p[2], sx]; });
          if (!Ln.every(p => dansPoly(Q, p[3], p[2]) && Q.every((a, k) => distSeg([p[3], p[2]], a, Q[(k + 1) % 4]) > 0.3))) continue;
          ok = { f: i, L: Ln };
        }
        trouve.push(ok);
      }
      if (!trouve[0] || !trouve[1] || trouve[0].f === trouve[1].f) return;
      reels.add(ih);
      for (const t of trouve){
        const Rg = typeof t.f === "string" ? t.L.map(p => [p[0], p[1], p[0], p[1], p[2]]) : t.L.map(p => [p[3], p[2], p[0], p[1], p[2]]);
        Rg.ih = ih;
        if (typeof t.f === "string") capR[+t.f[1]].push(Rg);
        else { if (!sideR.has(t.f)) sideR.set(t.f, []); sideR.get(t.f).push(Rg); }
      }
      murs.push([trouve[0].L, trouve[1].L, c, nn, ih, u, hl]);
    });
  }
  const triP = (a, b, c) => tri(Wb(a[2], a[3], a[4]), Wb(b[2], b[3], b[4]), Wb(c[2], c[3], c[4]));
  const bordTrou = L => { if (out.e && !out.sa) for (let k = 0; k < L.length; k++){ const a = Wb(L[k][2], L[k][3], L[k][4]), b = Wb(L[(k + 1) % L.length][2], L[(k + 1) % L.length][3], L[(k + 1) % L.length][4]);
    out.e.push(a[0], a[1], a[2], b[0], b[1], b[2]); } };
  const perceSide = new Set();
  for (const [i, rings] of sideR){
    const j = (i + 1) % n, A = P[i], B = P[j], Lg = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / Lg, (B[1] - A[1]) / Lg];
    const O3 = (sx, z) => [sx, z, A[0] + e[0] * sx, A[1] + e[1] * sx, z];
    const T = percerFace([O3(0, zb[i]), O3(Lg, zb[j]), O3(Lg, zh[j]), O3(0, zh[i])], rings);
    if (!T) continue;
    perceSide.add(i); for (const [a, b, c] of T) triP(a, b, c); rings.forEach(bordTrou);
  }
  for (let i = 0; i < n; i++){ if (perceSide.has(i)) continue; const j = (i + 1) % n; tri(bas[i], bas[j], haut[j]); tri(bas[i], haut[j], haut[i]); }
  if (Pi) for (let i = 0; i < n; i++){ const j = (i + 1) % n; tri(basI[j], basI[i], hautI[i]); tri(basI[j], hautI[i], hautI[j]); }   // paroi intérieure
  const key = s.join(",");
  let T = cacheTri.get(key); if (!T){ T = trianguler(P); cacheTri.set(key, T); }
  const plat = k => !Zc || (Math.max(...Zc[k]) - Math.min(...Zc[k])) < 10 || (() => {   // bout coupé plan (onglet) : fermé
    const z = Zc[k], m = z.length; let e = 0;                                            // selle : on voit la cope (bout ouvert)
    for (let i = 0; i < m; i++) e = Math.max(e, Math.abs(z[i] + z[(i + m / 2) % m] - z[(i + m / 4) % m] - z[(i + 3 * m / 4) % m]));
    return e < 10; })();
  const fb = plat(0), fh = plat(1);
  // BOUT COLLÉ à un autre solide de la même pièce (poutre encochée) : sa face de bout est rentrée de 0.3 dans la
  // section -> son bord n'est plus dans le plan des faces de côté (il s'y battait en profondeur : une fine ligne au
  // joint - Jean-Julien 2026-12-01 : « c'est une pièce pas deux, il n'y a pas de joint, enlève cette ligne »)
  const jt0 = it.length > 12 ? it[12] : 0;
  const rentrer = (Q, e) => {
    const m = Q.length; let A = 0; for (let i = 0; i < m; i++){ const p = Q[i], q = Q[(i + 1) % m]; A += p[0] * q[1] - q[0] * p[1]; }
    const sg = A >= 0 ? 1 : -1;
    return Q.map((p, i) => {
      const a = Q[(i + m - 1) % m], c = Q[(i + 1) % m];
      const n1 = [sg * -(p[1] - a[1]), sg * (p[0] - a[0])], n2 = [sg * -(c[1] - p[1]), sg * (c[0] - p[0])];
      const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
      const b = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2], lb = Math.hypot(...b);
      if (lb < 1e-6) return p;
      const k = Math.min(3 * e, e * 2 / lb);                  // (limité dans les coins très aigus)
      return [p[0] + b[0] / lb * k, p[1] + b[1] / lb * k];
    });
  };
  const capH = (!Zc && (jt0 & 2)) ? rentrer(P, 0.3).map(p => W(p[0], p[1], d)) : haut;
  const capB = (!Zc && (jt0 & 1)) ? rentrer(P, 0.3).map(p => W(p[0], p[1], 0)) : bas;
  const capT = [0, 1].map(bt => {
    if (!capR[bt].length) return null;
    const k2 = key + "|" + bt + "|" + JSON.stringify(capR[bt].map(L => L.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)])));
    let R_ = cacheTri.get(k2);
    if (R_ === undefined){ R_ = percerFace(P.map(p => [p[0], p[1], p[0], p[1], bt ? d : 0]), capR[bt]); cacheTri.set(k2, R_); }
    return R_;
  });
  if (Pi){                                     // bouts d'un tube creux : un anneau (l'épaisseur de la paroi)
    for (let i = 0; i < n; i++){ const j = (i + 1) % n;
      if (fh){ tri(haut[i], haut[j], hautI[j]); tri(haut[i], hautI[j], hautI[i]); }
      if (fb){ tri(bas[j], bas[i], basI[i]); tri(bas[j], basI[i], basI[j]); } }
  } else {
  if (fh){ if (capT[1]){ for (const [a, b, c] of capT[1]) triP(a, b, c); capR[1].forEach(bordTrou); } else for (const [a, b, c] of T) tri(capH[a], capH[b], capH[c]); }
  if (fb){ if (capT[0]){ for (const [a, b, c] of capT[0]) triP(c, b, a); capR[0].forEach(bordTrou); } else for (const [a, b, c] of T) tri(capB[c], capB[b], capB[a]); }
  }
  // un trou dont une face n'a pas pu être percée (ou bout non dessiné) : retour au disque foncé
  for (const [i, rings] of sideR) if (!perceSide.has(i)) rings.forEach(L => reels.delete(L.ih));
  [fb, fh].forEach((vu, bt) => { if (!vu || !capT[bt]) capR[bt].forEach(L => reels.delete(L.ih)); });
  // paroi du perçage (normales vers l'axe)
  const mursT = [];
  murs.forEach(m_ => {                         // tube creux : le perçage ne traverse que les parois (pas le vide)
    if (!Pi) { mursT.push(m_); return; }
    const [L0, L1] = m_, lr = (A, B, k) => A.map((p, i) => [0, 1, 2].map(x => p[x] + (B[i][x] - p[x]) * k));
    const dp_ = Math.hypot(...[0, 1, 2].map(x => L1[0][x] - L0[0][x])) || 1, k = Math.min(0.5, tP * 1.05 / dp_);
    mursT.push([L0, lr(L0, L1, k), ...m_.slice(2)], [lr(L1, L0, k), L1, ...m_.slice(2)]);
  });
  mursT.forEach(([L0, L1, c, nn, ih, uu, hl]) => {
    if (!reels.has(ih)) return;
    for (let k = 0; k < NTR; k++){
      const q = (k + 1) % NTR, a0 = Wb(...L0[k].slice(0, 3)), b0 = Wb(...L0[q].slice(0, 3)), a1 = Wb(...L1[k].slice(0, 3)), b1 = Wb(...L1[q].slice(0, 3));
      const t = (k + 0.5) / NTR * Math.PI * 2;
      const mid = [0, 1, 2].map(i => (a0[i] + b0[i]) / 2), C = Wb(c[0], c[1], c[2]);
      const ax = [0, 1, 2].map(i => X[i] * nn[0] + Y[i] * nn[1] + Z[i] * nn[2]);
      let rd = [0, 1, 2].map(i => mid[i] - C[i]); const pr = rd[0] * ax[0] + rd[1] * ax[1] + rd[2] * ax[2];
      rd = rd.map((x, i) => x - pr * ax[i]);
      if (hl > 0){                                // oblong : normale vers le SEGMENT de l'axe (côtés droits plats)
        const uw = [0, 1, 2].map(i => X[i] * uu[0] + Y[i] * uu[1] + Z[i] * uu[2]);
        const pu = Math.max(-hl, Math.min(hl, rd[0] * uw[0] + rd[1] * uw[1] + rd[2] * uw[2]));
        rd = rd.map((x, i) => x - pu * uw[i]);
      }
      const lr = Math.hypot(...rd) || 1; const N = rd.map(x => -x / lr);
      out.p.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1);
      for (let j = 0; j < 6; j++) out.n.push(N[0], N[1], N[2]);
      if (out.id) for (let j = 0; j < 6; j++) out.id.push(out.k[0], out.k[1], out.k[2]);
    }
  });
  if (out.e && !out.sa){                         // arêtes : les deux bouts + les coins vifs sur la longueur
                                                 // (grosse job entière : pas d'arêtes, mais le motif strié reste)
    const L = (a, b) => out.e.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    const jt = it.length > 12 ? it[12] : 0;        // bouts collés à un autre solide de la même pièce : pas de ligne
    // COUTURES entre les solides d'une même pièce (âme et ailes d'un limon en C - Jean-Julien 2026-12-21 : « on ne
    // devrait pas voir la ligne sur le limon ») : [13] sommets sans arête en long, [14] / [15] côtés des bouts
    const cL = new Set(Array.isArray(it[13]) ? it[13] : []), c0 = new Set(Array.isArray(it[14]) ? it[14] : []),
          c1 = new Set(Array.isArray(it[15]) ? it[15] : []);
    for (let i = 0; i < n; i++){ const j = (i + 1) % n; if (!(jt & 1) && !c0.has(i)) L(bas[i], bas[j]); if (!(jt & 2) && !c1.has(i)) L(haut[i], haut[j]); }
    if (Pi) for (let i = 0; i < n; i++){ const j = (i + 1) % n; if (!(jt & 1)) L(basI[i], basI[j]); if (!(jt & 2)) L(hautI[i], hautI[j]); }
    if (s.length !== 3 && !Pi) for (let i = 0; i < n; i++){   // (tube creux : coins arrondis, pas d'arêtes)
      const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
      const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
      const cos = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1);
      if (cos < 0.93 && !cL.has(i)) L(bas[i], haut[i]);
    }
  }
  // PLAQUE STRIÉE (Jean-Julien 2026-11-27) : le motif des plans (chevrons alternés) sur les faces du dessus
  if (out.e && f[11] >= 1){
    // normales EXTÉRIEURES exactes (pas par le centre : faux pour un L ou un U) : côté i du contour, et les 2 bouts
    let A2 = 0; for (let i = 0; i < n; i++){ const a = P[i], c = P[(i + 1) % n]; A2 += a[0] * c[1] - c[0] * a[1]; }
    const sg = A2 >= 0 ? 1 : -1;
    const nCote = i => { const a = P[i], c = P[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const nx = sg * dy / l, ny = -sg * dx / l; return [0, 1, 2].map(k => X[k] * nx + Y[k] * ny); };
    const cote = i => [bas[i], bas[(i + 1) % n], haut[(i + 1) % n], haut[i]];
    // tôle pliée (f[11] = épaisseur x 10) : toute la face striée (les 2 bouts de la tôle séparent ses 2 faces)
    let ch = null;
    if (f[11] > 1){
      const t = f[11] / 10, b = [];
      for (let i = 0; i < n; i++){ const a = P[i], c = P[(i + 1) % n]; if (Math.abs(Math.hypot(c[0] - a[0], c[1] - a[1]) - t) < 0.35) b.push(i); }
      if (b.length === 2){
        const c1 = [], c2 = [];
        for (let k = b[0] + 1; k < b[1]; k++) c1.push(k);
        for (let k = b[1] + 1; k < b[0] + n; k++) c2.push(k % n);
        const z1 = Math.max(-2, ...c1.map(i => nCote(i)[2])), z2 = Math.max(-2, ...c2.map(i => nCote(i)[2]));
        if (c1.length && c2.length && Math.max(z1, z2) > 0.7) ch = z1 >= z2 ? c1 : c2;
      }
    }
    if (ch) for (const i of ch) strie(cote(i), nCote(i), out.e);
    else {
      if (fh && Z[2] >= 0.7) strie(haut, Z, out.e);
      if (fb && -Z[2] >= 0.7) strie(bas, Z.map(v => -v), out.e);
      for (let i = 0; i < n; i++){ const N = nCote(i); if (N[2] >= 0.7) strie(cote(i), N, out.e); }
    }
  }
  // TROUS (Jean-Julien 2026-11-27) : un disque foncé sur chaque face de la pièce, à l'entrée et à la sortie du trou
  if (out.tr && Array.isArray(f[10]) && f[10].length){
    for (let ih = 0; ih < f[10].length; ih++){
      if (reels.has(ih)){ STAT_TROUS.reels++; continue; }      // vrai trou percé plus haut
      STAT_TROUS.disques++; STAT_TROUS.quoi[f[6]] = (STAT_TROUS.quoi[f[6]] || 0) + 1;
      const h = f[10][ih];
      const c = [h[0] / 10, h[1] / 10, h[2] / 10], nn = [h[3] / 1000, h[4] / 1000, h[5] / 1000], r = h[6] / 20, dp = h[7] / 10;
      const { u, v, hl } = formeTrou(h, nn, r);
      for (const [z0, sg] of [[-0.4, -1], [dp + 0.4, 1]]){
        const P0 = [c[0] + nn[0] * z0, c[1] + nn[1] * z0, c[2] + nn[2] * z0], ring = [];
        for (let k = 0; k < 12; k++){
          const [cu, cv] = ptTrou(k, 12, r, hl), q = [0, 1, 2].map(i => P0[i] + u[i] * cu + v[i] * cv);
          ring.push(Wb(q[0], q[1], q[2]));
        }
        const C = Wb(P0[0], P0[1], P0[2]), NW = [X[0] * nn[0] + Y[0] * nn[1] + Z[0] * nn[2], X[1] * nn[0] + Y[1] * nn[1] + Z[1] * nn[2], X[2] * nn[0] + Y[2] * nn[1] + Z[2] * nn[2]].map(x => x * sg);
        for (let k = 0; k < 12; k++){
          const A = ring[k], B = ring[(k + 1) % 12];
          out.tr.p.push(C[0], C[1], C[2], A[0], A[1], A[2], B[0], B[1], B[2]);
          for (let j = 0; j < 3; j++) out.tr.n.push(NW[0], NW[1], NW[2]);
        }
      }
    }
  }
  return bas.concat(haut);
}
/* motif strié d'une face (même règle que strie3d.py de SMJ) : traits en chevrons, pas 32, rangées à 24 */
function strie(Q, N, e){
  const m = Q.length; if (m < 3) return;
  let best = 0, U = null;
  for (let i = 0; i < m; i++){
    const a = Q[i], b = Q[(i + 1) % m], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
    if (L > best){ best = L; U = d.map(x => x / L); }
  }
  if (!U || best < 1) return;
  const V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]], o = Q[0];
  const P2 = Q.map(p => { const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; return [d[0] * U[0] + d[1] * U[1] + d[2] * U[2], d[0] * V[0] + d[1] * V[1] + d[2] * V[2]]; });
  const u0 = Math.min(...P2.map(p => p[0])), u1 = Math.max(...P2.map(p => p[0]));
  const v0 = Math.min(...P2.map(p => p[1])), v1 = Math.max(...P2.map(p => p[1]));
  const PAS = 32, DEMI = 0.24 * PAS, LEVE = 0.4;
  if (u1 - u0 < PAS || v1 - v0 < 2 * DEMI + 1) return;
  const dans = (x, y) => { let r = false; for (let i = 0; i < m; i++){ const [ax, ay] = P2[i], [bx, by] = P2[(i + 1) % m];
    if (Math.abs(by - ay) < 1e-12) continue; if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) r = !r; } return r; };
  const W3 = (uu, vv) => [o[0] + uu * U[0] + vv * V[0] + LEVE * N[0], o[1] + uu * U[1] + vv * V[1] + LEVE * N[1], o[2] + uu * U[2] + vv * V[2] + LEVE * N[2]];
  let j = 0;
  for (let vv = v0 + PAS * 0.375; vv < v1; vv += PAS * 0.75, j++){
    for (let uu = u0 + PAS / 2 + (j % 2 ? PAS / 2 : 0); uu < u1; uu += PAS){
      const sg = ((Math.round((uu - u0) / PAS) + j) % 2 === 1) ? 1 : -1;
      const ax = uu - DEMI, ay = vv - sg * DEMI, bx = uu + DEMI, by = vv + sg * DEMI;
      if (!dans(ax, ay) || !dans(bx, by)) continue;
      const A = W3(ax, ay), B = W3(bx, by);
      e.push(A[0], A[1], A[2], B[0], B[1], B[2]);
    }
  }
}
/* ANCRAGES (rouge) et BOULONS (gris foncé), comme la 3D de SMJ : J.H = [sorte, c (3), axe x1000 (3), ø, long., plaque] */
function cone(o, a, b, ra, rb, cotes){             // tronc de cône (faces : côté, bout a, bout b)
  const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...ax) || 1, n = ax.map(x => x / L);
  const t = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const lu = Math.hypot(...u) || 1; u = u.map(x => x / lu);
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const pt = (c, r, i) => { const q = i / cotes * Math.PI * 2; return [0, 1, 2].map(j => c[j] + (u[j] * Math.cos(q) + v[j] * Math.sin(q)) * r); };
  const pente = (ra - rb) / L;
  for (let i = 0; i < cotes; i++){
    const a0 = pt(a, ra, i), a1 = pt(a, ra, i + 1), b0 = pt(b, rb, i), b1 = pt(b, rb, i + 1), m = (i + 0.5) / cotes * Math.PI * 2;
    const rad = [0, 1, 2].map(j => u[j] * Math.cos(m) + v[j] * Math.sin(m)), nr0 = rad.map((x, j) => x + n[j] * pente), ln = Math.hypot(...nr0) || 1;
    const nr = nr0.map(x => x / ln);
    o.p.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); for (let j = 0; j < 6; j++) o.n.push(...nr);
    o.p.push(...a, ...a1, ...a0, ...b, ...b0, ...b1); for (let j = 0; j < 3; j++) o.n.push(-n[0], -n[1], -n[2]); for (let j = 0; j < 3; j++) o.n.push(...n);
  }
}
function cylindre(o, a, b, r, k, cotes){
  const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...ax) || 1, n = ax.map(x => x / L);
  const t = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const lu = Math.hypot(...u) || 1; u = u.map(x => x / lu);
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const pt = (c, i) => { const q = i / cotes * Math.PI * 2; return [0, 1, 2].map(j => c[j] + (u[j] * Math.cos(q) + v[j] * Math.sin(q)) * r); };
  for (let i = 0; i < cotes; i++){
    const a0 = pt(a, i), a1 = pt(a, i + 1), b0 = pt(b, i), b1 = pt(b, i + 1), m = (i + 0.5) / cotes * Math.PI * 2;
    const nr = [0, 1, 2].map(j => u[j] * Math.cos(m) + v[j] * Math.sin(m));
    o.p.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); for (let j = 0; j < 6; j++) o.n.push(...nr);
    o.p.push(...a, ...a1, ...a0, ...b, ...b0, ...b1); for (let j = 0; j < 3; j++) o.n.push(-n[0], -n[1], -n[2]); for (let j = 0; j < 3; j++) o.n.push(...n);
  }
}
function biseau(o, p0, n, d, sg, ang){
  const t = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const lu = Math.hypot(...u) || 1; u = u.map(x => x / lu);
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const a = (ang < 0 ? 0 : ang) * Math.PI / 180, pe = ang < 0 ? 0 : 1 / 6;
  const w = [0, 1, 2].map(j => u[j] * Math.cos(a) + v[j] * Math.sin(a));
  const q = [n[1] * w[2] - n[2] * w[1], n[2] * w[0] - n[0] * w[2], n[0] * w[1] - n[1] * w[0]];
  const s = 1.2 * d, tm = 0.4 * d, sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const P = sq.map(([x, y]) => [0, 1, 2].map(j => p0[j] + n[j] * sg * x * s * pe + w[j] * x * s + q[j] * y * s))
    .concat(sq.map(([x, y]) => [0, 1, 2].map(j => p0[j] + n[j] * sg * tm + w[j] * x * s + q[j] * y * s)));
  const c = [0, 1, 2].map(j => P.reduce((z, p) => z + p[j], 0) / 8);
  for (const f of [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]){
    let Q = f.map(k => P[k]);
    const e1 = [0, 1, 2].map(j => Q[1][j] - Q[0][j]), e2 = [0, 1, 2].map(j => Q[2][j] - Q[0][j]);
    let nr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const ln = Math.hypot(...nr) || 1; nr = nr.map(x => x / ln);
    const m = [0, 1, 2].map(j => (Q[0][j] + Q[1][j] + Q[2][j] + Q[3][j]) / 4 - c[j]);
    if (nr[0] * m[0] + nr[1] * m[1] + nr[2] * m[2] < 0){ Q = Q.reverse(); nr = nr.map(x => -x); }
    o.p.push(...Q[0], ...Q[1], ...Q[2], ...Q[0], ...Q[2], ...Q[3]); for (let j = 0; j < 6; j++) o.n.push(...nr);
  }
}
function formesChimique(c, ax, d, L, tp, ds, ls, hef, mode){
  /* (copie de ancrages_murs.formes_chimique de SMJ : UN SEUL DESSIN) [sorte, a, b, ra, rb, côtés, matière].
     HY 270 + tige HAS + tamis HIT-SC dans le bloc creux, d'après Hilti : la tige entre jusqu'au BOUT DU TAMIS (ls),
     jamais plus loin ; le reste dépasse de l'écrou. Tamis comme la photo de Hilti : cadre NOIR (collet carré, bague
     de centrage, 4 nervures à dents, bague et pointe), toile BLANCHE ; chimique en champignon derrière la paroi. */
  const din = Math.round(d / 25.4 * 16) / 16, tpi = {0.25: 20, 0.3125: 18, 0.375: 16, 0.5: 13, 0.625: 11, 0.75: 10}[din] || 13;
  const at = k => [c[0] + ax[0] * k, c[1] + ax[1] * k, c[2] + ax[2] * k], add = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s, p[2] + v[2] * s];
  const out = [], tw = Math.max(3, 0.2 * d), hn = 0.875 * d, pas = 25.4 / tpi;
  if (hef === undefined || hef === null) hef = ls;
  if (!mode) mode = 0;
  const s0 = Math.min(hef - L, -(tp + tw + hn));
  out.push(["cyl", at(-(tp + tw)), at(-tp), 1.05 * d, 1.05 * d, 16, "rondelle"]);
  out.push(["cyl", at(-(tp + tw + hn)), at(-(tp + tw)), 0.85 * d, 0.85 * d, 6, "acier"]);
  const r1 = d / 2, r0 = d / 2 - 0.6 * pas;
  for (let k = s0; k < -1e-6; ){ const k2 = Math.min(0, k + pas); out.push(["cone", at(k), at((k + k2) / 2), r0, r1, 8, "acier"]); out.push(["cone", at((k + k2) / 2), at(k2), r1, r0, 8, "acier"]); k = k2; }
  out.push(["cyl", at(0), at(Math.min(hef, ls - 0.55 * ds - 0.5)), (r0 + r1) / 2, (r0 + r1) / 2, 8, "acier"]);   /* jusqu'à la pointe fermée */
  const rs = ds / 2, lp = 0.55 * ds, lb = ls - lp, bg = 0.3 * ds;
  /* DIAMÈTRE RÉEL (Jean-Julien 2026-12-03) : tout le tamis tient dans son Ø nominal ds, rien ne dépasse rs */
  const t0 = Math.abs(ax[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u = [ax[1] * t0[2] - ax[2] * t0[1], ax[2] * t0[0] - ax[0] * t0[2], ax[0] * t0[1] - ax[1] * t0[0]];
  const lu = Math.hypot(...u) || 1; u = u.map(x => x / lu);
  const v = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
  const dir = (q, r) => [0, 1, 2].map(m => (u[m] * Math.cos(q) + v[m] * Math.sin(q)) * r);
  /* CHAQUE TAMIS AU COMPLET (Jean-Julien 2026-12-22) : collet, nervures à dents, treillis et ses mailles, bague ; pointe au fond */
  const bords = ls <= 100 ? [0, lb] : [0, ls < 150 ? 50 : ls / 2, lb];
  for (let n = 0; n + 1 < bords.length; n++){
    const a0 = bords[n], b0 = bords[n + 1];
    out.push(["cyl", at(a0), at(a0 + 1.5), rs - 0.3, rs - 0.3, 16, "noir"]);
    out.push(["cyl", at(a0), at(a0 + 1.4), rs, rs, 4, "noir"]);
    out.push(["cyl", at(a0 + 6), at(a0 + 7.4), rs, rs, 4, "noir"]);
    for (let j = 0; j < 4; j++){
      const o = dir((j + 0.5) / 4 * Math.PI * 2, rs - 1.2), e = dir(j / 4 * Math.PI * 2, 1);
      out.push(["cyl", add(at(a0 + 1.4), o, 1), add(at(a0 + 6), o, 1), 0.7, 0.7, 4, "noir"]);
      out.push(["cyl", add(at(a0 + 7.4), e, rs - 0.6), add(at(b0), e, rs - 0.6), 0.55, 0.55, 4, "noir"]);
      for (let z = a0 + 11; z < b0 - bg - 1; z += 8.5) out.push(["cone", add(at(z), e, rs - 0.6), add(at(z - 1.5), e, rs - 0.25), 0.6, 0.1, 4, "noir"]);
      for (const f of [0.25, 0.5, 0.75]){
        const g = dir((j + f) / 4 * Math.PI * 2, rs - 0.8);
        out.push(["cyl", add(at(a0 + 7.4), g, 1), add(at(b0 - bg), g, 1), 0.2, 0.2, 4, "chimique"]);
      }
    }
    for (let z = a0 + 11; z < b0 - bg - 1; z += 4.25) out.push(["cyl", at(z - 0.25), at(z + 0.25), rs - 0.65, rs - 0.65, 16, "chimique"]);
    out.push(["cyl", at(a0 + 7.4), at(b0 - bg), rs - 0.8, rs - 0.8, 16, "tamis"]);
    out.push(["cyl", at(b0 - bg), at(b0), rs - 0.3, rs - 0.3, 16, "noir"]);
  }
  out.push(["cone", at(lb), at(ls), rs - 0.3, 0.4, 16, "noir"]);
  if (mode === 2){ out.push(["cyl", at(0), at(lb - 1), rs - 1, rs - 1, 16, "chimique"]); return out; }   /* brique pleine */
  const paroi = mode === 0 ? 32 : 19, rb = rs * 1.12, m0 = paroi + 0.5;
  out.push(["cone", at(m0), at(m0 + 1), rs - 1, rb, 16, "chimique"]);
  out.push(["cyl", at(m0 + 1), at(m0 + 3), rb, rb, 16, "chimique"]);
  out.push(["cone", at(m0 + 3), at(m0 + 4), rb, rs - 1, 16, "chimique"]);
  return out;
}
/* TYPE DU MUR (Jean-Julien 2026-12-03 : « que les murs représentent le type de mur ») : copie de murs_types.motif_3d
   de SMJ (UN SEUL DESSIN, contrôlé par verif_ancrages_murs) : traits [a, b, n] sur la face côté escalier et le dessus.
   types : 0 béton, 1 bloc (vide), 8 bloc plein, 2 et 3 brique (un seul type depuis le 2026-12-06 : parement, vide d'air, isolant, montants,
   gypse ; 2 et 3 = les anciennes briques creuse / pleine), 4 bois, 5 montants + gypse, 6 mur rideau, 7 meneau */
const TYPES_MUR = ["beton", "bloc", "brique", "brique", "bois", "montants", "rideau", "meneau", "bloc_plein", "perso"];
const COUL_MUR = {beton: [200, 198, 192], bloc: [165, 168, 168], bloc_plein: [118, 122, 124], brique: [160, 80, 58],
  bois: [198, 160, 110], montants: [238, 236, 230], rideau: [150, 196, 222], meneau: [120, 126, 132], perso: [196, 188, 168]};
const COUL_MOTIF = {beton: [104, 102, 97], bloc: [92, 94, 94], bloc_plein: [58, 60, 62], brique: [218, 210, 196],
  bois: [120, 88, 52], montants: [150, 150, 146], rideau: [70, 80, 90], perso: [110, 104, 92]};
function rangsMur(a0, a1, z0, z1, h, L, dec){
  const H_ = [], V_ = [];
  const k0 = Math.floor(z0 / h), k1 = Math.ceil(z1 / h);
  for (let k = k0; k <= k1; k++){
    const z = k * h;
    if (z0 + 0.5 < z && z < z1 - 0.5) H_.push([a0, z, a1, z]);
    const za = Math.max(z0, z), zb = Math.min(z1, z + h);
    if (zb - za < 1) continue;
    const o = (((k % 2) + 2) % 2) ? dec : 0;
    const j0 = Math.floor((a0 - o) / L), j1 = Math.ceil((a1 - o) / L);
    for (let j = j0; j <= j1; j++){ const u = j * L + o; if (a0 + 0.5 < u && u < a1 - 0.5) V_.push([u, za, u, zb]); }
  }
  return [H_, V_];
}
/* BÉTON (Jean-Julien 2026-12-22) : copies de murs_types._hasard, _granulats_3d et _hors_trou de SMJ */
function hasardMur(i, j, k){
  let x = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
function granulatsMur(a0, a1, z0, z1, cel, tmin, tmax){
  const out = [];
  for (let i = Math.floor(a0 / cel); i <= Math.floor(a1 / cel); i++) for (let j = Math.floor(z0 / cel); j <= Math.floor(z1 / cel); j++) for (let k = 0; k < 3; k++){
    const u = (i + hasardMur(i, j, 5 * k)) * cel, z = (j + hasardMur(i, j, 5 * k + 1)) * cel;
    const r = k === 0 ? (tmin + (tmax - tmin) * hasardMur(i, j, 2)) / 2 : 5;
    if (u - r < a0 + 4 || u + r > a1 - 4 || z - r < z0 + 4 || z + r > z1 - 4) continue;
    if (k){ out.push([u - r, z, u + r, z]); continue; }
    const q = hasardMur(i, j, 3) * 2 * Math.PI, p = [0, 1, 2].map(t => [u + r * Math.cos(q + t * 2.0944), z + r * Math.sin(q + t * 2.0944)]);
    for (let t = 0; t < 3; t++) out.push([...p[t], ...p[(t + 1) % 3]]);
  }
  return out;
}
function horsTrou(s, t){
  const [u0, a, u1, b] = s;
  if (!t || Math.max(u0, u1) <= t[0] || Math.min(u0, u1) >= t[1] || Math.max(a, b) <= t[2] || Math.min(a, b) >= t[3]) return [s];
  const out = [];
  if (Math.abs(a - b) < 1e-6){
    if (Math.min(u0, u1) < t[0]) out.push([Math.min(u0, u1), a, t[0], a]);
    if (Math.max(u0, u1) > t[1]) out.push([t[1], a, Math.max(u0, u1), a]);
  } else if (Math.abs(u0 - u1) < 1e-6){
    if (Math.min(a, b) < t[2]) out.push([u0, Math.min(a, b), u0, t[2]]);
    if (Math.max(a, b) > t[3]) out.push([u0, t[3], u0, Math.max(a, b)]);
  }
  return out;
}
function motifMur(ty, box, face, trou){
  const [x0, x1, y0, y1, z0, z1] = box, hz = face === 0 || face === 1;
  const a0 = hz ? x0 : y0, a1 = hz ? x1 : y1, b0 = hz ? y0 : x0, b1 = hz ? y1 : x1;
  const fb = hz ? (face === 0 ? y0 : y1) : (face === 2 ? x0 : x1), sg = (face === 0 || face === 2) ? -1 : 1, LV = 0.6;
  const out = [], P = (u, w, z) => hz ? [u, w, z] : [w, u, z];
  const nz = [0, 0, 1], fo = b0 + b1 - fb;
  const faces = [[fb + sg * LV, hz ? [0, sg, 0] : [sg, 0, 0]], [fo - sg * LV, hz ? [0, -sg, 0] : [-sg, 0, 0]]];
  const fs = (u0, za, u1, zb) => { for (const [v0, ya, v1, yb] of horsTrou([u0, za, u1, zb], trou)) for (const [wf, nf] of faces) out.push([P(v0, wf, ya), P(v1, wf, yb), nf]); };
  const ts = (u0, w0, u1, w1) => out.push([P(u0, w0, z1 + LV), P(u1, w1, z1 + LV), nz]);
  if (ty === "beton"){                                          /* faces unies ; granulats sur la tranche du dessus */
    for (const s of granulatsMur(a0, a1, b0, b1, Math.max(75, (a1 - a0) / 160), 24, 46)) ts(...s);
  } else if (ty === "bloc" || ty === "bloc_plein" || ty === "brique"){
    const h = ty !== "brique" ? 203.2 : 67.7, L = ty !== "brique" ? 406.4 : 203.2;
    const [H_, V_] = rangsMur(a0, a1, z0, z1, h, L, L / 2);
    for (const s of H_.concat(V_)) fs(...s);
    const k = Math.floor((z1 - 1) / h), o = (((k % 2) + 2) % 2) ? L / 2 : 0;
    const j0 = Math.floor((a0 - o) / L), j1 = Math.ceil((a1 - o) / L), ep = b1 - b0;
    let rw, wp = 0;
    if (ty !== "brique") rw = [[b0, b1]];
    else {                                                     /* brique : le parement (1 rang), côté escalier */
      wp = fb - sg * Math.min(92, ep);
      rw = [[Math.min(fb, wp), Math.max(fb, wp)]];
      ts(a0, wp, a1, wp);
    }
    for (let j = j0; j <= j1; j++){
      const u = j * L + o;
      if (a0 + 0.5 < u && u < a1 - 0.5){ if (ty === "brique") ts(u, fb, u, wp); else ts(u, b0, u, b1); }
      if (ty === "brique") continue;
      for (const [wa, wb] of rw){
        const nc = ty !== "brique" ? 2 : 3, lc = ty !== "brique" ? 0.36 * L : 0.16 * L, ec = (wb - wa) * (ty !== "brique" ? 0.62 : 0.36), wm = (wa + wb) / 2;
        for (let i = 0; i < nc; i++){
          const um = u + (i + 0.5) * L / nc, ua = um - lc / 2, ub = um + lc / 2;
          if (ua < a0 + 1 || ub > a1 - 1) continue;
          ts(ua, wm - ec / 2, ub, wm - ec / 2); ts(ub, wm - ec / 2, ub, wm + ec / 2);
          ts(ub, wm + ec / 2, ua, wm + ec / 2); ts(ua, wm + ec / 2, ua, wm - ec / 2);
          if (ty === "bloc_plein") for (const f of [0.25, 0.5, 0.75]) ts(ua, wm - ec / 2 + f * ec, ub, wm - ec / 2 + f * ec);
        }
      }
    }
  } else if (ty === "bois"){
    for (let k = Math.floor(z0 / 152.4); k <= Math.ceil(z1 / 152.4); k++){ const z = k * 152.4; if (z0 + 0.5 < z && z < z1 - 0.5) fs(a0, z, a1, z); }
  } else if (ty === "montants"){
    if (b1 - b0 > 2 * 15.9 + 10){
      ts(a0, b0 + 15.9, a1, b0 + 15.9); ts(a0, b1 - 15.9, a1, b1 - 15.9);
      for (let j = Math.floor(a0 / 406.4); j <= Math.ceil(a1 / 406.4); j++){
        const u = j * 406.4, ua = u - 41 / 2, ub = u + 41 / 2;
        if (ua < a0 + 1 || ub > a1 - 1) continue;
        ts(ua, b0 + 15.9, ua, b1 - 15.9); ts(ub, b0 + 15.9, ub, b1 - 15.9);
      }
    }
  }
  return out.slice(0, 12000);
}
/* ANCRAGE À GOUJON (KB1 / KWIK BOLT, Jean-Julien 2026-12-22, photo) : copie de shade3d.formes_goujon de SMJ (UN SEUL
   DESSIN, contrôlé par verif_ancrages_murs) - rondelle, écrou hexagonal, tige filetée qui dépasse au-dessus de l'écrou */
function formesGoujon(c, ax, d, L, tp){
  const at = k => [c[0] + ax[0] * k, c[1] + ax[1] * k, c[2] + ax[2] * k];
  const tw = Math.max(3, 0.2 * d), hn = 0.875 * d, z0 = tp + tw + hn, pr = Math.max(6, 0.75 * d), pas = 0.154 * d;
  const bas = Math.max(d, L - z0 - pr);          // (L = longueur totale du goujon)
  const out = [[at(-(tp + tw)), at(-tp), 1.05 * d, 16, "rondelle"], [at(-z0), at(-(tp + tw)), 0.866 * d, 6, "acier"],
               [at(-z0), at(bas), 0.5 * d, 12, "acier"]];
  const n = Math.max(2, Math.floor(pr / (pas / 2)));
  for (let k = 0; k < n; k++){
    const a = z0 + pr * k / n, b = z0 + pr * (k + 1) / n;
    out.push([at(-a), at(-b), (k % 2 === 0 ? 0.5 : 0.42) * d, 12, "acier"]);
  }
  return out;
}
function quincaillerie(J, O, boite){
  const anc = {p: [], n: []}, bou = {p: [], n: []}, ron = {p: [], n: []}, tam = {p: [], n: []}, noi = {p: [], n: []}, chi = {p: [], n: []}, H = J.H || [];
  /* « SUR PLACE » : ON NE VOIT PAS CE QUI EST DANS LE PLANCHER (v1.0.75, Jean-Julien 2026-12-24, photo de son téléphone : « j'aimerais
     pas voir les ancrages quand ils sont dans le sol, pour faire encore plus réaliste »). Un ancrage qui DESCEND dans son support
     (il a un enfoncement dans le béton, le bloc ou le bois : J.HE) est préparé DEUX FOIS, dans des lots à part :
     - `entier` : tout l'ancrage, exactement comme avant - dessiné par la visionneuse normale seulement ;
     - `dessus` : seulement ce qui dépasse de la surface d'appui (tête, rondelle, écrou, tige dans la plaque), la tige coupée net
       à la surface (au point c, le long de l'axe) et refermée par son bout - dessiné par « Sur place » seulement (`dessinerModele`).
     Vu d'en dessous (une dalle d'étage), il reste le bout de la tige à ras de la plaque, dans son trou, et plus rien qui pend.
     À tous les niveaux, tous les types d'ancrages. Les ancrages dans les murs et au plafond, les vis et les boulons ne changent pas. */
  const ENT = new Map([anc, ron, tam, noi, chi].map(o => [o, {p: [], n: []}])), DES = new Map([anc, ron, tam, noi, chi].map(o => [o, {p: [], n: []}]));
  for (let i = 0, nq = 0; i + 9 < H.length; i += 10, nq++){
    const c = [H[i + 1] - O[0], H[i + 2] - O[1], H[i + 3] - O[2]], ax = [H[i + 4] / 1000, H[i + 5] / 1000, H[i + 6] / 1000];
    if (boite && !(c[0] > boite[0][0] - 80 && c[0] < boite[1][0] + 80 && c[1] > boite[0][1] - 80 && c[1] < boite[1][1] + 80 && c[2] > boite[0][2] - 80 && c[2] < boite[1][2] + 80)) continue;
    const d = H[i + 7], L = H[i + 8], tp = H[i + 9], at = k => [c[0] + ax[0] * k, c[1] + ax[1] * k, c[2] + ax[2] * k];
    const auSol = ax[2] < -0.7 && (J.HE ? J.HE[nq] > 0 : true);     // (vieux liens sans J.HE : tout ancrage qui descend)
    const kDe = p => (p[0] - c[0]) * ax[0] + (p[1] - c[1]) * ax[1] + (p[2] - c[2]) * ax[2];
    const tronc = (o, a, b, ra, rb, cotes, cn) => {       // un morceau de l'ancrage (cn : un cône)
      const pose = (oo, a_, b_, ra_, rb_) => cn ? cone(oo, a_, b_, ra_, rb_, cotes) : cylindre(oo, a_, b_, ra_, 0, cotes);
      if (!auSol) return pose(o, a, b, ra, rb);
      pose(ENT.get(o), a, b, ra, rb);                     // l'ancrage entier (la visionneuse normale)
      const ka = kDe(a), kb = kDe(b), od = DES.get(o);    // ce qui dépasse de la surface d'appui (« Sur place »)
      if (ka <= 1e-6 && kb <= 1e-6) return pose(od, a, b, ra, rb);
      if (ka >= -1e-6 && kb >= -1e-6) return;
      const u = ka / (ka - kb), m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], rm = ra + (rb - ra) * u;
      if (ka < 0) pose(od, a, m, ra, rm); else pose(od, m, b, rm, rb);
    };
    if (H[i] < 0){
      /* HY 270 + TIGE HAS-E + TAMIS HIT-SC DANS LE BLOC CREUX (Jean-Julien 2026-12-03, photo du site de Hilti) :
         mêmes formes que ancrages_murs.formes_chimique de SMJ */
      const din = Math.round(d / 25.4 * 16) / 16, ds = {0.25: 12, 0.3125: 16, 0.375: 16, 0.5: 18, 0.625: 22}[din] || 18;
      /* sorte négative = -(longueur des tamis x 10 + support) ; vieux liens : -50 (bloc) */
      const sn = -H[i], ls = sn < 400 ? sn : Math.floor(sn / 10), mode = sn < 400 ? 0 : sn % 10;
      const hef = mode === 2 ? 152.4 : ({85: 79.4, 135: 130, 170: 160}[ls] || ls);   // (50 + 85 = 130, 85 + 85 = 160 : Hilti)
      for (const f of formesChimique(c, ax, d, L, tp, ds, ls, hef, mode)){
        const o = {acier: anc, rondelle: ron, tamis: tam, noir: noi, chimique: chi}[f[6]];
        if (f[0] === "cyl") tronc(o, f[1], f[2], f[3], f[3], f[5]); else tronc(o, f[1], f[2], f[3], f[4], f[5], true);
      }
    } else if (H[i] === 4){
      /* TAPCON : TÊTE FRAISÉE (chanfreinée) à ras de la plaque, SANS RONDELLE (Jean-Julien 2026-12-01, photo) :
         tête Ø 2 x Ø, cône à 82° jusqu'à la tige */
      const hc = (d - d / 2) / Math.tan(41 * Math.PI / 180);
      tronc(anc, at(-tp), at(-tp + hc), d, d / 2, 12, true);
      tronc(anc, at(-tp + hc), at(L), d / 2, d / 2, 8);
    } else if (H[i] === 5){
      for (const f of formesGoujon(c, ax, d, L, tp)) tronc(f[4] === "rondelle" ? ron : anc, f[0], f[1], f[2], f[2], f[3]);
    } else if (H[i] === 0){
      /* RONDELLE PLATE sous la tête de l'ancrage (2026-11-30) : ø ext. 2.1 x ø, épaisseur 0.2 x ø (min 3) */
      const tw = Math.max(3, 0.2 * d);
      tronc(ron, at(-(tp + tw)), at(-tp), 1.05 * d, 1.05 * d, 16);
      tronc(anc, at(-(tp + tw + 0.45 * d)), at(-(tp + tw)), 0.85 * d, 0.85 * d, 6);
      tronc(anc, at(-tp), at(Math.max(d, L - tp)), d / 2, d / 2, 6);
    } else {
      /* sorte 2 / 3 : RONDELLE BISEAUTÉE (bevel washer) du côté de l'écrou / de la tête (aile en pente 1:6 d'un C),
         + 10 x (angle + 1) : sens vers l'âme du C ; la rondelle suit le C, côté épais vers le bout de l'aile */
      const so = H[i] % 10, ang = Math.floor(H[i] / 10) - 1;
      const hh = 0.65 * d, bv = (so === 2 || so === 3) ? 0.4 * d : 0, bt = so === 3 ? bv : 0;
      let bn = so === 2 ? bv : 0;
      cylindre(bou, at(-hh - bt), at(-bt), 0.85 * d, 0, 6);
      if (bv) biseau(ron, so === 2 ? at(tp) : at(0), ax, d, so === 2 ? 1 : -1, ang);
      cylindre(bou, at(-bt), at(tp + bn + 1.4 * d), d / 2, 0, 8);
      if (!bn){ bn = Math.max(3, 0.2 * d); cylindre(ron, at(tp), at(tp + bn), 1.05 * d, 0, 16); }   /* rondelle plate sous l'écrou */
      cylindre(bou, at(tp + bn), at(tp + bn + 0.9 * d), 0.85 * d, 0, 6);
    }
  }
  const L_ = [];
  if (anc.p.length) L_.push(lot(anc, [0.85, 0.2, 0.2], 1));
  if (bou.p.length) L_.push(lot(bou, [0.33, 0.35, 0.38], 1));
  if (ron.p.length) L_.push(lot(ron, [0.58, 0.61, 0.64], 1));
  if (tam.p.length) L_.push(lot(tam, [0.91, 0.91, 0.90], 1));       /* toile blanche du tamis HIT-SC */
  if (noi.p.length) L_.push(lot(noi, [0.15, 0.16, 0.17], 1));       /* cadre noir du tamis HIT-SC */
  if (chi.p.length) L_.push(lot(chi, [0.50, 0.53, 0.50], 1));       /* chimique HIT-HY 270 (gris) */
  for (const [o, col] of [[anc, [0.85, 0.2, 0.2]], [ron, [0.58, 0.61, 0.64]], [tam, [0.91, 0.91, 0.90]], [noi, [0.15, 0.16, 0.17]], [chi, [0.50, 0.53, 0.50]]]){
    if (ENT.get(o).p.length) L_.push(Object.assign(lot(ENT.get(o), col, 1), {entier: true}));   /* les ancrages au sol, entiers : la visionneuse normale seulement */
    if (DES.get(o).p.length) L_.push(Object.assign(lot(DES.get(o), col, 1), {dessus: true}));   /* … ce qui en dépasse : « Sur place » seulement */
  }
  return L_;
}

/* ================================================================ WebGL : un petit moteur 3D maison */
const cv = $("c");
const gl = cv.getContext("webgl", {antialias: true, alpha: false, preserveDrawingBuffer: false});
const RA = {ok: null, session: null};      // « Sur place » (réalité augmentée) : la séance en cours
function prog(vs, fs){
  const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  return p;
}
const PG = gl ? {
  face: prog(`attribute vec3 p;attribute vec3 n;uniform mat4 M;varying vec3 vn;void main(){vn=n;gl_Position=M*vec4(p,1.);}`,
             `precision mediump float;uniform vec3 col;uniform float a;uniform vec3 L;varying vec3 vn;
              void main(){vec3 n=normalize(vn);float d=abs(dot(n,L));float h=.5+.5*n.z;
              gl_FragColor=vec4(col*(.30+.55*d+.18*h),a);}`),
  ligne: prog(`attribute vec3 p;uniform mat4 M;void main(){gl_Position=M*vec4(p,1.);}`,
              `precision mediump float;uniform vec3 col;uniform float a;void main(){gl_FragColor=vec4(col,a);}`),
  choix: prog(`attribute vec3 p;attribute vec3 k;uniform mat4 M;varying vec3 vk;void main(){vk=k;gl_Position=M*vec4(p,1.);}`,
              `precision mediump float;varying vec3 vk;void main(){gl_FragColor=vec4(vk,1.);}`),
  // profondeur (distance à l'œil / loin) emballée sur 24 bits : pour savoir si un coin est caché (accrochage des mesures)
  prof: prog(`attribute vec3 p;uniform mat4 M;varying float w;void main(){gl_Position=M*vec4(p,1.);w=gl_Position.w;}`,
             `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float loin;varying float w;void main(){float v=clamp(w/loin,0.,.999999);vec3 e=fract(v*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);}`)
} : null;
function tampon(arr){ const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; }
let geoGardee = null;                                      // (« Sur place » sur un iPhone : la géométrie des boulons, gardée le temps de bâtir le modèle)
function lot(out, col, alpha){
  if (geoGardee) geoGardee.push(out);
  return {p: tampon(out.p), n: tampon(out.n), id: out.id ? tampon(out.id) : null, e: out.e && out.e.length ? tampon(out.e) : null,
          nv: out.p.length / 3, ne: out.e ? out.e.length / 3 : 0, col, a: alpha};
}
function libererLots(L){ for (const o of L) for (const k of ["p", "n", "id", "e"]) if (o[k]) gl.deleteBuffer(o[k]); }
const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const PAL = [0x4fb3ff, 0xf0a04b, 0x5fd08a, 0xe46f8f, 0xb49cff, 0x3fd1c9, 0xd9c45a, 0xff8a4c].map(hex);

/* matrices (colonnes) */
function persp(fy, as, n, f){ const q = 1 / Math.tan(fy / 2), r = 1 / (n - f); return [q / as, 0, 0, 0, 0, q, 0, 0, 0, 0, (n + f) * r, -1, 0, 0, 2 * n * f * r, 0]; }
function regard(e, c, u){
  let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let l = Math.hypot(...z); z = z.map(v => v / l);
  let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; l = Math.hypot(...x) || 1; x = x.map(v => v / l);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
          -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1];
}
function mul(a, b){ const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; }

/* caméra : orbite autour de la cible, Z en haut */
const CAM = {T: [0, 0, 0], D: 5000, yaw: Math.atan2(-1.25, 1), pitch: 0.47, fov: 35 * Math.PI / 180};
function oeil(c){ const cp = Math.cos(c.pitch); return [c.T[0] + c.D * cp * Math.cos(c.yaw), c.T[1] + c.D * cp * Math.sin(c.yaw), c.T[2] + c.D * Math.sin(c.pitch)]; }
/* ZOOM DU CRAYON (Jean-Julien 2026-12-01 : « je ne peux pas zoomer proche ») : la 3D est RE-DESSINÉE agrandie (zoom 2D
   exact de la vue figée : s, et décalage en coordonnées de l'écran -1..1) - nette à tous les zooms */
let ZOOM2D = null;
function matrice(c, as){
  const M = mul(persp(c.fov, as, c.D / 300, c.D * 40), regard(oeil(c), c.T, [0, 0, 1]));
  if (c === CAM && ZOOM2D){
    const {s, tx, ty} = ZOOM2D;
    for (let j = 0; j < 4; j++){ const w = M[4 * j + 3]; M[4 * j] = s * M[4 * j] + tx * w; M[4 * j + 1] = s * M[4 * j + 1] + ty * w; }
  }
  return M;
}
function projeter(M, p, W, H){
  const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13];
  const w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15];
  if (w <= 1e-6) return null;
  return [(x / w * .5 + .5) * W, (1 - (y / w * .5 + .5)) * H];
}

/* ================================================================ ce qu'on regarde */
let VUE = null, JOB = null, O = [0, 0, 0], betonsL = [];
let extras = [], lots = [], fantomes = [], lotsMini = [], piecesL = [], etiqs = [], lotSel = null, betons = [];
const etat = {asm: "", ctx: true, num: +reglage("num", "2"), murs: reglage("murs", "0") === "1", mes: false, pts: [], sel: null, iso: null, masq: null, cible: "p"};
let miniOn = false, miniC = [0, 0, 0], miniR = 1000, miniZ = 1, miniRouge = [0, 0, 0], sphere = {c: [0, 0, 0], r: 1000};

async function afficher(J, jobOuvert, asmDansJob){
  VUE = J; JOB = jobOuvert && jobOuvert.t === J.t ? jobOuvert : (J.a ? null : J);
  etat.asm = asmDansJob || ""; etat.pts = []; etat.mes = false; etat.sel = null; etat.iso = null; etat.masq = null; etat.bMasq = null;
  O = J.I.length ? [J.I[0][2], J.I[0][3], J.I[0][4]] : [0, 0, 0];
  const tv = $("titreVue"); tv.textContent = "";
  const s = document.createElement("strong");
  const nc = (J.a && J.R && J.R.length) ? J.R.length + 1 : 1;
  s.textContent = J.a ? t("assemblage") + " " + J.a + (nc > 1 ? " (×" + nc + ")" : "") : t("jobComplete");
  tv.append(s, document.createTextNode(" · " + (J.t || t("sansTitre"))));
  remplirListe();
  montrer("ecranVue", !history.state || history.state.e !== "ecranVue");
  construire(); construireMini(); cadrer(); carte(null);
  $("bCtx").hidden = !(J.a && JOB);
  majBoutons();
  if (J.a && !JOB && (J.C || []).length) carteTexte(t("sansJob"));
  if (nc > 1) carteTexte(t("copies")(nc), true);
}
function remplirListe(){
  const sel = $("sel"); sel.textContent = "";
  if (!VUE.a){ const o = document.createElement("option"); o.value = ""; o.textContent = t("toute") + " (" + VUE.I.length + " " + t("pieces") + ")"; sel.append(o); }
  const noms = VUE.a ? [VUE.a] : [...new Set(VUE.A)].sort(triNat);
  for (const n of noms){ const o = document.createElement("option"); o.value = VUE.a ? "" : n; o.textContent = t("assemblage") + " " + n; sel.append(o); }
  sel.value = etat.asm; $("lSel").hidden = !!VUE.a; majSelNom();
}
function majSelNom(){ $("selNom").textContent = etat.asm || t("jobC"); }       // (outil « vue » : ce qu'on regarde)
function construire(){
  libererLots(lots); libererLots(fantomes); libererLots(extras); libererLots(betons); lots = []; fantomes = []; extras = []; betons = []; piecesL = []; betonsL = [];
  const J = VUE, cible = J.a || etat.asm;
  const avecJob = !!(J.a && etat.ctx && JOB && JOB.A.includes(J.a));
  const base = avecJob ? JOB : J;
  const parNom = {};
  base.I.forEach(it => { const nom = base.A[it[1]]; (parNom[nom] = parNom[nom] || []).push(it); });
  const gros = base.I.length > 600;
  let mn = [1e18, 1e18, 1e18], mx = [-1e18, -1e18, -1e18];
  for (const nom in parNom){
    const actifNom = !cible || nom === cible;
    const out = {p: [], n: [], id: [], e: [], sa: gros && !cible && !etat.iso, k: [0, 0, 0], tr: {p: [], n: []}}, gh = {p: [], n: []};
    const cvo = {p: [], n: [], e: [], tr: {p: [], n: []}};   // plaques de recouvrement (posées au chantier) : transparentes
    const parPiece = {};                          // UNE pièce en plusieurs solides (poutre encochée, tige pliée) = UNE pièce
    for (const it of parNom[nom]){
      if (etat.masq && etat.masq.has(it)) continue;   // MASQUÉ (Jean-Julien 2026-11-28) : pas dessiné du tout
      // ISOLER (Jean-Julien 2026-11-26) : seulement la pièce ou l'assemblage choisi ; le reste en fantôme pâle
      const actif = etat.iso ? etat.iso.has(it) : actifNom;
      const pid = it.length > 11 ? it[11] : null, deja = actif && pid !== null ? parPiece[pid] : null;
      if (actif){ const q = deja ? deja.q : piecesL.length + 1; out.k = [(q & 255) / 255, (q >> 8 & 255) / 255, (q >> 16 & 255) / 255]; }
      const couv = actif && base.F[it[0]][6] === "Cover plate";
      const coins = solide(base, it, null, O, actif ? (couv ? cvo : out) : gh);
      if (actif){
        // arêtes de la pièce (accrochage des mesures : milieux et points sur les arêtes) : le long de la pièce et
        // le contour des 2 bouts
        const nh_ = coins.length / 2, ar_ = [];
        for (let i = 0; i < nh_; i++){ ar_.push([coins[i], coins[i + nh_]], [coins[i], coins[(i + 1) % nh_]], [coins[i + nh_], coins[(i + 1) % nh_ + nh_]]); }
        if (deja){ deja.p.coins = deja.p.coins.concat(coins); deja.p.its.push(it); deja.p.ar = deja.p.ar.concat(ar_); }
        else {
          const p = {J: base, it, its: [it], coins, nom, ar: ar_}; piecesL.push(p);
          if (pid !== null) parPiece[pid] = {q: piecesL.length, p};
        }
        for (const c of coins) for (let i = 0; i < 3; i++){ mn[i] = Math.min(mn[i], c[i]); mx[i] = Math.max(mx[i], c[i]); }
      }
    }
    const col = PAL[base.A.indexOf(nom) % PAL.length];
    if (out.p.length) lots.push(lot(out, col, 1));
    if (out.tr.p.length) extras.push(lot(out.tr, [0.07, 0.08, 0.10], 1));
    if (gh.p.length) fantomes.push(lot(gh, [0.56, 0.63, 0.71], etat.iso ? 0.07 : 0.10));
    if (cvo.p.length) fantomes.push(lot(cvo, col, 0.35));
    if (cvo.tr.p.length) extras.push(lot(cvo.tr, [0.07, 0.08, 0.10], 1));
  }
  sphere = {c: mn.map((v, i) => (v + mx[i]) / 2), r: Math.max(200, Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2)};
  if (base.H && !etat.iso) extras.push(...quincaillerie(base, O, cible ? [mn, mx] : null));
  /* DALLES DE BÉTON, MURS ET EXISTANT (Jean-Julien 2026-11-30 : « montre les dalles de béton et murs sur le 3D de
     l'application ») : en gris, pas choisissables ; cachés quand on isole une pièce */
  /* bouton « Murs » (Jean-Julien 2026-11-30 : « je veux pouvoir cacher les murs facilement ») : seulement s'il y a des murs ;
     le choix est gardé sur l'appareil */
  { const bm_ = document.getElementById("bMurs"); if (bm_) bm_.hidden = !(base.B && base.B.some(b => b[11] === 1)); }
  if (base.B && base.B.length && !etat.iso && etat.beton !== false){
    const gb = {p: [], n: []}, gm = {p: [], n: []}, ge = {p: [], n: [], e: []}, gc = {p: [], n: []}, gf = {p: [], n: []}, gmt = {};
    for (const [ib_, b] of base.B.entries()){
      if (etat.bMasq && etat.bMasq.has(ib_)) continue;          // dalle / mur masqué (touché puis « Masquer »)
      let cible_ = [gb, gm, ge, gc, gf][b[11]] || gb;
      if (b[11] === 1 && b.length >= 20){                       // mur typé : son lot + son motif
        const k = TYPES_MUR[b[12]] || "beton";
        cible_ = gmt[k] = gmt[k] || {p: [], n: [], m: []};
        if (k !== "meneau" && k !== "rideau") for (const [a_, b_] of motifMur(k, b.slice(14, 20), b[13], b.length >= 24 ? b.slice(20, 24) : null))
          cible_.m.push(a_[0] - O[0], a_[1] - O[1], a_[2] - O[2], b_[0] - O[0], b_[1] - O[1], b_[2] - O[2]);
      }
      const Jb = {F: [[b[0], b[1], 0, 0]], S: base.S};
      const cb_ = solide(Jb, [0, 0, b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10]], null, O, cible_);
      // MESURER SUR LES DALLES ET LES MURS (Jean-Julien 2026-12-01) : leurs coins et arêtes servent à l'accrochage
      // (les murs seulement quand ils sont affichés)
      if (cb_ && cb_.length && (b[11] !== 1 || etat.murs)){
        const nh_ = cb_.length / 2, ar_ = [];
        for (let i = 0; i < nh_; i++) ar_.push([cb_[i], cb_[i + nh_]], [cb_[i], cb_[(i + 1) % nh_]], [cb_[i + nh_], cb_[(i + 1) % nh_ + nh_]]);
        betonsL.push({coins: cb_, ar: ar_, mur: b[11] === 1, ib: ib_, sorte: b[11]});
      }
    }
    if (gb.p.length) betons.push(lot(gb, [0.60, 0.61, 0.62], cible ? 0.30 : 1));
    if (gm.p.length && etat.murs) betons.push(lot(gm, [0.70, 0.67, 0.62], cible ? 0.08 : 0.16));
    // TYPE DU MUR (2026-12-03) : chaque type a sa couleur, et son motif (joints, alvéoles, gypse...) en traits
    if (etat.murs) for (const k of Object.keys(gmt)){
      const c_ = COUL_MUR[k].map(v => v / 255), g_ = gmt[k];
      if (g_.p.length) betons.push(lot(g_, c_, cible ? 0.10 : (k === "rideau" ? 0.22 : (k === "meneau" ? 0.85 : 0.30))));
      if (g_.m.length) betons.push(Object.assign(lot({p: [], n: [], e: g_.m}, COUL_MOTIF[k].map(v => v / 255), 1), {lignes: true, al: cible ? 0.15 : 0.45}));
    }
    if (gf.p.length) betons.push(lot(gf, [0.84, 0.77, 0.63], cible ? 0.30 : 1));      // FINI DE PLANCHER (par autre) : beige, comme SMJ
    if (gc.p.length) betons.push(lot(gc, [0.44, 0.46, 0.48], cible ? 0.30 : 1));      // COULIS SANS RETRAIT (par autre)
    if (ge.p.length) betons.push(lot(ge, [0.55, 0.58, 0.62], cible ? 0.30 : 0.75));
  }
  grouper();
  construireSel();
  // étiquettes : numéros des pièces, ou noms d'assemblages pour une grosse job entière
  const box = $("etiquettes"); box.textContent = ""; etiqs = [];
  const ajout = (txt, c, cls) => { const e = document.createElement("div"); e.className = "etq" + (cls ? " " + cls : ""); e.textContent = txt; box.append(e); etiqs.push({e, c}); };
  // NUMÉROS : 3 CHOIX (Jean-Julien 2026-12-11) - 0 : aucun ; 1 : numéros d'assemblage ; 2 : assemblages + pièces
  // un seul assemblage isolé : seulement les numéros de ses pièces (son nom au milieu en cacherait)
  const seul = etat.iso && new Set(piecesL.map(p => p.nom + "\u0000" + p.grp)).size === 1;
  const nAsm = numVu() >= 1 && !(seul && numVu() === 2), nPce = numVu() >= 2;
  if (nAsm){
    // une étiquette par COPIE d'assemblage (P1 à chaque étage), pas une seule au milieu de toutes les copies
    const parA = {};
    for (const p of piecesL){ const k = p.nom + "\u0000" + p.grp, a = parA[k] = parA[k] || [0, 0, 0, 0, p.nom]; const c = centre(p.coins); a[0] += c[0]; a[1] += c[1]; a[2] += c[2]; a[3]++; }
    for (const k in parA){ const a = parA[k]; ajout(a[4], [a[0] / a[3], a[1] / a[3], a[2] / a[3]], "asm"); }
    // chaque NOM d'abord une fois (tous les assemblages ont leur numéro), puis les autres copies s'il reste de la place
    const vu = {}; etiqs.forEach(q => { const n = q.e.textContent; q.rang = vu[n] = (vu[n] || 0) + 1; });
    etiqs.sort((x, y) => x.rang - y.rang);
  }
  if (nPce){
    const vus = [];
    for (const p of piecesL){
      const mk = p.J.F[p.it[0]][4]; if (!mk) continue;
      const c = centre(p.coins);
      if (vus.some(v => v.mk === mk && Math.hypot(v.c[0] - c[0], v.c[1] - c[1], v.c[2] - c[2]) < 120)) continue;
      vus.push({mk, c}); ajout(mk, c);
    }
  }
  etiqs.forEach(q => { q.e.hidden = !numVu(); });
  dessiner();
}
/* COPIES d'un même assemblage (même nom à chaque étage) : groupes de pièces qui se touchent */
function grouper(){
  const parNom = {};
  piecesL.forEach((p, i) => {
    let a = [1e18, 1e18, 1e18], b = [-1e18, -1e18, -1e18];
    for (const c of p.coins) for (let k = 0; k < 3; k++){ a[k] = Math.min(a[k], c[k]); b[k] = Math.max(b[k], c[k]); }
    p.bb = [a, b]; (parNom[p.nom] = parNom[p.nom] || []).push(i);
  });
  for (const nom in parNom){
    const L = parNom[nom], par = L.map((_, i) => i);
    const rac = i => { while (par[i] !== i){ par[i] = par[par[i]]; i = par[i]; } return i; };
    for (let i = 0; i < L.length; i++){
      const A = piecesL[L[i]].bb;
      for (let j = i + 1; j < L.length; j++){
        const B = piecesL[L[j]].bb;
        if (A[0][0] - 25 <= B[1][0] && B[0][0] - 25 <= A[1][0] && A[0][1] - 25 <= B[1][1] && B[0][1] - 25 <= A[1][1] && A[0][2] - 25 <= B[1][2] && B[0][2] - 25 <= A[1][2]){
          const ri = rac(i), rj = rac(j); if (ri !== rj) par[ri] = rj;
        }
      }
    }
    L.forEach((ip, i) => { piecesL[ip].grp = rac(i); });
  }
}
/* PIÈCE CHOISIE (Jean-Julien 2026-11-26) : en jaune, et visible à travers les autres pièces */
function construireSel(){
  if (lotSel){ libererLots([lotSel]); lotSel = null; }
  const p = etat.sel && piecesL.find(q => q.it === etat.sel);
  if (!p){ etat.sel = null; return; }
  const out = {p: [], n: [], e: []};
  // pastille « Assemblage » de la fiche : tout l'assemblage en jaune (on voit ce que les boutons vont isoler / masquer)
  const Ls = etat.cible === "a" ? piecesL.filter(q => q.nom === p.nom && q.grp === p.grp) : [p];
  for (const q of Ls) for (const it of q.its || [q.it]) solide(q.J, it, null, O, out);
  lotSel = lot(out, [1, 0.84, 0.15], 1);
}
function centre(L){ const c = [0, 0, 0]; L.forEach(p => { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }); return c.map(v => v / (L.length || 1)); }

/* PETITE FENÊTRE : toute la job en gris, l'assemblage (et ses copies) en rouge */
function construireMini(){
  libererLots(lotsMini); lotsMini = []; miniOn = false;
  const J = VUE; if (!J.a) { $("mini").hidden = true; return; }
  const rouge = {p: [], n: []}, gris = {p: [], n: []};
  let mn = [1e18, 1e18, 1e18], mx = [-1e18, -1e18, -1e18];
  const ag = cs => cs.forEach(c => { for (let i = 0; i < 3; i++){ mn[i] = Math.min(mn[i], c[i]); mx[i] = Math.max(mx[i], c[i]); } });
  if (JOB && JOB.A.includes(J.a)){
    JOB.I.forEach(it => ag(solide(JOB, it, null, O, JOB.A[it[1]] === J.a ? rouge : gris)));
  } else {
    const C = J.C || [], ln = {p: [], n: [], e: []};
    for (let i = 0; i + 5 < C.length; i += 6){
      const a = [C[i] * 10 - O[0], C[i + 1] * 10 - O[1], C[i + 2] * 10 - O[2]], b = [C[i + 3] * 10 - O[0], C[i + 4] * 10 - O[1], C[i + 5] * 10 - O[2]];
      ln.e.push(...a, ...b); ag([a, b]);
    }
    if (ln.e.length) lotsMini.push(Object.assign(lot(ln, [0.54, 0.58, 0.64], 1), {lignes: true}));
    for (const dx of [null].concat(J.R || [])) J.I.forEach(it => ag(solide(J, it, dx, O, rouge)));
  }
  if (rouge.p.length){ const R = rouge.p, c = [0, 0, 0]; for (let i = 0; i < R.length; i += 3){ c[0] += R[i]; c[1] += R[i + 1]; c[2] += R[i + 2]; } miniRouge = c.map(v => v / (R.length / 3)); }
  if (gris.p.length) lotsMini.push(lot(gris, [0.42, 0.46, 0.52], 1));
  if (rouge.p.length) lotsMini.push(Object.assign(lot(rouge, [1, 0.23, 0.23], 1), {plat: true}));
  miniC = mn.map((v, i) => (v + mx[i]) / 2); miniR = Math.max(300, Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2);
  miniOn = lotsMini.length > 0; miniZ = 1; $("mini").classList.remove("grand");
  $("mini").hidden = !miniOn; $("miniNom").textContent = J.a;
}
function cadrer(){
  CAM.T = sphere.c.slice();
  const as = (cv.clientWidth || 1) / (cv.clientHeight || 1);
  const f = Math.min(CAM.fov, 2 * Math.atan(Math.tan(CAM.fov / 2) * as));
  CAM.D = sphere.r / Math.sin(f / 2) * 1.05;
  dessiner();
}

/* PETITE FENÊTRE AGRANDIE (Jean-Julien 2026-11-25) : toucher la petite fenêtre l'agrandit sur toute la vue ;
   1 doigt la tourne, 2 doigts zooment, toucher sans bouger (ou ×) la remet petite. */
(() => {
  const el = $("mini"), pts = new Map();
  let tap = null;
  const grand = on => { el.classList.toggle("grand", on); miniZ = 1; taille(); dessiner(); };
  $("miniFermer").addEventListener("click", e => { e.stopPropagation(); grand(false); });
  el.addEventListener("pointerdown", e => {
    if (e.target.id === "miniFermer") return;
    el.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
    tap = pts.size === 1 ? {x: e.clientX, y: e.clientY, t: Date.now(), bouge: false} : null;
  });
  el.addEventListener("pointermove", e => {
    const d = pts.get(e.pointerId); if (!d || !el.classList.contains("grand")) return;
    const av = [...pts.values()].map(p => ({x: p.x, y: p.y}));
    d.x = e.clientX; d.y = e.clientY;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7) tap.bouge = true;
    const P = [...pts.values()];
    if (P.length === 1){ CAM.yaw -= (P[0].x - av[0].x) * 0.008; CAM.pitch = Math.max(-1.52, Math.min(1.52, CAM.pitch + (P[0].y - av[0].y) * 0.008)); }
    else if (P.length >= 2){
      const d0 = Math.hypot(av[0].x - av[1].x, av[0].y - av[1].y), d1 = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y);
      if (d0 > 0 && d1 > 0) miniZ = Math.max(0.5, Math.min(30, miniZ * d1 / d0));
    }
    dessiner();
  });
  const fin = e => {
    const seul = pts.size === 1; pts.delete(e.pointerId);
    if (seul && tap && !tap.bouge && Date.now() - tap.t < 600) grand(!el.classList.contains("grand"));
    tap = null;
  };
  el.addEventListener("pointerup", fin);
  el.addEventListener("pointercancel", e => { pts.delete(e.pointerId); tap = null; });
  el.addEventListener("wheel", e => { if (!el.classList.contains("grand")) return; e.preventDefault(); miniZ = Math.max(0.5, Math.min(30, miniZ * Math.exp(-e.deltaY * 0.0012))); dessiner(); }, {passive: false});
})();

/* ================================================================ dessin */
let aDessiner = false;
function dessiner(){ if (!aDessiner){ aDessiner = true; requestAnimationFrame(rendu); } }
function taille(){
  const r = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (w && h && (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r))){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  dessiner();
}
window.addEventListener("resize", taille);
function attrib(pg, nom, b){ const l = gl.getAttribLocation(pg, nom); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); }
function sansAttrib(pg, nom){ const l = gl.getAttribLocation(pg, nom); if (l >= 0) gl.disableVertexAttribArray(l); }
function passe(M, L, lumiere, avecAretes, ghost){
  gl.useProgram(PG.face);
  gl.uniformMatrix4fv(gl.getUniformLocation(PG.face, "M"), false, M);
  gl.uniform3fv(gl.getUniformLocation(PG.face, "L"), lumiere);
  for (const o of L){
    if (o.lignes) continue;
    attrib(PG.face, "p", o.p); attrib(PG.face, "n", o.n);
    gl.uniform3fv(gl.getUniformLocation(PG.face, "col"), o.col);
    gl.uniform1f(gl.getUniformLocation(PG.face, "a"), o.a);
    gl.drawArrays(gl.TRIANGLES, 0, o.nv);
  }
  sansAttrib(PG.face, "n");
  if (!avecAretes) return;
  gl.useProgram(PG.ligne);
  gl.uniformMatrix4fv(gl.getUniformLocation(PG.ligne, "M"), false, M);
  for (const o of L){
    if (!o.e) continue;
    attrib(PG.ligne, "p", o.e);
    gl.uniform3fv(gl.getUniformLocation(PG.ligne, "col"), o.lignes ? o.col : [0.04, 0.05, 0.06]);
    gl.uniform1f(gl.getUniformLocation(PG.ligne, "a"), o.lignes && o.al ? o.al : 1);
    gl.drawArrays(gl.LINES, 0, o.ne);
  }
}
function lumiereDe(c){ const e = oeil(c), d = [e[0] - c.T[0], e[1] - c.T[1], e[2] - c.T[2] + c.D * 0.6], l = Math.hypot(...d) || 1; return d.map(v => v / l); }
/* repère XYZ dans le coin (Jean-Julien 2026-11-29 : « rajoute un XYZ dans un coin, comme le logiciel ») */
function majTriade(){
  const sv = $("triade"); if (!sv) return;
  const e = oeil(CAM), f = norm3([CAM.T[0] - e[0], CAM.T[1] - e[1], CAM.T[2] - e[2]]);
  let r = norm3([f[1], -f[0], 0]); if (!isFinite(r[0])) r = [1, 0, 0];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  // X+ / X- etc. (Jean-Julien 2026-11-29 : « rajoute un + et - au XYZ » - ex. « déplace M15 en X+34mm ») :
  // le côté + en trait plein, le côté - en pointillé
  const ax = [];
  for (const [n, a, c] of [["X", [1, 0, 0], "#ff5a5a"], ["Y", [0, 1, 0], "#5ad25a"], ["Z", [0, 0, 1], "#5aa0ff"]])
    for (const s of [1, -1])
      ax.push({n: n + (s > 0 ? "+" : "−"), c, s, x: s * (a[0] * r[0] + a[1] * r[1] + a[2] * r[2]),
               y: -s * (a[0] * u[0] + a[1] * u[1] + a[2] * u[2]), d: s * (a[0] * f[0] + a[1] * f[1] + a[2] * f[2])});
  ax.sort((p, q) => q.d - p.d);                       // les axes qui s'éloignent d'abord (derrière)
  let h = '<circle r="3" fill="#c8ccd2"/>';
  for (const a of ax){
    const L = 24, X = a.x * L, Y = a.y * L, op = a.d > 0.2 ? 0.5 : 1;
    if (Math.hypot(a.x, a.y) < 0.12 && a.s < 0) continue;    // (le - pile derrière le + : on ne le montre pas)
    h += `<line x1="0" y1="0" x2="${X.toFixed(1)}" y2="${Y.toFixed(1)}" stroke="${a.c}" stroke-width="${a.s > 0 ? 3 : 2}" stroke-linecap="round"${a.s > 0 ? "" : ' stroke-dasharray="3 3"'} opacity="${op}"/>`
       + `<text x="${(a.x * (L + 11)).toFixed(1)}" y="${(a.y * (L + 11) + 4).toFixed(1)}" fill="${a.c}" opacity="${op}" font-size="${a.s > 0 ? 12 : 11}" font-weight="700" text-anchor="middle">${a.n}</text>`;
  }
  sv.innerHTML = h;
}
function norm3(v){ const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
function rendu(){
  aDessiner = false;
  if (!gl || RA.session || $("ecranVue").hidden) return;       // (sur place : c'est la séance qui dessine)
  const W = cv.width, H = cv.height;
  gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST);
  gl.clearColor(0.078, 0.09, 0.11, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const M = matrice(CAM, W / H);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
  passe(M, lots, lumiereDe(CAM), true);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  if (extras.length) passe(M, extras.filter(o => !o.dessus), lumiereDe(CAM), false);     // trous, ancrages, boulons (les ancrages au sol : entiers)
  if (betons.length){                                              // dalles opaques, puis murs / existant transparents
    passe(M, betons.filter(o => o.a >= 1 && !o.lignes), lumiereDe(CAM), false);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    passe(M, betons.filter(o => o.lignes), lumiereDe(CAM), true);   // motifs des murs (joints, alvéoles, gypse) : légers
    gl.disable(gl.BLEND);
    const tr_ = betons.filter(o => o.a < 1);
    if (tr_.length){ gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      passe(M, tr_, lumiereDe(CAM), false); gl.depthMask(true); gl.disable(gl.BLEND); }
  }
  if (fantomes.length){
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    passe(M, fantomes, lumiereDe(CAM), false);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  if (lotSel){
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2); gl.depthFunc(gl.LEQUAL);
    passe(M, [lotSel], lumiereDe(CAM), true);
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthFunc(gl.LESS);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    passe(M, [Object.assign({}, lotSel, {a: 0.30})], lumiereDe(CAM), false);       // à travers ce qui la cache
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  }
  majTriade();
  // petite fenêtre
  const el = $("mini");
  if (miniOn && !el.hidden){
    const r = el.getBoundingClientRect(), rc = cv.getBoundingClientRect(), k = W / rc.width;
    const x = Math.round((r.left - rc.left) * k), y = Math.round((rc.bottom - r.bottom) * k), w = Math.round(r.width * k), h = Math.round(r.height * k);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, w, h); gl.viewport(x, y, w, h);
    gl.clearColor(0.05, 0.06, 0.075, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const kz = 1 - 1 / miniZ;                     // en zoomant, on se rapproche de l'assemblage (rouge)
    const cm = {T: miniC.map((v, i) => v + (miniRouge[i] - v) * kz), yaw: CAM.yaw, pitch: CAM.pitch, fov: CAM.fov, D: 0};
    cm.D = miniR / Math.sin(Math.min(cm.fov, 2 * Math.atan(Math.tan(cm.fov / 2) * w / h)) / 2) * 1.02 / miniZ;
    const Mm = matrice(cm, w / h);
    passe(Mm, lotsMini.filter(o => !o.lignes), lumiereDe(cm), false);
    gl.useProgram(PG.ligne); gl.uniformMatrix4fv(gl.getUniformLocation(PG.ligne, "M"), false, Mm);
    for (const o of lotsMini) if (o.lignes){ attrib(PG.ligne, "p", o.e); gl.uniform3fv(gl.getUniformLocation(PG.ligne, "col"), o.col); gl.uniform1f(gl.getUniformLocation(PG.ligne, "a"), 1); gl.drawArrays(gl.LINES, 0, o.ne); }
    gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H);
  }
  // étiquettes et mesures (calques HTML / SVG au-dessus)
  const cw = cv.clientWidth, ch = cv.clientHeight;
  const pris = [];                                // une étiquette ne cache jamais une autre : celles de trop attendent le zoom
  for (const id of ["mini", "info", "fiche"]){             // ni la petite fenêtre, ni les cartes d'info
    const el = $(id); if (el.hidden || !el.childElementCount && id === "info") continue;
    const r = el.getBoundingClientRect(), rc = cv.getBoundingClientRect();
    pris.push([r.left - rc.left, r.top - rc.top, r.right - rc.left, r.bottom - rc.top]);
  }
  for (const q of etiqs){
    if (q.e.hidden) continue;
    const s = projeter(M, q.c, cw, ch);
    if (q.w === undefined){ q.w = q.e.offsetWidth || 30; q.h = q.e.offsetHeight || 18; }
    const R = s && [s[0] - q.w / 2 - 2, s[1] - q.h / 2 - 2, s[0] + q.w / 2 + 2, s[1] + q.h / 2 + 2];
    if (!s || R[2] < 0 || R[0] > cw || R[3] < 0 || R[1] > ch || pris.some(p => R[0] < p[2] && R[2] > p[0] && R[1] < p[3] && R[3] > p[1])){
      q.e.style.visibility = "hidden"; continue;
    }
    pris.push(R);
    q.e.style.visibility = ""; q.e.style.transform = `translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-50%)`;
  }
  dessinerMesure(M, cw, ch);
}

/* ================================================================ toucher : tourner, zoomer, déplacer ; toucher une pièce */
const doigts = new Map();
let geste = null, tap = null;
cv.addEventListener("pointerdown", e => {
  try { cv.setPointerCapture(e.pointerId); } catch (_){}
  doigts.set(e.pointerId, {x: e.clientX, y: e.clientY});
  tap = doigts.size === 1 ? {x: e.clientX, y: e.clientY, t: Date.now(), bouge: false} : null;
  if (doigts.size === 2){ const [a, b] = [...doigts.values()]; pivotSous((a.x + b.x) / 2, (a.y + b.y) / 2); }
  geste = null;
});
cv.addEventListener("pointermove", e => {
  const d = doigts.get(e.pointerId); if (!d) return;
  const avant = [...doigts.values()].map(p => ({x: p.x, y: p.y}));
  d.x = e.clientX; d.y = e.clientY;
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7) tap.bouge = true;
  const P = [...doigts.values()];
  if (P.length === 1){
    const dx = P[0].x - avant[0].x, dy = P[0].y - avant[0].y;
    if (e.pointerType === "mouse" && (e.buttons & 2 || e.shiftKey)) pan(dx, dy);
    else { CAM.yaw -= dx * 0.008; CAM.pitch = Math.max(-1.52, Math.min(1.52, CAM.pitch + dy * 0.008)); }
  } else if (P.length >= 2){
    const m0 = [(avant[0].x + avant[1].x) / 2, (avant[0].y + avant[1].y) / 2], m1 = [(P[0].x + P[1].x) / 2, (P[0].y + P[1].y) / 2];
    const d0 = Math.hypot(avant[0].x - avant[1].x, avant[0].y - avant[1].y), d1 = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y);
    if (d0 > 0 && d1 > 0) zoomVers(d0 / d1, m1[0], m1[1]);
    pan(m1[0] - m0[0], m1[1] - m0[1]);
  }
  dessiner();
});
function finDoigt(e){
  const seul = doigts.size === 1;
  doigts.delete(e.pointerId);
  if (seul && tap && !tap.bouge && Date.now() - tap.t < 600) toucher(e.clientX, e.clientY);
  tap = null;
}
cv.addEventListener("pointerup", finDoigt);
cv.addEventListener("pointercancel", e => { doigts.delete(e.pointerId); tap = null; });
cv.addEventListener("contextmenu", e => e.preventDefault());
cv.addEventListener("wheel", e => { e.preventDefault(); if (performance.now() - tRoue > 400) pivotSous(e.clientX, e.clientY); tRoue = performance.now(); zoomVers(Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY); dessiner(); }, {passive: false});
/* ZOOM VERS LES DOIGTS (Jean-Julien 2026-12-01 : « je ne peux pas zoomer proche ») : on zoome vers le point sous les
   doigts (avant : vers le centre de rotation - on n'arrivait jamais près de ce qu'on regardait) ; arrivé tout près
   (80 mm), on AVANCE dans la direction du regard au lieu de s'arrêter. f < 1 : plus près. */
/* ZOOM SUR CE QU'IL Y A SOUS LES DOIGTS (Jean-Julien 2026-12-01 : « le zoom est vraiment lent avec l'outil
   mesurer ») : au début d'un pincement, le centre de rotation passe sur la pièce / la dalle VUE sous les doigts
   (profondeur lue à ce pixel), sans bouger la vue - le zoom s'en approche à la bonne vitesse. Avant, en mesurant (pas
   de pièce choisie), le centre restait loin devant ou derrière et le zoom avançait à petits pas. */
function pivotSous(cx, cy){
  if (!gl) return;
  try {
    const W = cv.width, H = cv.height, r = cv.getBoundingClientRect(), k = W / r.width;
    const M = matrice(CAM, W / H), loin = CAM.D * 40;
    const px = Math.round((cx - r.left) * k), py = Math.round(H - (cy - r.top) * k);
    if (px < 0 || py < 0 || px >= W || py >= H) return;
    rendreProfondeur(W, H, M, loin);
    const q = new Uint8Array(4); gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!q[3]) return;                                 // le fond : rien sous les doigts
    const w = (q[0] / 255 + q[1] / 65025 + q[2] / 16581375) * loin;
    if (!(w > 1)) return;
    const e = oeil(CAM), fw = [CAM.T[0] - e[0], CAM.T[1] - e[1], CAM.T[2] - e[2]], lf = Math.hypot(...fw);
    for (let i = 0; i < 3; i++) fw[i] /= lf;
    const rt = [fw[1], -fw[0], 0], lr = Math.hypot(...rt) || 1; rt[0] /= lr; rt[1] /= lr;
    const up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
    const kk = 2 * Math.tan(CAM.fov / 2) / (r.height || 1), ox = (cx - r.left) - r.width / 2, oy = (cy - r.top) - r.height / 2;
    let best = null;                                   // (sens des axes de l'écran : on garde celui qui retombe sous le doigt)
    for (const sx of [1, -1]) for (const sy of [1, -1]){
      const P = [0, 1, 2].map(i => e[i] + w * (fw[i] + rt[i] * ox * kk * sx + up[i] * oy * kk * sy));
      const S = projeter(M, P, r.width, r.height); if (!S) continue;
      const d = Math.hypot(S[0] - (cx - r.left), S[1] - (cy - r.top));
      if (!best || d < best.d) best = {d, P};
    }
    if (!best || best.d > 4) return;
    const P = best.P, d = [e[0] - P[0], e[1] - P[1], e[2] - P[2]], D = Math.hypot(...d);
    if (D < 1) return;
    CAM.T = P; CAM.D = D; CAM.yaw = Math.atan2(d[1], d[0]); CAM.pitch = Math.asin(Math.max(-1, Math.min(1, d[2] / D)));
  } catch (_){}
}
let tRoue = 0;
function zoomVers(f, cx, cy){
  const r = cv.getBoundingClientRect(), ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2);
  const DMIN = 80, D0 = CAM.D;
  let D1 = Math.min(5e6, D0 * f);
  if (D1 < DMIN){                                  // tout près : on avance (le centre de rotation avance aussi)
    const av = (f < 1 ? Math.max(D0, DMIN) - D1 : 0), e = oeil(CAM);
    const z = [CAM.T[0] - e[0], CAM.T[1] - e[1], CAM.T[2] - e[2]], l = Math.hypot(...z) || 1;
    for (let i = 0; i < 3; i++) CAM.T[i] += z[i] / l * av;
    D1 = Math.max(DMIN, Math.min(D0, D1));
    if (D0 < DMIN) D1 = D0;
  }
  CAM.D = D1;
  const g = D0 / D1;                               // le point sous les doigts reste sous les doigts
  if (isFinite(g) && Math.abs(g - 1) > 1e-6) pan(ox * (1 - g), oy * (1 - g));
}
function pan(dx, dy){
  const k = 2 * CAM.D * Math.tan(CAM.fov / 2) / (cv.clientHeight || 1);
  const e = oeil(CAM), z = [e[0] - CAM.T[0], e[1] - CAM.T[1], e[2] - CAM.T[2]], l = Math.hypot(...z);
  const zz = z.map(v => v / l), x = [-zz[1], zz[0], 0], lx = Math.hypot(...x) || 1; x[0] /= lx; x[1] /= lx;
  const y = [zz[1] * x[2] - zz[2] * x[1], zz[2] * x[0] - zz[0] * x[2], zz[0] * x[1] - zz[1] * x[0]];
  for (let i = 0; i < 3; i++) CAM.T[i] += (-dx * x[i] + dy * y[i]) * k;
}
let fbo = null;
function assurerFbo(W, H){
  if (fbo && fbo.w === W && fbo.h === H) return;
  if (fbo){ gl.deleteFramebuffer(fbo.f); gl.deleteTexture(fbo.t); gl.deleteRenderbuffer(fbo.d); }
  const f = gl.createFramebuffer(), tx = gl.createTexture(), d = gl.createRenderbuffer();
  gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
  fbo = {f, t: tx, d, w: W, h: H};
}
function viser(cx, cy){                          // quelle pièce est sous le doigt (rendu des numéros en couleurs)
  if (!gl || !piecesL.length) return null;
  const W = cv.width, H = cv.height;
  assurerFbo(W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f);
  gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(PG.choix);
  gl.uniformMatrix4fv(gl.getUniformLocation(PG.choix, "M"), false, matrice(CAM, W / H));
  for (const o of lots){ attrib(PG.choix, "p", o.p); attrib(PG.choix, "k", o.id); gl.drawArrays(gl.TRIANGLES, 0, o.nv); }
  sansAttrib(PG.choix, "k");
  const r = cv.getBoundingClientRect(), k = W / r.width, px = new Uint8Array(4);
  let best = 0;
  for (const [ox, oy] of [[0, 0], [-6, 0], [6, 0], [0, -6], [0, 6]]){        // un peu de tolérance au doigt
    gl.readPixels(Math.round((cx - r.left + ox) * k), Math.round(H - (cy - r.top + oy) * k), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const q = px[0] + px[1] * 256 + px[2] * 65536; if (q){ best = q; break; }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  dessiner();
  return best ? piecesL[best - 1] : null;
}
function toucher(cx, cy){
  const p = viser(cx, cy);
  if (RA.choix){ if (p) RA.choix(p); return; }   // « Vérifier » : la pièce touchée devient la pièce repère
  if (etat.mes){ mesurer(p, cx, cy); return; }
  if (quincTouchee(cx, cy)) return;          // (accroche aussi à côté d'une pièce)
  if (!p && dalleTouchee(cx, cy)) return;      // DALLE / MUR touché (Jean-Julien 2026-12-22) : le masquer
  etat.sel = p ? p.it : null; etat.cible = "p"; construireSel(); dessiner();   // (une pièce touchée : fiche de la PIÈCE)
  carte(p);
  if (p) pivoter(centre(p.coins));
}
/* TOUCHER UNE DALLE DE BÉTON OU UN MUR (Jean-Julien 2026-12-22 : « pouvoir cliquer sur les dalles de béton et les
   cacher si nécessaire ») : le doigt dans le contour à l'écran de la dalle (la plus proche de l'œil) -> une fiche
   « Dalle de béton » avec Masquer ; « Tout afficher » la remet */
function dalleTouchee(cx, cy){
  if (!betonsL.length) return false;
  const r = cv.getBoundingClientRect(), M = matrice(CAM, cv.width / cv.height);
  const x = cx - r.left, y = cy - r.top;
  let best = null;
  for (const d of betonsL){
    if (d.sorte === 2) continue;                                 // (l'existant : pas ici)
    const S = d.coins.map(c => projeter(M, c, r.width, r.height));
    if (S.some(q => !q)) continue;
    const h = enveloppe(S);
    if (h.length < 3 || !dansPoly(h, x, y)) continue;
    const c = centre(d.coins), w = M[3] * c[0] + M[7] * c[1] + M[11] * c[2] + M[15];
    if (!best || w < best.w) best = {d, w};
  }
  if (!best) return false;
  carteDalle(best.d);
  return true;
}
function enveloppe(P){
  const q = P.map(p => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of q){ while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of q.slice().reverse()){ while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function dansPoly(h, x, y){
  let dedans = false;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++){
    if ((h[i][1] > y) !== (h[j][1] > y) && x < (h[j][0] - h[i][0]) * (y - h[i][1]) / (h[j][1] - h[i][1]) + h[i][0]) dedans = !dedans;
  }
  return dedans;
}
function carteDalle(d){
  etat.sel = null; construireSel(); boite();
  const F = $("fiche"); F.textContent = ""; F.hidden = false;
  const el = (tag, cl, txt) => { const e = document.createElement(tag); if (cl) e.className = cl; if (txt !== undefined) e.textContent = txt; return e; };
  const tete = el("div", "fTete"), nom = el("div", "fNom");
  nom.append(el("span", "fDesc", d.mur ? t("murC") : d.sorte === 3 ? t("coulisC") : d.sorte === 4 ? t("finiC") : t("dalleC")), el("span", "fProfil", t("parAutre")));
  const bX = el("button", "fX"); bX.type = "button"; bX.setAttribute("aria-label", t("fermerFiche")); bX.append(ico("fermer"));
  bX.onclick = () => carte(null);
  tete.append(nom, bX);
  const act = el("div", "fActions"), b = el("button", "fAct"); b.type = "button";
  b.append(ico("masquer"), el("span", "", d.mur ? t("masquerMur") : d.sorte === 3 || d.sorte === 4 ? t("masquerC") : t("masquerDalle")));
  b.onclick = () => { etat.bMasq = etat.bMasq || new Set(); etat.bMasq.add(d.ib); carte(null); construire(); majBoutons(); dessiner(); };
  act.append(b);
  F.append(tete, act);
  F.parentElement.style.setProperty("--hf", F.offsetHeight + "px");
  dessiner();
}
/* TOUCHER UN ANCRAGE / UN BOULON (Jean-Julien 2026-12-01 : « pouvoir cliquer et savoir la sorte des ancrages ») : sa
   tête à moins de 22 px du doigt -> une carte : « Ancrage : HILTI KWIK HUS-EZ 3/8"Ø x 3" » + combien de ce type */
function quincTouchee(cx, cy){
  if (!VUE || etat.iso) return false;
  const J = (VUE.a && etat.ctx && JOB && JOB.A.includes(VUE.a)) ? JOB : VUE;     // (même base que construire())
  if (!J.H || !J.HT) return false;
  const r = cv.getBoundingClientRect(), M = matrice(CAM, cv.width / cv.height), H = J.H;
  let best = null;
  for (let i = 0, n = 0; i + 9 < H.length; i += 10, n++){
    const ax = [H[i + 4] / 1000, H[i + 5] / 1000, H[i + 6] / 1000], tp = H[i + 9], d = H[i + 7];
    const anc_ = H[i] === 0 || H[i] === 4 || H[i] === 5 || H[i] < 0;
    const k = (H[i] === 0 || H[i] === 5 || H[i] < 0) ? -(tp + Math.max(3, 0.2 * d)) : H[i] === 4 ? -tp : -0.3 * d;      // la tête (côté visible)
    const P = projeter(M, [H[i + 1] - O[0] + ax[0] * k, H[i + 2] - O[1] + ax[1] * k, H[i + 3] - O[2] + ax[2] * k], r.width, r.height);
    if (!P) continue;
    // (seulement s'il est ASSEZ GROS à l'écran : vue d'ensemble, toucher donne la pièce comme avant)
    const kd = -k + 2 * d, Q = projeter(M, [H[i + 1] - O[0] + ax[0] * kd, H[i + 2] - O[1] + ax[1] * kd, H[i + 3] - O[2] + ax[2] * kd], r.width, r.height);
    const C = projeter(M, [H[i + 1] - O[0] + (ax[1] ? d : 0), H[i + 2] - O[1] + (ax[1] ? 0 : d), H[i + 3] - O[2]], r.width, r.height);
    const Pc = projeter(M, [H[i + 1] - O[0], H[i + 2] - O[1], H[i + 3] - O[2]], r.width, r.height);
    const taille = Pc && C ? Math.hypot(C[0] - Pc[0], C[1] - Pc[1]) : 0;
    if (taille < 6) continue;
    const dd = Math.hypot(P[0] - (cx - r.left), P[1] - (cy - r.top));
    if (dd < Math.max(12, Math.min(22, 2 * taille)) && (!best || dd < best.dd)) best = {dd, n, so: anc_ ? 0 : 1};
  }
  if (!best) return false;
  const nom = (J.HN || [])[J.HT[best.n]] || "?";
  const memes = J.HT.filter((x, j) => x === J.HT[best.n] && ((H[j * 10] === 0 || H[j * 10] === 4 || H[j * 10] === 5 || H[j * 10] < 0) === (best.so === 0))).length;
  etat.sel = null; construireSel(); carte(null);
  carteTexte((best.so === 0 ? t("ancrage") : t("boulon")) + " : " + nom);
  { const e = (J.HE || [])[best.n], mt = (J.HM || [])[best.n];          // ENFONCEMENT dans le béton, le bloc ou le bois
    if (best.so === 0 && e) carteTexte(t("enfonc") + " : " + e + " mm (" + (Math.round(e / 25.4 * 8) / 8) + "\") " + ((J.HMN || [])[mt] || ""), true); }
  carteTexte(t("dansLaJobN")(memes), true);
  dessiner();
  return true;
}
/* POINT DE ROTATION AU CENTRE DE LA SÉLECTION (Jean-Julien 2026-11-27) : l'œil reste en place, la vue se tourne
   doucement vers la pièce choisie, qui devient le centre de rotation et de zoom */
let animPiv = 0;
function pivoter(c){
  const e = oeil(CAM), d = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], D = Math.hypot(...d);
  if (D < 1) return;
  const fin = {T: c.slice(), D, yaw: Math.atan2(d[1], d[0]), pitch: Math.asin(Math.max(-1, Math.min(1, d[2] / D)))};
  const dep = {T: CAM.T.slice(), D: CAM.D, yaw: CAM.yaw, pitch: CAM.pitch};
  let dy = fin.yaw - dep.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
  const t0 = performance.now(), id = ++animPiv;
  const pas = now => {
    if (id !== animPiv) return;
    const k = Math.min(1, (now - t0) / 280), s = k * k * (3 - 2 * k);
    // on garde l'œil fixe : on interpole la direction regardée, puis on replace la cible
    const T = [0, 1, 2].map(i => dep.T[i] + (fin.T[i] - dep.T[i]) * s);
    const yaw = dep.yaw + dy * s, pitch = dep.pitch + (fin.pitch - dep.pitch) * s, Dk = dep.D + (fin.D - dep.D) * s;
    CAM.yaw = yaw; CAM.pitch = pitch; CAM.D = Dk;
    const cp = Math.cos(pitch);
    CAM.T = [e[0] - Dk * cp * Math.cos(yaw), e[1] - Dk * cp * Math.sin(yaw), e[2] - Dk * Math.sin(pitch)];
    if (k >= 1) CAM.T = T.map((v, i) => fin.T[i]);
    dessiner();
    if (k < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}

/* ================================================================ mesurer (accroché aux coins) */
/* ACCROCHAGE DES MESURES (Jean-Julien 2026-11-29 : « les snaps quand je mesure ne fonctionnent pas très bien ») :
   - on cherche autour du doigt (≈ 34 px) sur TOUTES les pièces, pas seulement celle touchée ;
   - SEULEMENT CE QUI EST VU : un coin caché derrière une aile, une âme ou une autre pièce est ignoré
     (rendu de la profondeur hors écran, comparé à la distance du coin) ;
   - priorité : coin, puis milieu d'arête, puis point sur une arête ; à distance égale le coin gagne ;
   - rien d'assez proche : le coin le plus proche de la pièce touchée (comme avant). */
function rendreProfondeur(W, H, M, loin){
  assurerFbo(W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f);
  gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(PG.prof);
  gl.uniformMatrix4fv(gl.getUniformLocation(PG.prof, "M"), false, M);
  gl.uniform1f(gl.getUniformLocation(PG.prof, "loin"), loin);
  for (const o of lots){ attrib(PG.prof, "p", o.p); gl.drawArrays(gl.TRIANGLES, 0, o.nv); }
  for (const o of betons){ if (o.a >= 0.9){ attrib(PG.prof, "p", o.p); gl.drawArrays(gl.TRIANGLES, 0, o.nv); } }
}
function accrocher(cx, cy, pTouche){
  if (!gl || !(piecesL.length || betonsL.length)) return null;
  const W = cv.width, H = cv.height, r = cv.getBoundingClientRect(), k = W / r.width;
  const M = matrice(CAM, W / H), loin = CAM.D * 40;
  const tout_ = piecesL.concat(betonsL);                   // pièces + dalles et murs
  const R = 34, Rd = Math.ceil((R + 4) * k);                // rayon de recherche (px CSS) et du bloc lu (px réels)
  const tx = (cx - r.left), ty = (cy - r.top);
  const bx0 = Math.max(0, Math.round(tx * k) - Rd), by0 = Math.max(0, Math.round(H - ty * k) - Rd);
  const bw = Math.min(W - bx0, 2 * Rd + 1), bh = Math.min(H - by0, 2 * Rd + 1);
  let prof = null;
  try {
    rendreProfondeur(W, H, M, loin);
    prof = new Uint8Array(bw * bh * 4);
    gl.readPixels(bx0, by0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, prof);
  } catch (e){ prof = null; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  dessiner();
  // distance (à l'œil) vue à l'écran au pixel (x, y CSS) ; Infinity = rien (le fond)
  const vue = (x, y) => {
    const px = Math.round(x * k) - bx0, py = Math.round(H - y * k) - by0;
    if (px < 0 || py < 0 || px >= bw || py >= bh) return null;
    const i = (py * bw + px) * 4;
    if (!prof[i + 3]) return Infinity;
    return (prof[i] / 255 + prof[i + 1] / 65025 + prof[i + 2] / 16581375) * loin;
  };
  const wDe = c => M[3] * c[0] + M[7] * c[1] + M[11] * c[2] + M[15];
  const visible = (c, s) => {
    if (!prof) return true;
    const w = wDe(c); let pire = -1;
    for (const [dx, dy] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]){     // (un coin est sur un bord : on
      const v = vue(s[0] + dx, s[1] + dy);                                              //  regarde aussi à côté)
      if (v === null) return true;
      pire = Math.max(pire, v);
    }
    return w <= pire + Math.max(3, w * 0.004);
  };
  let best = null;
  const essai = (c, s, dd, genre, pen) => {
    const sc = dd + pen;
    if (dd > R || (best && sc >= best.sc)) return;
    if (!visible(c, s)) return;
    best = {c, sc, genre};
  };
  for (const p of tout_){
    for (const c of p.coins){
      const s = projeter(M, c, r.width, r.height); if (!s) continue;
      const dd = Math.hypot(s[0] - tx, s[1] - ty); if (dd <= R) essai(c, s, dd, "coin", 0);
    }
  }
  const coin = best;
  for (const p of tout_){
    for (const [a, b] of p.ar || []){
      const sa = projeter(M, a, r.width, r.height), sb = projeter(M, b, r.width, r.height); if (!sa || !sb) continue;
      const ex = sb[0] - sa[0], ey = sb[1] - sa[1], L2 = ex * ex + ey * ey;
      if (L2 < 4) continue;
      // boîte rapide : l'arête passe-t-elle près du doigt ?
      if (Math.min(sa[0], sb[0]) > tx + R || Math.max(sa[0], sb[0]) < tx - R || Math.min(sa[1], sb[1]) > ty + R || Math.max(sa[1], sb[1]) < ty - R) continue;
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], sm = projeter(M, m, r.width, r.height);
      if (sm) essai(m, sm, Math.hypot(sm[0] - tx, sm[1] - ty), "milieu", 6);
      let t = ((tx - sa[0]) * ex + (ty - sa[1]) * ey) / L2; t = Math.max(0, Math.min(1, t));
      const wa = wDe(a), wb = wDe(b), t3 = t * wa / (t * wa + (1 - t) * wb || 1);     // (perspective : t écran -> t 3D)
      const q = [a[0] + (b[0] - a[0]) * t3, a[1] + (b[1] - a[1]) * t3, a[2] + (b[2] - a[2]) * t3], sq = projeter(M, q, r.width, r.height);
      if (sq) essai(q, sq, Math.hypot(sq[0] - tx, sq[1] - ty), "arete", 14);
    }
  }
  if (coin && best && best.genre !== "coin" && coin.sc <= best.sc + 10) best = coin;   // un coin proche gagne
  if (best) return best;
  if (!pTouche) return null;
  let bc = null, bd = 1e9;                                  // rien de vu assez près : coin le plus proche de la pièce
  for (const c of pTouche.coins){
    const s = projeter(M, c, r.width, r.height); if (!s) continue;
    const dd = Math.hypot(s[0] - tx, s[1] - ty); if (dd < bd){ bd = dd; bc = c; }
  }
  return bc ? {c: bc, sc: bd, genre: "coin"} : null;
}

function pieds(mm){
  const tt = Math.round(Math.abs(mm) / 25.4 * 16), pi = Math.floor(tt / 192), r = tt - pi * 192;
  const po = Math.floor(r / 16); let n = r % 16, d = 16;
  while (n && n % 2 === 0){ n /= 2; d /= 2; }
  return `${pi}'-${po}${n ? " " + n + "/" + d : ""}"`;
}
const imp = () => reglage("unites", "imp") === "imp";
function mesurer(p, cx, cy){
  const n = etat.mes === "a" ? 3 : 2;
  if (etat.pts.length >= n) etat.pts = [];
  const acc = accrocher(cx, cy, p);
  if (!acc) return;
  const best = acc.c;
  etat.pts.push(best);
  etat.accs = (etat.pts.length === 1 ? [] : (etat.accs || [])).concat([acc.genre]);
  if (n === 3){
    if (etat.pts.length === 3) carteAngle(angle3(etat.pts));
    else carteTexte(t(etat.pts.length === 1 ? "sommet" : "troisieme"));
  } else if (etat.pts.length === 2){
    const [a, b] = etat.pts, d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    carteMesure(d, Math.hypot(b[0] - a[0], b[1] - a[1]), Math.abs(b[2] - a[2]), [b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  } else carteTexte(t("deuxiemePoint"));
  dessiner();
}
/* ANGLE (Jean-Julien 2026-11-26) : 3 points accrochés aux coins, le 2e est le sommet */
function angle3(P){
  const [a, b, c] = P, u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
  const lu = Math.hypot(...u), lv = Math.hypot(...v); if (!lu || !lv) return 0;
  return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / lu / lv))) * 180 / Math.PI;
}
const deg = x => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "") + "°";
function dessinerMesure(M, cw, ch){
  const s = $("svgMes"); s.textContent = "";
  let lab = $("etqMes");
  if (!etat.pts.length){ if (lab) lab.remove(); return; }
  const NS = "http://www.w3.org/2000/svg", P = etat.pts.map(p => projeter(M, p, cw, ch));
  for (let i = 0; i + 1 < P.length; i++){
    if (!P[i] || !P[i + 1]) continue;
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", P[i][0]); l.setAttribute("y1", P[i][1]); l.setAttribute("x2", P[i + 1][0]); l.setAttribute("y2", P[i + 1][1]);
    l.setAttribute("stroke", "#d67a3a"); l.setAttribute("stroke-width", "2.5"); s.append(l);
  }
  if (P.length === 3 && P[0] && P[1] && P[2]){     // petit arc au sommet
    const B = P[1], ang = q => Math.atan2(q[1] - B[1], q[0] - B[0]);
    let a0 = ang(P[0]), a1 = ang(P[2]), da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const rr = Math.max(14, Math.min(34, Math.hypot(P[0][0] - B[0], P[0][1] - B[1]) / 3, Math.hypot(P[2][0] - B[0], P[2][1] - B[1]) / 3));
    const pa = document.createElementNS(NS, "path");
    pa.setAttribute("d", `M${B[0] + rr * Math.cos(a0)},${B[1] + rr * Math.sin(a0)} A${rr},${rr} 0 0 ${da > 0 ? 1 : 0} ${B[0] + rr * Math.cos(a0 + da)},${B[1] + rr * Math.sin(a0 + da)}`);
    pa.setAttribute("fill", "none"); pa.setAttribute("stroke", "#fff"); pa.setAttribute("stroke-width", "2"); s.append(pa);
  }
  // marque selon l'accrochage (comme AutoCAD) : carré = coin, triangle = milieu, losange = sur l'arête
  P.forEach((q, i) => {
    if (!q) return;
    const g = (etat.accs || [])[i] || "coin", x = q[0], y = q[1], e = 7;
    const pts = g === "milieu" ? [[x, y - e], [x + e, y + e * 0.8], [x - e, y + e * 0.8]]
      : g === "arete" ? [[x, y - e], [x + e, y], [x, y + e], [x - e, y]]
      : [[x - e * 0.8, y - e * 0.8], [x + e * 0.8, y - e * 0.8], [x + e * 0.8, y + e * 0.8], [x - e * 0.8, y + e * 0.8]];
    const c = document.createElementNS(NS, "polygon"); c.setAttribute("points", pts.map(p => p.join(",")).join(" "));
    c.setAttribute("fill", "#d67a3a"); c.setAttribute("stroke", "#fff"); c.setAttribute("stroke-width", "1.5"); s.append(c);
  });
  if (etat.mes === "a" && P.length === 3 && P[0] && P[1] && P[2]){
    if (!lab){ lab = document.createElement("div"); lab.id = "etqMes"; lab.className = "etq mes"; $("etiquettes").append(lab); }
    lab.textContent = deg(angle3(etat.pts));
    const B = P[1], m = [(P[0][0] + P[2][0]) / 2 - B[0], (P[0][1] + P[2][1]) / 2 - B[1]], lm = Math.hypot(...m) || 1;
    lab.style.transform = `translate(${B[0] + m[0] / lm * 52}px,${B[1] + m[1] / lm * 52}px) translate(-50%,-50%)`;
  } else if (etat.mes !== "a" && P.length === 2 && P[0] && P[1]){
    if (!lab){ lab = document.createElement("div"); lab.id = "etqMes"; lab.className = "etq mes"; $("etiquettes").append(lab); }
    const [a, b] = etat.pts; lab.textContent = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])) + " mm";   // (X, Y, Z : dans la carte)
    lab.style.transform = `translate(${(P[0][0] + P[1][0]) / 2}px,${(P[0][1] + P[1][1]) / 2}px) translate(-50%,-140%)`;
  } else if (lab) lab.remove();
}

/* ================================================================ ANNOTER ET ENVOYER (Jean-Julien 2026-11-29 :
   « une fonction toujours disponible dans la navigation 3D pour faire des annotations et un bouton Envoyer ») :
   le crayon (en bas à droite) fige la vue ; on dessine au doigt ; « Envoyer » fait UNE image (la 3D + les numéros
   + les cotes + les traits) et ouvre le menu Partager du téléphone (choisir Claude). Si le partage n'est pas
   permis (dans claude.ai), l'image s'affiche : appui long dessus pour la partager ou l'enregistrer. */
(function initAnnot(){
  const bC = $("bCrayon"), ca = $("annot"), barre = $("annotBarre"); if (!bC || !ca || !barre) return;
  const V_ANN = "1.0.50";
  const COUL = ["#ff3b30", "#ffd60a", "#32d74b", "#0a84ff", "#ffffff"];
  /* ZOOM, DÉFAIRE, LIGNE DROITE (Jean-Julien 2026-12-01 : « quand j'annote, j'aimerais pouvoir zoomer, faire
     undo, une ligne droite ») : à l'ouverture du crayon, la vue est FIGÉE dans une image en haute définition (3D +
     numéros + cotes + repère) ; 1 doigt dessine, 2 doigts zooment (jusqu'à 6x) et déplacent cette image ; les traits
     sont gardés dans les coordonnées de l'image (ils suivent le zoom) ; « ↶ Défaire » enlève le dernier trait ;
     « ╱ Ligne droite » : le trait va du point touché au point relâché (aimanté à l'horizontale, à la verticale et à
     45° à 4° près). L'image envoyée est la vue complète, avec tous les traits. */
  let traits = [], cour = null, ic = 0, actif = false, droite = false;
  let snap = null, snapK = 1, etqF = [];                     // image figée ; px de l'image par px CSS de la scène
  const Z = {s: 1, x: 0, y: 0};                   // écran = Z.s * image + (Z.x, Z.y)   (px CSS)
  const ptrs = new Map(); let pinch = null;
  const ctx = ca.getContext("2d");
  const taille = () => { const r = ca.getBoundingClientRect(), k = window.devicePixelRatio || 1;
    ca.width = Math.max(1, Math.round(r.width * k)); ca.height = Math.max(1, Math.round(r.height * k)); peindre(); };
  function peindre(){
    const r = ca.getBoundingClientRect(), kd = ca.width / (r.width || 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ca.width, ca.height);
    ctx.setTransform(kd * Z.s, 0, 0, kd * Z.s, kd * Z.x, kd * Z.y);
    for (const s of traits.concat(cour ? [cour] : [])) dessinerTrait(ctx, s, 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // la 3D, les numéros et les cotes sous le crayon : re-dessinés au zoom (nets)
    const zn_ = Z.s > 1.001 ? {s: Z.s, tx: Z.s - 1 + 2 * Z.x / (r.width || 1), ty: 1 - Z.s - 2 * Z.y / (r.height || 1)} : null;
    if (JSON.stringify(zn_) !== JSON.stringify(ZOOM2D)){ ZOOM2D = zn_; dessiner(); }
    const b11 = $("a11"); if (b11) b11.hidden = Z.s < 1.01;
  }
  function dessinerTrait(c, s, k){
    if (s.p.length < 1) return;
    c.strokeStyle = s.c; c.lineWidth = (s.w || 4) * k; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(s.p[0][0] * k, s.p[0][1] * k);
    for (const q of s.p.slice(1)) c.lineTo(q[0] * k, q[1] * k);
    if (s.p.length === 1 || (s.p.length === 2 && s.p[0][0] === s.p[1][0] && s.p[0][1] === s.p[1][1])) c.lineTo(s.p[0][0] * k + 0.1, s.p[0][1] * k);
    c.stroke();
  }
  // une étiquette de la vue figée : même taille à tous les zooms, son centre suit le zoom (les cartes d'info restent
  // à leur place) ; k : px du canvas par px CSS
  function dessinerEtq(c, e, k, z){
    const cx = e.carte ? e.x + e.w / 2 : z.x + z.s * (e.x + e.w / 2), cy = e.carte ? e.y + e.h / 2 : z.y + z.s * (e.y + e.h / 2);
    const x = (cx - e.w / 2) * k, y = (cy - e.h / 2) * k, w = e.w * k, h = e.h * k;
    c.fillStyle = "rgba(20,23,28,.9)"; c.strokeStyle = e.bord; c.lineWidth = 1.5 * k;
    c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, 6 * k); else c.rect(x, y, w, h); c.fill(); c.stroke();
    c.fillStyle = e.coul; c.textBaseline = "middle";
    const lh = Math.min(h / Math.max(1, e.lignes.length), e.fs * 1.5 * k);
    c.font = `600 ${e.fs * k}px ui-monospace, Menlo, monospace`;
    e.lignes.forEach((l, i) => c.fillText(l, x + 6 * k, y + lh * (i + 0.5) + (h - lh * e.lignes.length) / 2, w - 10 * k));
  }
  // la vue figée, rendue en haute définition (3x l'écran, 2600 px max) : le zoom reste net
  function figer(){
    const sc = cv.parentElement.getBoundingClientRect(), w0 = cv.width, h0 = cv.height;
    const R = Math.max(1, Math.min(3, 2048 / Math.max(sc.width || 1, sc.height || 1)));
    try {
      cv.width = Math.round(cv.clientWidth * R); cv.height = Math.round(cv.clientHeight * R);
      // (le téléphone peut donner une image 3D PLUS PETITE que demandé : la 3D était alors coupée par le fond noir
      //  au zoom - Jean-Julien 2026-12-01, photo. On se règle sur la taille vraiment obtenue.)
      const bw_ = gl.drawingBufferWidth || cv.width, bh_ = gl.drawingBufferHeight || cv.height;
      const f_ = Math.min(1, bw_ / cv.width, bh_ / cv.height);
      if (f_ < 0.999){ cv.width = Math.max(1, Math.floor(cv.width * f_)); cv.height = Math.max(1, Math.floor(cv.height * f_)); }
      etqF = []; snap = composer([], 1e9, etqF); ajouterRepere(snap); snapK = snap.width / (sc.width || 1);
    } catch (e){ snap = null; snapK = 1; }
    cv.width = w0; cv.height = h0; aDessiner = false; dessiner();
  }
  const majCouleur = () => { $("aCouleur").style.background = COUL[ic]; };
  const majDroite = () => { $("aDroite").classList.toggle("on", droite); };
  function ouvrir(o){
    actif = o; bC.classList.toggle("on", o);
    if (o){ Z.s = 1; Z.x = Z.y = 0; ZOOM2D = null; figer(); }
    else { snap = null; ptrs.clear(); pinch = null; $("a11").hidden = true; $("annotChoix").hidden = true; ZOOM2D = null; dessiner(); }
    ca.hidden = !o; barre.hidden = !o;
    if (o){ taille(); majCouleur(); majDroite(); toastAnn(t("annAide"), 3500); }
  }
  // (la version du crayon, visible dans sa barre : pour savoir quelle version tourne sur le téléphone)
  { const sv_ = document.createElement("span"); sv_.className = "aVer"; sv_.textContent = "v" + V_ANN; barre.append(sv_); }
  // LES LIENS VERS CLAUDE SONT PRÉPARÉS DÈS LE CHARGEMENT DE LA PAGE (la 1re demande peut prendre plusieurs
  // secondes : elle est faite bien avant qu'on touche « Envoyer ») ; tCap : le temps que chacun a pris
  const DANS_CLAUDE = typeof claude !== "undefined" && !!claude.use;
  const capP = {}, tCap = {}, tCharge = performance.now();
  const cap = n => capP[n] || (capP[n] = DANS_CLAUDE
    ? Promise.resolve().then(() => claude.use(n)).catch(() => null).then(v => { tCap[n] = [Math.round(performance.now() - tCharge), !!v]; return v; })
    : Promise.resolve(null));
  if (DANS_CLAUDE){ cap("db"); cap("assets"); }
  bC.onclick = () => ouvrir(!actif);
  $("aFermer").onclick = () => { traits = []; cour = null; ouvrir(false); };
  $("aAnnuler").onclick = () => { traits.pop(); peindre(); };
  $("aEffacer").onclick = () => { traits = []; peindre(); };
  $("aCouleur").onclick = () => { ic = (ic + 1) % COUL.length; majCouleur(); };
  $("aDroite").onclick = () => { droite = !droite; majDroite(); };
  $("a11").onclick = () => { Z.s = 1; Z.x = Z.y = 0; peindre(); };
  const ecran = e => { const r = ca.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const img = P => [(P[0] - Z.x) / Z.s, (P[1] - Z.y) / Z.s];
  function aimanter(a, b){                        // ligne droite : horizontale, verticale ou à 45° à 4° près
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1) return b;
    const ang = Math.atan2(dy, dx), pas = Math.PI / 4, r = Math.round(ang / pas) * pas;
    return Math.abs(ang - r) < 4 * Math.PI / 180 ? [a[0] + L * Math.cos(r), a[1] + L * Math.sin(r)] : b;
  }
  function borner(){                              // l'image couvre toujours l'écran
    const r = ca.getBoundingClientRect();
    Z.s = Math.min(25, Math.max(1, Z.s));
    Z.x = Math.min(0, Math.max(r.width * (1 - Z.s), Z.x)); Z.y = Math.min(0, Math.max(r.height * (1 - Z.s), Z.y));
  }
  function debutPinch(){
    const [a, b] = [...ptrs.values()], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return {d0: Math.max(10, Math.hypot(b[0] - a[0], b[1] - a[1])), s0: Z.s, q: img(m)};
  }
  function majPinch(){
    const [a, b] = [...ptrs.values()], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    Z.s = pinch.s0 * Math.hypot(b[0] - a[0], b[1] - a[1]) / pinch.d0;
    Z.s = Math.min(25, Math.max(1, Z.s));
    Z.x = m[0] - Z.s * pinch.q[0]; Z.y = m[1] - Z.s * pinch.q[1]; borner();
  }
  ca.addEventListener("pointerdown", e => {
    try { ca.setPointerCapture(e.pointerId); } catch (_){}
    ptrs.set(e.pointerId, ecran(e));
    if (ptrs.size >= 2){                          // 2e doigt : zoom (le trait commencé est abandonné)
      cour = null; if (snap && ptrs.size === 2) pinch = debutPinch(); peindre(); return;
    }
    const p = img(ecran(e));
    cour = {c: COUL[ic], w: 4 / Z.s, d: droite, p: droite ? [p, p] : [p]}; peindre();
  });
  ca.addEventListener("pointermove", e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, ecran(e));
    if (pinch && ptrs.size >= 2){ majPinch(); peindre(); return; }
    if (!cour) return;
    const p = img(ecran(e));
    if (cour.d) cour.p[1] = aimanter(cour.p[0], p); else cour.p.push(p);
    peindre();
  });
  const fin = e => {
    ptrs.delete(e.pointerId);
    if (pinch){ if (ptrs.size < 2) pinch = null; return; }
    if (cour && ptrs.size === 0){ traits.push(cour); cour = null; peindre(); }
  };
  ca.addEventListener("pointerup", fin); ca.addEventListener("pointercancel", fin);
  window.addEventListener("resize", () => { if (actif){ borner(); taille(); } });
  // l'image : 3D (rendue maintenant) + étiquettes + cotes + traits ; 1600 px max
  let nEtq = 0;
  function composer(mesTraits, maxPx, etqs){
    const sc = cv.parentElement.getBoundingClientRect(), rc = cv.getBoundingClientRect(), k = cv.width / rc.width;
    const W = Math.round(sc.width * k), H = Math.round(sc.height * k);
    const s_ = Math.min(1, (maxPx || 1600) / Math.max(W, H));
    const out = document.createElement("canvas"); out.width = Math.round(W * s_); out.height = Math.round(H * s_);
    const c = out.getContext("2d"); c.scale(s_, s_);
    c.fillStyle = "#14171c"; c.fillRect(0, 0, W, H);
    try { aDessiner = true; rendu(); c.drawImage(cv, (rc.left - sc.left) * k, (rc.top - sc.top) * k, cv.width, cv.height); } catch (e){}
    // cotes (lignes de mesure)
    try {
      const M = matrice(CAM, cv.width / cv.height), P = (etat.pts || []).map(p => projeter(M, p, rc.width, rc.height));
      c.strokeStyle = "#d67a3a"; c.lineWidth = 2.5 * k;
      for (let i = 0; i + 1 < P.length; i++) if (P[i] && P[i + 1]){ c.beginPath(); c.moveTo((P[i][0] + rc.left - sc.left) * k, (P[i][1] + rc.top - sc.top) * k); c.lineTo((P[i + 1][0] + rc.left - sc.left) * k, (P[i + 1][1] + rc.top - sc.top) * k); c.stroke(); }
    } catch (e){}
    // étiquettes (numéros des pièces, cote) et cartes d'info VISIBLES (une étiquette cachée par une autre a
    // « visibility: hidden » : elle n'est pas dessinée - elles se superposaient dans l'image)
    c.textBaseline = "middle";
    const stC = {};                                   // (style lu une fois par sorte d'étiquette)
    nEtq = 0;
    for (const el of document.querySelectorAll("#etiquettes .etq, #info .card")){
      if (el.hidden || el.style.visibility === "hidden") continue;
      const r = el.getBoundingClientRect(); if (!r.width || el.offsetParent === null) continue;
      const x = (r.left - sc.left) * k, y = (r.top - sc.top) * k, w = r.width * k, h = r.height * k;
      if (x + w < 0 || y + h < 0 || x > W || y > H) continue;
      nEtq++;
      const carte = el.classList.contains("card");
      const st = stC[el.className] || (stC[el.className] = getComputedStyle(el));
      if (etqs){                                  // (vue figée du crayon : dessinées par-dessus, à leur taille)
        etqs.push({x: r.left - sc.left, y: r.top - sc.top, w: r.width, h: r.height, carte, bord: st.borderTopColor || "#4fb3ff",
                   coul: st.color || "#e7e9ec", fs: parseFloat(st.fontSize) || 12,
                   lignes: ((carte ? el.innerText : el.textContent) || "").split("\n").filter(Boolean)});
        continue;
      }
      c.fillStyle = "rgba(20,23,28,.9)"; c.strokeStyle = st.borderTopColor || "#4fb3ff"; c.lineWidth = 1.5 * k;
      c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, 6 * k); else c.rect(x, y, w, h); c.fill(); c.stroke();
      c.fillStyle = st.color || "#e7e9ec";
      const lignes = ((carte ? el.innerText : el.textContent) || "").split("\n").filter(Boolean);
      const fs = parseFloat(st.fontSize) || 12, lh = Math.min(h / Math.max(1, lignes.length), fs * 1.5 * k);
      c.font = `600 ${fs * k}px ui-monospace, Menlo, monospace`;
      lignes.forEach((l, i) => c.fillText(l, x + 6 * k, y + lh * (i + 0.5) + (h - lh * lignes.length) / 2, w - 10 * k));
    }
    // les traits
    for (const s of mesTraits) dessinerTrait(c, s, k);
    return out;
  }
  // le repère XYZ (X+, Y-...) aussi dans l'image : pour dire « déplace en X+34 » sans se tromper de côté
  function ajouterRepere(out){
    try {
      const sv = $("triade"); if (!sv || !sv.innerHTML) return;
      const sc = cv.parentElement.getBoundingClientRect(), r = sv.getBoundingClientRect(), k = out.width / sc.width;
      const c = out.getContext("2d"), vb = sv.viewBox.baseVal, f = r.width / vb.width * k;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const ox = (r.left - sc.left) * k - vb.x * f, oy = (r.top - sc.top) * k - vb.y * f;
      c.fillStyle = "rgba(20,23,28,.6)"; c.beginPath(); c.arc(ox, oy, r.width / 2 * k, 0, 7); c.fill();
      for (const e of sv.children){
        c.globalAlpha = parseFloat(e.getAttribute("opacity") || "1");
        if (e.tagName === "line"){
          c.strokeStyle = e.getAttribute("stroke"); c.lineWidth = parseFloat(e.getAttribute("stroke-width") || "2") * f; c.lineCap = "round";
          const da = e.getAttribute("stroke-dasharray"); c.setLineDash(da ? da.split(/[ ,]+/).map(v => parseFloat(v) * f) : []);
          c.beginPath(); c.moveTo(ox + parseFloat(e.getAttribute("x1")) * f, oy + parseFloat(e.getAttribute("y1")) * f);
          c.lineTo(ox + parseFloat(e.getAttribute("x2")) * f, oy + parseFloat(e.getAttribute("y2")) * f); c.stroke();
        } else if (e.tagName === "text"){
          c.fillStyle = e.getAttribute("fill"); c.font = `700 ${parseFloat(e.getAttribute("font-size") || "12") * f}px sans-serif`;
          c.textAlign = "center"; c.textBaseline = "alphabetic";
          c.fillText(e.textContent, ox + parseFloat(e.getAttribute("x")) * f, oy + parseFloat(e.getAttribute("y")) * f);
        }
      }
      c.restore();
    } catch (e){}
  }
  // l'image envoyée : la vue figée (vue complète) + tous les traits, 1600 px max
  function avecTraits(base, mesTraits, etq_){
    const s_ = Math.min(1, 1600 / Math.max(base.width, base.height));
    const out = document.createElement("canvas"); out.width = Math.round(base.width * s_); out.height = Math.round(base.height * s_);
    const c = out.getContext("2d"); c.drawImage(base, 0, 0, out.width, out.height);
    for (const e of etq_) dessinerEtq(c, e, snapK * s_, {s: 1, x: 0, y: 0});
    for (const s of mesTraits) dessinerTrait(c, s, snapK * s_);
    return out;
  }
  // JPEG en texte (data URL) d'au plus ~215 000 caractères : il entre dans UN document de la base de la page
  function encoder(out){
    let cvs = out, q = 0.8, url = cvs.toDataURL("image/jpeg", q), n = 0;
    while (url.length > 215000 && n++ < 8){
      if (q > 0.55) q -= 0.15;
      else { const c2 = document.createElement("canvas"); c2.width = Math.round(cvs.width * 0.8); c2.height = Math.round(cvs.height * 0.8);
             c2.getContext("2d").drawImage(cvs, 0, 0, c2.width, c2.height); cvs = c2; }
      url = cvs.toDataURL("image/jpeg", q);
    }
    return url;
  }
  function enBlob(url){
    const b = atob(url.slice(url.indexOf(",") + 1)), u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new Blob([u], {type: "image/jpeg"});
  }
  const sec = ms => (ms / 1000).toFixed(1).replace(".", ",") + " s";
  /* ENVOYER (Jean-Julien 2026-11-30 : « encore trop long, 10 s et plus », « le problème persiste ») :
     1) AU CLIC, tout de suite : le crayon se ferme et « Envoi… » s'affiche (aucune attente avant) ;
     2) à l'image suivante : la photo est faite (JPEG léger) ;
     3) elle part vers Claude par DEUX CHEMINS EN MÊME TEMPS (la base de la page et le dépôt de fichiers) :
        « ✓ Envoyé » s'affiche dès que le PREMIER a fini ;
     4) les temps de chaque étape sont notés dans la base (annot/diag) : Claude les lit avec la photo. */
  let envoiEnCours = false;
  /* À QUI (Jean-Julien 2026-12-01 : « je veux que le bouton Envoyer offre d'envoyer la photo par courriel, par texto
     ou par Messenger ») : « Envoyer » ouvre 2 choix - « À Claude » (dans Claude seulement) et « Courriel · Texto ·
     Messenger… » = le menu Partager du téléphone avec l'image jointe (Gmail, Messages, Messenger...). Si le
     téléphone refuse le partage (dans l'appli Claude), l'image est enregistrée et on dit de la joindre. */
  const choix = $("annotChoix");
  $("aEnvoyer").onclick = () => { if (envoiEnCours) return; $("aAClaude").hidden = !DANS_CLAUDE; choix.hidden = !choix.hidden; };
  $("aAClaude").onclick = () => envoyer(false);
  $("aPartager").onclick = () => envoyer(true);
  function envoyer(partage){
    choix.hidden = true;
    if (envoiEnCours) return;
    envoiEnCours = true;
    const tClic = performance.now(), mesTraits = traits.slice(), snap_ = snap, etqS_ = etqF;
    traits = []; cour = null; ouvrir(false); toastAnn(t("annEnvoi"), 60000);
    requestAnimationFrame(() => {
      let url, blob, dims;
      const tA = performance.now();
      try { const out = snap_ ? avecTraits(snap_, mesTraits, etqS_) : composer(mesTraits); if (!snap_) ajouterRepere(out); url = encoder(out); blob = enBlob(url); dims = [out.width, out.height]; }
      catch (e){ envoiEnCours = false; toastAnn(t("annErreur")); return; }
      const tB = performance.now();
      envoiEnCours = false;
      if (partage || !DANS_CLAUDE){ partagerOuEnregistrer(blob, true); return; }
      envoyerAClaude(url, blob, {tClic, tA, tB, dims});
    });
  }
  function envoyerAClaude(url, blob, T){
    const titre = ($("titreVue") && $("titreVue").textContent) || document.title || "";
    const depuis = () => Math.round(performance.now() - T.tClic);
    const meta = {t: Date.now(), v: V_ANN, ko: Math.round(blob.size / 1024), dims: T.dims, job: String(titre).slice(0, 120)};
    const D = Object.assign({}, meta, {attente_ms: Math.round(T.tA - T.tClic), image_ms: Math.round(T.tB - T.tA), etiquettes: nEtq,
      cap: tCap, ecran: [innerWidth, innerHeight, window.devicePixelRatio || 1], ua: String(navigator.userAgent).slice(0, 220)});
    let fini = false, diagP = Promise.resolve();
    const diag = () => { const copie = JSON.parse(JSON.stringify(D));
      diagP = diagP.then(() => cap("db")).then(db => db ? db.doc("annot/diag").set(copie)
        : cap("assets").then(a => a && D.fin_ms && a.upload(new Blob([JSON.stringify(copie)], {type: "application/json"}), {type: "application/json"}))).catch(() => {}); };
    const ok = par => { if (fini) return; fini = true; D.premier = par; D.premier_ms = depuis();
      toastAnn(t("annEnvoye") + "  (" + sec(D.premier_ms) + ")", 12000); diag(); };
    const err = (cle, e) => { D[cle + "_err"] = String((e && (e.code || e.message)) || e).slice(0, 80); D[cle + "_err_ms"] = depuis(); };
    const pDb = cap("db").then(db => { D.db_pret_ms = depuis(); if (!db) throw {code: "indisponible"};
        return db.doc("annot/derniere").set(Object.assign({img: url}, meta)); })
      .then(() => { D.db_ms = depuis(); ok("db"); }, e => err("db", e));
    const pAs = cap("assets").then(a => { D.as_pret_ms = depuis(); if (!a) throw {code: "indisponible"}; return a.upload(blob); })
      .then(() => { D.as_ms = depuis(); ok("assets"); }, e => err("as", e));
    const garde = setTimeout(() => { if (!fini) toastAnn(t("annLent"), 60000); }, 20000);
    Promise.all([pDb, pAs]).then(() => {
      clearTimeout(garde); D.fin_ms = depuis();
      if (!fini){ toastAnn(null); partagerOuEnregistrer(blob); }   // aucun des 2 chemins : enregistrer l'image
      diag();
    });
  }
  // hors de Claude (app SMJ 3D installée) : menu Partager du téléphone ; sinon enregistrer l'image
  async function partagerOuEnregistrer(b, pourAutres){
    const nom = "SMJ_annotation_" + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "") + ".jpg";
    const titre = ($("titreVue") && $("titreVue").textContent) || "SMJ 3D";
    try {
      const f = new File([b], nom, {type: "image/jpeg"});
      if ((pourAutres || !DANS_CLAUDE) && navigator.canShare && navigator.canShare({files: [f]})){ toastAnn(null); await navigator.share({files: [f], title: titre, text: titre}); return; }
    } catch (e){ if (e && e.name === "AbortError") return; }
    toastAnn(null);
    const u = URL.createObjectURL(b);
    $("apercuImg").src = u;
    let fait = false;
    try { const dl = await cap("downloads"); if (dl){ await dl.save({filename: nom, data: b}); fait = true; } }
    catch (e){ if (e && e.code === "declined") return; }
    if (!fait && !DANS_CLAUDE){
      try { const a = document.createElement("a"); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); fait = true; } catch (e){}
    }
    $("apercuTxt").textContent = fait ? t(pourAutres ? "annEnregistre2" : "annEnregistre") : t("annApercu");
    $("apercu").hidden = false;
  }
  $("apercuFermer").onclick = () => { $("apercu").hidden = true; };
  function toastAnn(m, ms){
    let el = $("toastAnn");
    if (!el){ el = document.createElement("div"); el.id = "toastAnn"; el.className = "toastAnn"; cv.parentElement.append(el); }
    clearTimeout(el._t);
    if (!m){ el.hidden = true; return; }
    el.textContent = m; el.hidden = false; el._t = setTimeout(() => { el.hidden = true; }, ms || 10000);
  }
})();
/* ================================================================ cartes d'info */
function boite(){ const b = $("info"); b.textContent = ""; return b; }
function carteTexte(x, ajouter){ const b = ajouter ? $("info") : boite(); const c = document.createElement("div"); c.className = "card"; c.textContent = x; b.append(c); }
/* FICHE DE LA PIÈCE (v1.0.33, Jean-Julien 2026-12-01 : « mieux pensé, plus simple et plus beau visuellement, sans
   nécessairement cliquer sur une flèche pour voir de l'information supplémentaire ») - ancrée au-dessus de la barre :
     1) 2 pastilles « M11 PIÈCE » / « A1 ASSEMBLAGE » : ce que montre la fiche et sur quoi agissent les boutons
     2) le nom de la pièce (en français) et son profilé, jamais coupés
     3) les faits, tous visibles : longueur, pente, fini, poids de l'assemblage
     4) 3 boutons pleine largeur : Isoler, Masquer, Plan
   (2026-11-28 : « la fenêtre d'information prend trop de place, ça cache le modèle » -> elle reste basse : 4 rangées) */
/* noms des pièces en français : les mêmes que la bulle de SMJ (gui.BULLE_NOMS - vérifié par la vérification complète) */
const NOMS_FR = {"Post": "Poteau", "Top rail": "Rail du haut", "Bottom rail": "Rail du bas", "Middle rail": "Middle rail (lisse)", "Picket": "Barrotin",
  "Handrail": "Main courante", "Handrail return": "Retour de main courante", "Handrail wall return": "Retour de main courante",
  "Handrail end plate": "Bouchon de main courante", "Bracket rod": "Support de main courante", "Wall plate": "Plaque murale", "Stringer": "Limon",
  "Tread": "Marche", "Grating tread": "Marche (caillebotis)", "Top nosing": "Nez du haut", "Cap": "Cap", "Cap plate": "Cap",
  "Clip angle": "Cornière d'ancrage", "Clip plate": "Plaque d'attache", "Top angle": "Cornière du haut", "End plate": "Plaque du haut",
  "Landing deck": "Platelage du palier", "Landing beam": "Poutre du palier", "Ledger": "Cornière du palier", "Joist": "Solive du palier",
  "Column seat plate": "Plaque d'appui de colonne", "Landing post": "Poteau du palier", "Base plate": "Plaque de base",
  "Post base plate": "Plaque de base", "Post plate": "Plaque du poteau", "Ladderprofile": "Limon d'échelle", "Ladderstep": "Échelon",
  "Hoop": "Cerceau", "Large hoop": "Cerceau évasé", "Ladder band": "Bande", "Bent plate": "Support mural", "Wall tab": "Plaque murale",
  "Door": "Porte", "Grating": "Caillebotis", "Splice plate": "Plaque de joint", "Rail sleeve": "Manchon", "Riser": "Contremarche",
  "Pit frame": "Cadre du puisard", "Square bar": "Barre carrée", "Anchor hook": "Crochet d'ancrage", "Cover plate": "Couvercle",
  "Stiffener": "Raidisseur", "Bollard": "Bollard", "Top plate": "Plaque du dessus", "Stirrup": "Étrier 10M", "Stirrup tie": "Attache 10M",
  "Rebar": "Armature 10M", "Rebar chair": "Chaise d'armature", "Rebar spacer": "Espaceur (tige carrée 13)",
  "Door notch stiffener": "Raidisseur de l'encoche (porte)", "Door notch angle": "Cornière de l'encoche (porte)"};
const nomPiece = d => (LANGUE === "fr" && NOMS_FR[d]) || d || "";
const ICONES = {
  isoler: [["circle", {cx: 12, cy: 12, r: 3.2}], ["path", {d: "M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4"}]],
  masquer: [["path", {d: "M5.2 7.4C3.4 9.2 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.5 0 2.8-.4 4-1M9 6c.9-.3 1.9-.5 3-.5 6 0 9.5 6.5 9.5 6.5s-.7 1.3-2 2.8"}], ["path", {d: "M4 4l16 16"}]],
  plan: [["path", {d: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}], ["path", {d: "M14 3v5h5M9 13h6M9 17h4"}]],
  fermer: [["path", {d: "M6.5 6.5l11 11M17.5 6.5l-11 11"}]]};
function ico(nom){
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
  for (const [tag, at] of ICONES[nom]){ const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); s.append(e); }
  return s;
}
function carte(p){
  boite();
  const F = $("fiche"); F.textContent = ""; F.hidden = !p;
  const scene = F.parentElement;
  $("ecranVue").classList.toggle("avecFiche", !!p);      // (la barre du bas ne se voit pas à travers la fiche)
  if (!p){ scene.style.setProperty("--hf", "0px"); return; }
  const f = p.J.F[p.it[0]];
  const ia = p.J.A.indexOf(p.nom), w = p.J.W && ia >= 0 ? p.J.W[ia] : 0;
  const asm = etat.cible === "a";
  const el = (tag, cl, txt) => { const e = document.createElement(tag); if (cl) e.className = cl; if (txt !== undefined) e.textContent = txt; return e; };
  const piecesAsm = () => piecesL.filter(q => q.nom === p.nom && q.grp === p.grp);
  const itsAsm = () => piecesAsm().flatMap(q => q.its || [q.it]);
  // 1) pastilles pièce / assemblage, et × pour fermer
  const tete = el("div", "fTete"), cibles = el("div", "fCibles");
  const cible = (c, marque, lab) => {
    const b = el("button", "fCible" + (c === "a" ? " asm" : "") + (c === etat.cible ? " on" : "")); b.type = "button";
    b.setAttribute("aria-pressed", String(c === etat.cible));
    b.append(el("b", "", marque), el("span", "", lab));
    b.onclick = () => { if (etat.cible === c) return; etat.cible = c; construireSel(); dessiner(); carte(p); };
    cibles.append(b);
  };
  cible("p", f[4] || "—", t("pieceLab")); cible("a", p.nom, t("asmC"));
  const bX = el("button", "fX"); bX.type = "button"; bX.setAttribute("aria-label", t("fermerFiche")); bX.append(ico("fermer"));
  bX.onclick = () => { etat.sel = null; construireSel(); dessiner(); carte(null); };
  tete.append(cibles, bX);
  // 2) nom + profilé
  const nom = el("div", "fNom");
  if (asm) nom.append(el("span", "fDesc", t("assemblage") + " " + p.nom));
  else { nom.append(el("span", "fDesc", nomPiece(f[6]) || t("piece"))); if (p.J.P[f[5]]) nom.append(el("span", "fProfil", p.J.P[f[5]])); }
  // 3) les faits : tout est visible, rien à déplier
  const faits = el("div", "fFaits");
  const fait = (lab, val, sous) => { const d = el("div", "fFait"); d.append(el("span", "", lab), el("b", "", val)); if (sous) d.append(el("i", "", sous)); faits.append(d); };
  const fiA = p.J.FA && ia >= 0 ? p.J.FA[ia] : "", fiP = f[9] || "";
  if (asm){
    fait(t("piecesC"), String(piecesAsm().length));
    if (fiA) fait(t("fini"), fiA);
  } else {
    fait(t("longueur"), Math.round(f[7]) + " mm", imp() ? pieds(f[7]) : "");
    const pp = pentePiece(p.coins);
    if (pp !== null && !/^(0|90)°$/.test(deg(pp))) fait(t("pente"), deg(pp));        // (de niveau / d'aplomb : rien à dire)
    if (fiP || fiA) fait(t("fini"), fiP || fiA, fiP && fiA && fiP !== fiA ? t("finiAsm") + " : " + fiA : "");
  }
  // POIDS : la pièce seule (fiche « pièce ») ou l'assemblage (fiche « assemblage ») - Jean-Julien 2026-12-11.
  // [12] de chaque solide de la pièce (anciens liens : pas de poids de pièce -> celui de l'assemblage, nommé)
  const wp = (p.its || [p.it]).reduce((s, it) => { const q = p.J.F[it[0]]; return s + (q && typeof q[12] === "number" ? q[12] : 0); }, 0);
  if (asm){ if (w > 0) fait(t("poids") + " " + p.nom, w.toFixed(1) + " lb", Math.round(w * 0.45359) + " kg"); }
  else if (wp > 0) fait(t("poids"), wp.toFixed(1) + " lb", Math.round(wp * 0.45359) + " kg");
  else if (w > 0) fait(t("poids") + " " + p.nom, w.toFixed(1) + " lb", Math.round(w * 0.45359) + " kg");
  // 4) 3 boutons, sur la pièce ou sur l'assemblage (la pastille allumée) ; pas de plan : bouton grisé (rien ne bouge)
  const act = el("div", "fActions");
  const bouton = (icone, txt, fn, titre) => {
    const b = el("button", "fAct"); b.type = "button"; b.append(ico(icone), el("span", "", txt));
    if (titre) b.title = titre;
    if (fn) b.onclick = fn; else b.disabled = true;
    act.append(b);
  };
  const PL = (JOB && JOB.PL) || p.J.PL;
  if (asm){
    bouton("isoler", t("isolerC"), () => isoler(new Set(itsAsm()), true), t("isolerAsm"));
    bouton("masquer", t("masquerC"), () => masquer(itsAsm()), t("masquerAsm"));
    bouton("plan", t("planC"), PL && PL.a && PL.a[p.nom] ? () => ouvrirPlan(PL, PL.a[p.nom], t("planAsm") + " " + p.nom) : null, t("planAsm"));
  } else {
    bouton("isoler", t("isolerC"), () => isoler(new Set(p.its || [p.it])), t("isolerPiece"));
    bouton("masquer", t("masquerC"), () => masquer(p.its || [p.it]), t("masquerPiece"));
    bouton("plan", t("planC"), PL && f[4] && PL.p && PL.p[f[4]] ? () => ouvrirPlan(PL, PL.p[f[4]], t("planPiece") + " " + f[4]) : null, t("planPiece"));
  }
  F.append(tete, nom, faits, act);
  scene.style.setProperty("--hf", F.offsetHeight + "px");
}
/* MASQUER la pièce / l'assemblage touché (Jean-Julien 2026-11-28) ; « Tout afficher » les remet */
function masquer(L){
  etat.masq = etat.masq || new Set();
  L.forEach(it => etat.masq.add(it));
  if (etat.iso) L.forEach(it => etat.iso.delete(it));
  if (etat.iso && !etat.iso.size) etat.iso = null;
  etat.sel = null; construire(); carte(null); majBoutons(); dessiner();
}
function toutAfficher(){
  etat.masq = null; etat.iso = null; etat.bMasq = null;
  construire(); cadrer();
  const p = etat.sel && piecesL.find(q => q.it === etat.sel); carte(p || null);
  majBoutons();
}
/* ISOLER MONTRE LES NUMÉROS DE PIÈCES (Jean-Julien 2026-12-23 : « comment je peux voir les numéros de pièces après avoir
   isolé l'assemblage ») : la fiche cachait la barre du bas (bouton « Numéros »). Isoler : numéros des pièces tout de suite ;
   un ASSEMBLAGE isolé : la fiche se ferme et ses pièces reprennent leur couleur. « Numéros » change ce qu'on voit tant
   que c'est isolé ; « Tout afficher » revient au choix gardé sur l'appareil. */
function numVu(){ return etat.iso && etat.numIso !== undefined && etat.numIso !== null ? etat.numIso : etat.num; }
function isoler(S, asm){
  etat.iso = S && S.size ? S : null; etat.numIso = etat.iso ? 2 : null;
  if (etat.iso && asm){ etat.sel = null; carte(null); }
  construire(); cadrer();
  const p = etat.sel && piecesL.find(q => q.it === etat.sel); carte(p || null);
  if (!p && etat.iso === null) carte(null);
  majBoutons();
}
/* MESURE EN X, Y, Z ET DIRECTE (Jean-Julien 2026-11-29 : « identifie la mesure en X, Y, Z et la distance directe
   entre les 2 points ») : écarts SIGNÉS du 1er au 2e point (X+ / X− comme le repère), couleurs du repère */
function carteMesure(d, dh, dv, D){
  const b = boite(), c = document.createElement("div"); c.className = "card";
  const a = document.createElement("div"); a.className = "mk"; a.textContent = t("directe") + " " + Math.round(d) + " mm" + (imp() ? "  (" + pieds(d) + ")" : "");
  c.append(a);
  if (D){
    const l = document.createElement("div"); l.className = "num xyz";
    [["X", D[0], "#ff5a5a"], ["Y", D[1], "#5ad25a"], ["Z", D[2], "#5aa0ff"]].forEach(([n, v, col], i) => {
      const r = Math.round(v), s = document.createElement("span");
      s.style.color = col; s.style.fontWeight = "700";
      s.textContent = n + (r > 0 ? "+" : r < 0 ? "−" : " ") + Math.abs(r) + (imp() && r ? " (" + pieds(v) + ")" : "");
      if (i) l.append(document.createTextNode("   "));
      l.append(s);
    });
    c.append(l);
  }
  const l2 = document.createElement("div"); l2.className = "num";
  l2.textContent = t("horiz") + " " + Math.round(dh) + " · " + t("vert") + " " + Math.round(dv) + " · " + t("pente") + " " + deg(Math.atan2(dv, dh) * 180 / Math.PI);
  c.append(l2); b.append(c);
}
function carteAngle(A){
  const b = boite(), c = document.createElement("div"); c.className = "card";
  const a = document.createElement("div"); a.className = "mk"; a.textContent = deg(A);
  const l = document.createElement("div"); l.className = "num";
  l.textContent = t("complement") + " " + deg(Math.abs(90 - A)) + " · 180° − " + deg(A) + " = " + deg(180 - A);
  c.append(a, l); b.append(c);
}
/* pente d'une pièce allongée (limon, garde, poutre) par rapport à l'horizontale :
   axe principal des coins, puis la plus longue arête réelle parallèle à cet axe (pas la diagonale) */
function pentePiece(L){
  if (!L || L.length < 2 || L.length > 3000) return null;
  const c = centre(L), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const q of L){ const w = [q[0] - c[0], q[1] - c[1], q[2] - c[2]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += w[i] * w[j]; }
  let u = [1, 0.3, 0.2];
  for (let k = 0; k < 60; k++){ const v = [0, 1, 2].map(i => C[i][0] * u[0] + C[i][1] * u[1] + C[i][2] * u[2]), l = Math.hypot(...v); if (!l) return null; u = v.map(x => x / l); }
  let p0 = 1e18, p1 = -1e18, ep = 0;
  for (const q of L){
    const w = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], s = w[0] * u[0] + w[1] * u[1] + w[2] * u[2];
    p0 = Math.min(p0, s); p1 = Math.max(p1, s); ep = Math.max(ep, Math.hypot(w[0] - s * u[0], w[1] - s * u[1], w[2] - s * u[2]));
  }
  const lg = p1 - p0;
  if (lg < 150 || ep * 2 * 2.5 > lg) return null;  // pas assez allongée pour qu'une pente veuille dire quelque chose
  // les vraies arêtes longues sont plusieurs à être parallèles (4 coins d'une plaque, tous les côtés d'un tube) :
  // on garde la direction sur laquelle le plus de paires de coins s'entendent, pas une diagonale isolée
  let K = [];
  const pas = Math.max(1, Math.floor(L.length / 300));
  for (let i = 0; i < L.length; i += pas) for (let j = i + 1; j < L.length; j += pas){
    const d = [L[j][0] - L[i][0], L[j][1] - L[i][1], L[j][2] - L[i][2]], l = Math.hypot(...d);
    if (l < 0.5 * lg) continue;
    let pr = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / l;
    if (Math.abs(pr) < Math.cos(6 * Math.PI / 180)) continue;
    const sg = pr < 0 ? -1 : 1; K.push({d: d.map(x => x * sg / l), l});
  }
  if (K.length > 500){ K.sort((x, y) => y.l - x.l); K = K.slice(0, 500); }
  const tol = Math.cos(0.15 * Math.PI / 180);
  let best = null, bv = 0, bl = 0;
  for (const k of K){
    let v = 0; for (const m of K) if (k.d[0] * m.d[0] + k.d[1] * m.d[1] + k.d[2] * m.d[2] > tol) v++;
    if (v > bv || (v === bv && k.l > bl)){ bv = v; bl = k.l; best = k.d; }
  }
  const a = bv >= 2 ? best : u;
  return Math.atan2(Math.abs(a[2]), Math.hypot(a[0], a[1])) * 180 / Math.PI;
}

/* ================================================================ boutons */
function majBoutons(){
  $("bNum").classList.toggle("on", numVu() > 0); $("bNum").querySelector("span").textContent = t("numeros") + (numVu() === 0 ? " : " + t("numAucun") : numVu() === 1 ? " : " + t("numAsm") : ""); $("bMes").classList.toggle("on", etat.mes === "d"); $("bAng").classList.toggle("on", etat.mes === "a"); $("bCtx").classList.toggle("on", etat.ctx); $("bMurs").classList.toggle("on", etat.murs);
  $("bTout").hidden = !(etat.masq || etat.iso || (etat.bMasq && etat.bMasq.size));
  $("aide").textContent = etat.mes === "a" ? t("aideAngle") : etat.mes ? t("aideMesurer") : t("aideTourner");
}
$("sel").onchange = e => { etat.asm = e.target.value; etat.iso = null; etat.masq = null; etat.sel = null; majSelNom(); construire(); cadrer(); carte(null); };
{ // --hf : la hauteur de la fiche, pour garder le repère XYZ, le crayon et « Tout afficher » au-dessus d'elle
  const F_ = $("fiche"), maj_ = () => F_.parentElement.style.setProperty("--hf", (F_.hidden ? 0 : F_.offsetHeight) + "px");
  if (window.ResizeObserver) new ResizeObserver(maj_).observe(F_); else addEventListener("resize", maj_);
}
$("bNum").onclick = () => {
  if (etat.iso) etat.numIso = (numVu() + 2) % 3; else { etat.num = (etat.num + 2) % 3; garder("num", String(etat.num)); }
  construire(); majBoutons();
  toast(t("numeros") + " : " + t(["numAucun", "numAsm", "numTout"][numVu()]), 2500); };
$("bMes").onclick = () => { etat.mes = etat.mes === "d" ? false : "d"; etat.pts = []; carte(null); majBoutons(); dessiner(); };
$("bAng").onclick = () => { etat.mes = etat.mes === "a" ? false : "a"; etat.pts = []; carte(null); majBoutons(); dessiner(); };
$("bCtx").onclick = () => { etat.ctx = !etat.ctx; etat.iso = null; etat.masq = null; construire(); cadrer(); majBoutons(); };
$("bMurs").onclick = () => { etat.murs = !etat.murs; garder("murs", etat.murs ? "1" : "0"); construire(); majBoutons(); };
$("bFit").onclick = cadrer;
$("bTout").onclick = toutAfficher;
$("bScanner").onclick = scanner;
$("bFinScan").onclick = () => history.back();
$("bRetour").onclick = () => history.back();
$("bRetourR").onclick = () => history.back();
$("bReglages").onclick = () => montrer("ecranReglages", true);
if ($("bMaj")){                                           // (v1.0.79) le bouton « Mettre à jour l'application »
  $("bMaj").onclick = majChercher;
  if (!/^https?:$/.test(location.protocol)) $("bMaj").hidden = true;    // (page ouverte d'un fichier : il n'y a pas de site à qui demander une version)
}
$("bLangue").onclick = () => { LANGUE = LANGUE === "fr" ? "en" : "fr"; garder("langue", LANGUE); traduire(); afficherJobs(); };
$("sAuto").value = reglage("auto", "0"); $("sAuto").onchange = e => { garder("auto", e.target.value); menage(); };
$("sUnites").value = reglage("unites", "imp"); $("sUnites").onchange = e => garder("unites", e.target.value);

/* ================================================================ SUR PLACE : la job en grandeur réelle (réalité augmentée)
   (Jean-Julien 2026-12-23 : « Fait l'idée 9 » - avec le téléphone, on voit l'escalier en grandeur réelle dans la
   cage, avant de fabriquer.) WebXR « immersive-ar » (Chrome sur Android, ARCore) : la caméra derrière, la 3D de
   l'application par-dessus, à l'échelle 1:1. On vise le plancher et on touche pour poser ; 1 doigt déplace, 2 doigts
   tournent ; « Aligner » met la job parallèle à un vrai mur (2 touches au pied du mur) ; « Niveau » choisit la dalle
   du modèle qui est sous les pieds. Les dalles et les murs du modèle sont des repères transparents.
   Rien n'est envoyé : l'image de la caméra ne quitte pas le téléphone. */
(() => {
  const bouton = $("bRA"), racine = $("ra");
  if (!bouton || !racine || !gl) return;
  if (typeof claude !== "undefined" && !!claude.use) return;       // (dans Claude : pas de caméra ; le bouton reste caché)
  const msg = $("raMsg"), geste = $("raGeste");
  const S = {};                                   // l'état d'une séance
  bouton.hidden = false;
  if (navigator.xr && navigator.xr.isSessionSupported)
    navigator.xr.isSessionSupported("immersive-ar").then(v => { RA.ok = !!v; }).catch(() => { RA.ok = false; });
  else RA.ok = false;

  /* ---- petites mathématiques (matrices en colonnes, comme le reste de l'application) */
  function inv4(m){
    const a = m, o = new Array(16),
      b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5],
      b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12],
      b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!d) return null;
    d = 1 / d;
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d;
    o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d;
    o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d;
    o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d;
    o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  }
  const pt4 = (m, p) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15] || 1;
    return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w]; };
  const transl = p => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1];

  /* le modèle (mm, Z en haut, par rapport à O) -> le monde de la caméra (m, Y en haut) : le pivot du modèle arrive à
     S.pos, tourné de S.lacet autour de la verticale. X modèle -> (c, 0, -s) ; Y -> (-s, 0, -c) ; Z -> (0, 1, 0). */
  function matModele(){
    if (S.verif) return S.verif.M;
    const c = Math.cos(S.lacet), s = Math.sin(S.lacet), k = 0.001, p = S.pivot;
    const m = [c * k, 0, -s * k, 0, -s * k, 0, -c * k, 0, 0, k, 0, 0, 0, 0, 0, 1];
    m[12] = S.pos[0] - (m[0] * p[0] + m[4] * p[1] + m[8] * p[2]);
    m[13] = S.pos[1] - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2]);
    m[14] = S.pos[2] - (m[2] * p[0] + m[6] * p[1] + m[10] * p[2]);
    return m;
  }
  /* l'ancre (un point que le téléphone suit) a bougé depuis la pose : la pose bouge pareil */
  function suivreAncre(){
    if (!S.ancreM || !S.ancre0) return;
    const d = mul(S.ancreM, inv4(S.ancre0) || transl([0, 0, 0]));
    if (S.verif){ verifDeplacer(d); S.ancre0 = S.ancreM.slice(); return; }
    S.pos = pt4(d, S.pos);
    S.lacet += Math.atan2(d[8], d[0]);                // (la part de rotation autour de la verticale)
    if (!S.solCal) S.sol = S.pos[1];                    // (le plancher suit la job ; calibré, c'est la job qui suit le plancher)
    S.ancre0 = S.ancreM.slice();
  }

  /* ---- ce qu'on pose : le pivot (centre de l'acier en plan, niveau d'une dalle) et les niveaux du modèle */
  function mesurerModele(){
    let zmin = 1e18;
    for (const p of piecesL) for (const c of p.coins) if (c[2] < zmin) zmin = c[2];
    const zs = [];
    for (const d of betonsL) if (d.sorte === 0){ let z = -1e18; for (const c of d.coins) if (c[2] > z) z = c[2]; zs.push(Math.round(z)); }
    S.niveaux = [...new Set(zs)].sort((a, b) => a - b);
    if (zmin > 1e17) zmin = S.niveaux.length ? S.niveaux[0] : 0;
    S.iNiveau = 0;
    if (S.niveaux.length){                              // la dalle sur laquelle l'acier du bas est posé
      for (let i = 0; i < S.niveaux.length; i++) if (S.niveaux[i] <= zmin + 60) S.iNiveau = i;
      S.pivot = [sphere.c[0], sphere.c[1], S.niveaux[S.iNiveau]];
    } else S.pivot = [sphere.c[0], sphere.c[1], zmin];
  }

  /* ---- dessin */
  let viseur = null;
  function lotViseur(){
    if (viseur) return viseur;
    const p = [], n = [], N = 56, anneau = (r0, r1) => {
      for (let i = 0; i < N; i++){
        const a = i / N * 2 * Math.PI, b = (i + 1) / N * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        p.push(r0 * ca, 0, r0 * sa, r1 * ca, 0, r1 * sa, r1 * cb, 0, r1 * sb, r0 * ca, 0, r0 * sa, r1 * cb, 0, r1 * sb, r0 * cb, 0, r0 * sb);
        for (let k = 0; k < 6; k++) n.push(0, 1, 0);
      }
    };
    anneau(0.105, 0.14); anneau(0, 0.022);
    viseur = {p: tampon(p), n: tampon(n), nv: p.length / 3, col: [0.84, 0.48, 0.23], a: 0.96};
    return viseur;
  }
  function melange(on){
    if (on){ gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    else gl.disable(gl.BLEND);
  }
  function dessinerViseur(PV, pos, ech){
    const m = transl(pos); if (ech){ m[0] = m[10] = ech; }
    gl.disable(gl.DEPTH_TEST); melange(true);
    passe(mul(PV, m), [lotViseur()], [0, 1, 0], false);
    melange(false); gl.enable(gl.DEPTH_TEST);
  }
  function dessinerModele(PV, oeilMonde){
    if (S.verif) return dessinerVerif(PV, oeilMonde);
    const Mm = matModele(), M = mul(PV, Mm), inv = inv4(Mm);
    let L = [0.3, -0.5, 0.8];
    if (inv){                                           // l'éclairage vient de celui qui regarde (comme dans la visionneuse)
      const e = pt4(inv, oeilMonde), d = [e[0] - S.pivot[0], e[1] - S.pivot[1], e[2] - S.pivot[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      L = norm3([d[0], d[1], d[2] + 0.6 * l]);
    }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); melange(false);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    passe(M, lots, L, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    if (extras.length) passe(M, extras.filter(o => !o.entier), L, false);     // (les ancrages au sol : seulement ce qui dépasse - on ne verrait pas le reste en vrai)
    const tr = [];
    if (S.reperes && betons.length){                    // dalles et murs du modèle : des repères transparents
      for (const o of betons) tr.push(o.lignes ? Object.assign({}, o, {al: Math.min(o.al || 1, 0.5)}) : Object.assign({}, o, {a: Math.min(o.a, 0.20)}));
    }
    for (const o of fantomes) tr.push(o);
    if (tr.length){
      melange(true); gl.depthMask(false);
      passe(M, tr.filter(o => !o.lignes), L, false);
      passe(M, tr.filter(o => o.lignes), L, true);
      gl.depthMask(true); melange(false);
    }
  }

  /* ---- le plancher sous un point de l'écran (pour déplacer avec le doigt et pour « Aligner ») */
  function surPlancher(x, y){
    if (!S.vue || S.sol === null) return null;
    const W = racine.clientWidth || innerWidth, H = racine.clientHeight || innerHeight;
    const nx = x / W * 2 - 1, ny = 1 - y / H * 2;
    const a = pt4(S.vue.inv, [nx, ny, -1]), b = pt4(S.vue.inv, [nx, ny, 1]);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    if (d[1] > -1e-6) return null;                      // (on vise le ciel)
    const k = (S.sol - a[1]) / d[1];
    if (!(k > 0)) return null;
    const p = [a[0] + d[0] * k, S.sol, a[2] + d[2] * k];
    return Math.hypot(p[0] - S.vue.oeil[0], p[2] - S.vue.oeil[2]) < 40 ? p : null;
  }

  /* ---- CALIBRER LE SOL : le bas du téléphone posé par terre (Jean-Julien 2026-12-24 : « la fonction sur place a de la
     difficulté à bien identifier la hauteur du plancher ; dans le casque Meta Quest on doit prendre la manette et la mettre au
     sol pour bien calibrer les capteurs, pourrais-tu faire pareil ? »). Le téléphone n'a pas de manette : c'est LUI qu'on pose.
     Debout sur son bord du bas (sa caméra voit toujours la pièce, le suivi tient ; à plat elle serait bouchée), on le BASCULE
     d'avant en arrière : il tourne autour de son bord, qui ne bouge pas. Ce point fixe - le seul point du téléphone qui reste
     au même endroit dans toutes les positions - se trouve par moindres carrés (R_i·p + T_i = w), sans rien savoir du téléphone
     (la place de sa caméra, sa taille, son étui). Sa hauteur EST le plancher. Ensuite le viseur et la job restent à cette
     hauteur : le plancher n'a plus besoin d'être « vu » par le téléphone. */
  const CAL = {fen: [2.2, 1.6, 1.1], disp: 0.04, rms: 0.004, bord: 0.001};      // fenêtres (s) ; bascule mini ; écart maxi (m) ; le bord arrondi (m)
  function calPivot(E){                                 // E : [{R, T}] -> {p, w, a, rms, disp} : le point fixe (dans le téléphone ; dans le monde), l'axe (monde)
    const n = E.length, Rm = new Array(9).fill(0), Tm = [0, 0, 0];
    for (const e of E){ for (let k = 0; k < 9; k++) Rm[k] += e.R[k] / n; for (let k = 0; k < 3; k++) Tm[k] += e.T[k] / n; }
    const M = new Array(9).fill(0), g = [0, 0, 0];
    for (const e of E){
      const D = e.R.map((x, k) => x - Rm[k]), d = [e.T[0] - Tm[0], e.T[1] - Tm[1], e.T[2] - Tm[2]];
      for (let i = 0; i < 3; i++){
        for (let j = 0; j < 3; j++) M[i * 3 + j] += D[i] * D[j] + D[3 + i] * D[3 + j] + D[6 + i] * D[6 + j];
        g[i] += D[i] * d[0] + D[3 + i] * d[1] + D[6 + i] * d[2];
      }
    }
    const disp = (M[0] + M[4] + M[8]) / (2 * n);        // (0 : le téléphone n'a pas tourné ; 0,04 : ± 17° environ)
    // l'axe de la bascule, dans le téléphone : la direction que M écrase (le produit vectoriel de 2 de ses lignes)
    const cx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const L = [[M[0], M[1], M[2]], [M[3], M[4], M[5]], [M[6], M[7], M[8]]];
    let u = null, lu = 0;
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]){ const q = cx(L[i], L[j]), l = Math.hypot(q[0], q[1], q[2]); if (l > lu){ lu = l; u = q; } }
    if (!(lu > 1e-12)) return null;
    u = u.map(x => x / lu);
    // le point fixe est cherché en travers de l'axe (le long de l'axe, tous les points sont fixes)
    let e1 = cx(u, Math.abs(u[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]); const l1 = Math.hypot(e1[0], e1[1], e1[2]); e1 = e1.map(x => x / l1);
    const e2 = cx(u, e1), Mv = v => [pt(L[0], v), pt(L[1], v), pt(L[2], v)];
    const a11 = pt(e1, Mv(e1)), a12 = pt(e1, Mv(e2)), a22 = pt(e2, Mv(e2)), b1 = -pt(e1, g), b2 = -pt(e2, g), det = a11 * a22 - a12 * a12;
    if (!(Math.abs(det) > 1e-18)) return null;
    const x1 = (b1 * a22 - b2 * a12) / det, x2 = (a11 * b2 - a12 * b1) / det;
    const p = [e1[0] * x1 + e2[0] * x2, e1[1] * x1 + e2[1] * x2, e1[2] * x1 + e2[2] * x2];
    const fois = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
    const q = fois(Rm, p), w = [q[0] + Tm[0], q[1] + Tm[1], q[2] + Tm[2]];
    let s2 = 0; for (const e of E){ const x = fois(e.R, p); s2 += Math.pow(x[0] + e.T[0] - w[0], 2) + Math.pow(x[1] + e.T[1] - w[1], 2) + Math.pow(x[2] + e.T[2] - w[2], 2); }
    return {p, w, a: fois(E[n - 1].R, u), rms: Math.sqrt(s2 / n), disp};
  }
  function calEvaluer(tm){                              // -> le point fixe trouvé (ou rien encore) ; S.cal.prog : où en est la bascule (0 à 1)
    const c = S.cal; let prog = 0, bon = null;
    for (const dur of CAL.fen){
      const E = c.E.filter(e => e.t >= tm - dur * 1000);
      if (E.length < 12 || E[E.length - 1].t - E[0].t < dur * 800) continue;
      const f = calPivot(E); if (!f) continue;
      const lp = Math.hypot(f.p[0], f.p[1], f.p[2]), haut = E.reduce((t0, e) => t0 + e.T[1], 0) / E.length - f.w[1];
      // un bord de téléphone posé au sol : à 1,5 - 25 cm de la caméra, sous elle, couché (axe horizontal), plus bas que là où on tenait le téléphone
      if (lp < 0.015 || lp > 0.25 || haut < 0.01 || Math.abs(f.a[1]) > 0.35 || f.w[1] > S.yHaut - 0.3) continue;
      if (f.rms <= 2 * CAL.rms) prog = Math.max(prog, Math.min(1, f.disp / CAL.disp));
      if (!bon && f.rms <= CAL.rms && f.disp >= CAL.disp) bon = f;
    }
    c.prog = prog;
    return bon;
  }
  function calFinir(f, tm){
    const y = f.w[1] - CAL.bord, avant = S.pose ? S.pos[1] : null;
    S.solCal = {y, pt: [f.w[0], y, f.w[2]], p: f.p, rms: f.rms}; S.sol = y; S.veutAncreSol = true;
    if (S.ancreSol && S.ancreSol.delete) try { S.ancreSol.delete(); } catch (err) { /* rien */ }
    S.ancreSol = null;
    let txt = t("raSolFait");
    if (S.pose){ S.pos[1] = y; S.veutAncre = true; const d = Math.round((y - avant) * 100); if (d) txt = t("raSolBouge")(d); }
    S.info = txt; S.infoFin = tm + 6000;
    S.cal.etat = "fait"; S.cal.fin = tm + 700; S.cal.prog = 1;      // (la carte s'efface vite : c'est le plancher qu'on regarde - voir « LE SOL S'ALLUME »)
    S.fx = {t0: tm, c: [f.w[0], y, f.w[2]], lacet: Math.atan2(f.a[2], f.a[0])};
    $("raCal").classList.add("fait"); $("raCalJauge").style.width = "100%";
    vibrer([40, 70, 40, 70, 120]); majUI();
  }
  function calImage(pose, tm){                          // une image de plus pendant qu'on calibre
    const c = S.cal, m = pose.transform.matrix;
    if (c.etat === "fait"){ if (tm > c.fin){ S.cal = null; majUI(); } return; }
    c.E.push({t: tm, R: [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]], T: [m[12], m[13], m[14]]});
    while (c.E.length && c.E[0].t < tm - 2400) c.E.shift();
    const f = calEvaluer(tm);
    $("raCalJauge").style.width = Math.round(c.prog * 100) + "%";
    if (f) calFinir(f, tm);
  }

  /* ---- LE SOL S'ALLUME (v1.0.74). Jean-Julien 2026-12-24 : « dans le Meta Quest, il y a une belle animation quand on scanne le
     plancher, j'aimerais faire une animation spéciale aussi, propose-m'en 6 » ; son choix parmi les 6 filmées : « Animation 5 »,
     LE MAILLAGE. Dès que le sol est calibré, un maillage de triangles (34 cm de côté, la couleur de l'application) s'allume sur le
     vrai plancher à partir du point où le téléphone était posé : chaque triangle jette un éclat quand la vague l'atteint (elle
     avance de 1,9 m par seconde), ses traits restent allumés, quelques triangles scintillent encore, puis tout s'éteint en douceur.
     6 secondes en tout, jusqu'à 6 m autour. Un grand carré couché sur le plancher calibré ; le motif est calculé point par point
     dans la carte graphique (aucune image à charger). UNE SEULE animation dans le code : les 5 autres propositions n'y sont pas. */
  let pgFx = null, fxQuad = null;
  function progFx(){
    if (pgFx) return pgFx;
    const der = !!gl.getExtension("OES_standard_derivatives");      // (la taille d'un pixel sur le plancher : pour des traits nets de près comme de loin)
    const vs = `attribute vec3 p;uniform mat4 M;uniform vec2 cs;varying vec2 vp;void main(){vp=vec2(cs.x*p.x+cs.y*p.z,-cs.y*p.x+cs.x*p.z);gl_Position=M*vec4(p,1.);}`;
    const fs = (der ? "#extension GL_OES_standard_derivatives : enable\n" : "") + `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float t;uniform float fin;varying vec2 vp;
const vec3 CU=vec3(.914,.541,.259);const vec3 CH=vec3(1.,.93,.80);
float sq(float x){return x*x;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
` + (der ? "float pixel(){return length(fwidth(vp))*.75;}" : "float pixel(){return .004+.004*length(vp);}") + `
float trait(float d,float w,float px){float v=clamp(2.2*w/max(px,1e-5),.22,1.);w=min(w,px*3.);return (1.-smoothstep(w,w+px*1.3,d))*v;}
void main(){
  float px=pixel();float r=length(vp);
  float loin=1.-smoothstep(4.2,6.6,r);
  float pouls=exp(-sq((r-mod(t*1.9,6.4))/.32));
  float g=.34;
  vec2 sk=vec2(vp.x-vp.y*.57735027,vp.y*1.15470054)/g;
  vec2 id=floor(sk);vec2 f=fract(sk);
  float haut=step(1.,f.x+f.y);
  vec2 ctr=id+(haut>.5?vec2(.6667):vec2(.3333));
  vec2 cw=vec2(ctr.x*g+ctr.y*g*.5,ctr.y*g*.8660254);
  float h=hash(id*2.+haut);
  float dt=t-(length(cw)/1.9+h*.3);
  float e=min(min(f.x,f.y),abs(f.x+f.y-1.))*g*.8660254;
  float ligne=trait(e,.003,px);
  float eclat=dt>0.?exp(-dt*2.4):0.;
  float re=exp(-sq(fract(t*.45+h)*2.2-.3)/.02)*.30*step(1.,dt);
  float al=step(0.,dt)*(ligne*.75*(.8+.4*pouls)+eclat*(.5+.3*h)+re+.05);
  vec3 col=mix(CU,CH,clamp(eclat*(.4+.6*h)+re,0.,1.));
  gl_FragColor=vec4(col,clamp(al,0.,1.)*loin*fin);
}`;
    pgFx = prog(vs, fs);
    return pgFx;
  }
  const FX_S = 6.1;                                       // (la durée de l'animation, en secondes)
  function dessinerFx(PV){
    const e = S.fx, t = (performance.now() - e.t0) / 1000;
    if (t > FX_S){ S.fx = null; return; }
    const pg = progFx();
    if (!fxQuad){ const R = 9; fxQuad = tampon([-R, 0, -R, R, 0, -R, R, 0, R, -R, 0, -R, R, 0, R, -R, 0, R]); }
    const M = mul(PV, transl([e.c[0], S.sol !== null ? S.sol : e.c[1], e.c[2]]));      // (sur le plancher calibré, même si son ancre le corrige)
    gl.useProgram(pg); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); melange(true);
    gl.uniformMatrix4fv(gl.getUniformLocation(pg, "M"), false, M);
    gl.uniform1f(gl.getUniformLocation(pg, "t"), t);
    gl.uniform2f(gl.getUniformLocation(pg, "cs"), Math.cos(e.lacet), Math.sin(e.lacet));
    gl.uniform1f(gl.getUniformLocation(pg, "fin"), 1 - Math.min(1, Math.max(0, (t - 4.6) / 1.4)));      // (la dernière seconde et demie : ça s'éteint)
    attrib(pg, "p", fxQuad); gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true); melange(false); gl.enable(gl.DEPTH_TEST);
  }

  /* ---- messages et boutons */
  function dire(cle, brut){ const x = brut || t(cle); if (msg.textContent !== x){ msg.textContent = x; msg.classList.remove("neuf"); void msg.offsetWidth; msg.classList.add("neuf"); } }
  function majUI(){
    const pose = !!S.pose, vf = !!S.verif, cal = !!S.cal;      // (on calibre le sol : aucun outil sous les doigts)
    $("raReposer").hidden = !pose || cal; $("raAligner").hidden = !pose || vf || cal;
    $("raMurs").hidden = !(pose && S.aDesReperes) || vf || cal;
    $("raNiveau").hidden = !(pose && S.niveaux.length > 1) || vf || cal;
    $("raSol").hidden = vf; $("raSol").classList.toggle("on", cal); $("raSol").classList.toggle("ok", !cal && !!S.solCal);
    $("raSolT").textContent = t(!cal && S.solCal ? "raSolOk" : "raSol");
    $("raCal").hidden = !cal;
    verifUI();
    $("raMurs").classList.toggle("on", !!S.reperes);
    $("raAligner").classList.toggle("on", !!S.aligner);
    if (S.niveaux.length > 1) $("raNiveauT").textContent = t("raNiveau") + " " + (S.iNiveau + 1) + "/" + S.niveaux.length;
  }
  function majMessage(){
    if (S.erreur) return dire(null, "⚠ " + S.erreur);
    if (S.verif && !S.camVue) return dire(S.verif.sansCam ? "vAutoPasCam" : "vCamDebut");      // (v1.0.81 : la caméra s'ouvre - pas « Repère perdu »)
    if (S.perdu) return dire("raPerdu");
    if (S.verif) return verifMessage();
    if (S.cal && S.cal.etat !== "fait") return dire(S.cal.prog > 0.08 ? "raSolBascule" : "raSolPoser");
    if (S.info && performance.now() < S.infoFin) return dire(null, S.info);
    if (S.aligner) return dire(S.aligner.length ? "raAligner2" : "raAligner1");
    if (S.pose) return dire("raPlace");
    dire(S.reticule ? "raPoser" : "raCherche");
  }

  /* ---- gestes */
  function poser(){
    if (!S.reticule) return;
    S.info = null;
    if (S.ancre && S.ancre.delete) try { S.ancre.delete(); } catch (err) { /* rien */ }      // (l'ancre de la pose d'avant ne sert plus)
    S.pos = S.reticule.slice(); S.sol = S.pos[1];
    if (S.lacet === null){                              // tournée pour que le Y+ du modèle s'éloigne de celui qui regarde
      const f = S.vue ? S.vue.avant : [0, 0, -1];
      S.lacet = Math.atan2(-f[0], -f[2]);
    }
    S.pose = true; S.aligner = null; S.ancre = null; S.ancre0 = S.ancreM = null; S.veutAncre = true;
    vibrer(14); majUI();
  }
  function toucher(x, y){
    if (S.aligner){
      const p = surPlancher(x, y); if (!p) return;
      S.aligner.push(p);
      if (S.aligner.length >= 2){
        const [a, b] = S.aligner; S.aligner = null;
        if (Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.15){
          // la direction du mur, et l'axe X du modèle ((c, 0, -s) à un quart de tour près) : le plus petit angle qui les met parallèles
          const mur = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
          let d = mur - S.lacet; const q = Math.PI / 2;
          d -= Math.round(d / q) * q;
          S.lacet += d; S.veutAncre = true;
        }
      }
      majUI(); return;
    }
    if (!S.pose) poser();
  }
  const pts = new Map(); let tape = null;
  geste.addEventListener("pointerdown", e => {
    if (S.verif) return verifBas(e);
    if (S.cal) return;                                  // (on tient le téléphone par ses côtés : un doigt sur l'écran ne pose ni ne déplace rien)
    try { geste.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
    pts.set(e.pointerId, {x: e.clientX, y: e.clientY, ax: e.clientX, ay: e.clientY});
    tape = pts.size === 1 ? {x: e.clientX, y: e.clientY, bouge: false} : null;
  });
  geste.addEventListener("pointermove", e => {
    if (S.verif) return verifBouge(e);
    const d = pts.get(e.pointerId); if (!d) return;
    d.x = e.clientX; d.y = e.clientY;
    if (tape && Math.hypot(e.clientX - tape.x, e.clientY - tape.y) > 9) tape.bouge = true;
    if (!S.pose || S.aligner || (tape && !tape.bouge)) return;      // (pas encore un glissement : rien n'est perdu, on part du point touché)
    const P = [...pts.values()], av = P.map(p => ({x: p.ax, y: p.ay}));
    for (const p of P){ p.ax = p.x; p.ay = p.y; }
    const cg = L => [L.reduce((s, p) => s + p.x, 0) / L.length, L.reduce((s, p) => s + p.y, 0) / L.length];
    const c0 = cg(av), c1 = cg(P), a = surPlancher(c0[0], c0[1]), b = surPlancher(c1[0], c1[1]);
    suivreAncre();
    if (a && b){ S.pos[0] += b[0] - a[0]; S.pos[2] += b[2] - a[2]; }
    if (P.length >= 2 && av.length >= 2){                // 2 doigts : tourner (sens de l'écran, vu de dessus)
      let da = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x) - Math.atan2(av[1].y - av[0].y, av[1].x - av[0].x);
      while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      S.lacet -= da;
    }
    S.bouge = true;
  });
  const lever = e => {
    if (S.verif) return verifLeve(e, false);
    const seul = pts.size === 1; pts.delete(e.pointerId);
    if (seul && tape && !tape.bouge) toucher(tape.x, tape.y);      // (toucher = lever le doigt sans avoir glissé, vite ou lentement)
    if (!pts.size && S.bouge){ S.bouge = false; S.veutAncre = true; }
    tape = null;
  };
  geste.addEventListener("pointerup", lever);
  geste.addEventListener("pointercancel", e => { if (S.verif) return verifLeve(e, true); pts.delete(e.pointerId); tape = null; });
  racine.addEventListener("beforexrselect", e => e.preventDefault());       // (les touches vont aux boutons et aux gestes, pas à « select »)
  $("raReposer").onclick = () => { if (S.verif){ if (S.vue) autoDebut(S.verif); return; } S.pose = false; S.aligner = null; S.info = null; majUI(); };
  $("raAligner").onclick = () => { S.aligner = S.aligner ? null : []; S.info = null; majUI(); };
  $("raMurs").onclick = () => { S.reperes = !S.reperes; majUI(); };
  $("raNiveau").onclick = () => { S.iNiveau = (S.iNiveau + 1) % S.niveaux.length; S.pivot[2] = S.niveaux[S.iNiveau]; majUI(); };
  $("raFin").onclick = () => { if (RA.session) RA.session.end().catch(() => {}); };
  $("raSol").onclick = () => {
    if (S.verif || !RA.session) return;
    if (S.cal){ S.cal = null; majUI(); return; }          // (2e appui : on annule)
    S.cal = {E: [], etat: "attente", prog: 0, fin: 0}; S.aligner = null; S.info = null; pts.clear(); tape = null;
    $("raCal").classList.remove("fait"); $("raCalJauge").style.width = "0%"; majUI();
  };
  $("raCalAnnuler").onclick = () => { S.cal = null; majUI(); };

  /* ---- une image */
  function image(temps, frame){
    const s = RA.session; if (!s) return;
    s.requestAnimationFrame(image);
    try {
      const couche = s.renderState.baseLayer, pose = frame.getViewerPose(S.repere);
      gl.bindFramebuffer(gl.FRAMEBUFFER, couche.framebuffer);
      gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      S.perdu = !pose;
      if (pose){
        const tm = performance.now(), vm = pose.transform.matrix;
        if (vm[13] > S.yHaut) S.yHaut = vm[13];            // (le plus haut où on a tenu le téléphone)
        if (S.cal && !S.verif) calImage(pose, tm);
        const res = S.source && !S.solCal ? frame.getHitTestResults(S.source) : [];
        S.reticule = null;
        if (res.length){ const hp = res[0].getPose(S.repere); if (hp){ const q = hp.transform.position; S.reticule = [q.x, q.y, q.z]; S.dernierHit = res[0]; } }
        if (S.pose && S.veutAncre && !S.ancreEnCours){   // un point suivi par le téléphone, là où la job est posée
          S.veutAncre = false;
          let pr = null;
          try {
            if (frame.createAnchor && typeof XRRigidTransform !== "undefined")
              pr = frame.createAnchor(new XRRigidTransform({x: S.pos[0], y: S.pos[1], z: S.pos[2], w: 1}), S.repere);
          } catch (err) { pr = null; }
          if (pr && pr.then){
            S.ancreEnCours = true;
            pr.then(a => { S.ancreEnCours = false; if (!RA.session) return; if (S.ancre && S.ancre.delete) try { S.ancre.delete(); } catch (err) { /* rien */ } S.ancre = a; S.ancre0 = S.ancreM = null; })
              .catch(() => { S.ancreEnCours = false; });
          }
        }
        if (S.solCal && S.veutAncreSol && !S.ancreSolEnCours){     // un point suivi par le téléphone, là où on a calibré le sol
          S.veutAncreSol = false;
          let pr = null;
          try {
            if (frame.createAnchor && typeof XRRigidTransform !== "undefined")
              pr = frame.createAnchor(new XRRigidTransform({x: S.solCal.pt[0], y: S.solCal.pt[1], z: S.solCal.pt[2], w: 1}), S.repere);
          } catch (err) { pr = null; }
          if (pr && pr.then){
            S.ancreSolEnCours = true;
            pr.then(a => { S.ancreSolEnCours = false; if (!RA.session || !S.solCal) return; S.ancreSol = a; }).catch(() => { S.ancreSolEnCours = false; });
          }
        }
        if (S.ancreSol && S.solCal){
          let ap = null;
          try { if (!frame.trackedAnchors || frame.trackedAnchors.has(S.ancreSol)) ap = frame.getPose(S.ancreSol.anchorSpace, S.repere); } catch (err) { ap = null; }
          if (ap) S.solCal.y = ap.transform.matrix[13];
        }
        if (S.ancre && !pts.size){
          let ap = null;
          try { if (!frame.trackedAnchors || frame.trackedAnchors.has(S.ancre)) ap = frame.getPose(S.ancre.anchorSpace, S.repere); } catch (err) { ap = null; }
          if (ap){ S.ancreM = Array.from(ap.transform.matrix); if (!S.ancre0) S.ancre0 = S.ancreM.slice(); else suivreAncre(); }
        }
        for (const v of pose.views){
          const vp = couche.getViewport(v); if (!vp) continue;
          gl.viewport(vp.x, vp.y, vp.width, vp.height);
          const cam = v.transform.matrix, PV = mul(v.projectionMatrix, v.transform.inverse.matrix);
          S.vue = {inv: inv4(PV), oeil: [cam[12], cam[13], cam[14]], avant: [-cam[8], -cam[9], -cam[10]], PV, fy: v.projectionMatrix[5], P: v.projectionMatrix, Rc: [cam[0], cam[4], cam[8], cam[1], cam[5], cam[9], cam[2], cam[6], cam[10]]}; S.vpL = vp.width; S.vpH = vp.height;
          S.cssW = racine.clientWidth || innerWidth; S.cssH = racine.clientHeight || innerHeight; S.couche = couche;
          if (S.solCal && !S.verif){                     // LE SOL CALIBRÉ : la job y reste, et le viseur est là où on vise sur ce plancher (rien à « trouver »)
            S.sol = S.solCal.y; if (S.pose) S.pos[1] = S.sol;
            const q = surPlancher((racine.clientWidth || innerWidth) / 2, (racine.clientHeight || innerHeight) / 2);
            S.reticule = q && Math.hypot(q[0] - S.vue.oeil[0], q[2] - S.vue.oeil[2]) < 15 ? q : null;
          }
          if (S.verif){                                  // l'image de la caméra (loupe, photo du verdict), si le téléphone la donne
            S.camTex = null;
            S.camDispo = !!(S.liaison && v.camera);
            try { if (S.camDispo) S.camTex = S.liaison.getCameraImage(v.camera); } catch (err) { S.camTex = null; }
            if (S.camTex) S.camVue = true;
            if (!S.pose) autoDebut(S.verif);
            autoImage(S.verif, vp, tm);                   // (le placement automatique : avant de dessiner)
          }
          if (S.fx && !S.verif) dessinerFx(PV);           // (le sol qui s'allume : sous la job, jamais dans « Vérifier »)
          if (S.pose) dessinerModele(PV, S.vue.oeil);
          if (S.verif){ verifPhoto(PV, vp); }
          else if (S.reticule && !S.cal) dessinerViseur(PV, S.reticule);
          if (S.aligner && S.aligner.length) dessinerViseur(PV, S.aligner[0], 0.55);
        }
      }
      S.erreur = null;
    } catch (err) { S.erreur = String(err && err.message || err); }
    majMessage();
  }

  /* ================================================================ (v1.0.81) « SUR PLACE » SUR UN IPHONE
     Jean-Julien 2026-12-26 12:07 (photo d'un iPhone : « La réalité augmentée n'est pas disponible sur ce téléphone ») : « Arrange ça aussi ».
     Safari n'a pas la réalité augmentée des pages web (WebXR). Apple a la sienne : on lui donne un modèle 3D (un fichier USDZ), elle le pose au sol.
     LA RÈGLE, pour toutes les jobs : sur un iPhone ou un iPad, « Sur place » fabrique ce modèle DANS le téléphone (rien d'envoyé) et l'ouvre en grandeur
     réelle (allowsContentScaling=0 : on ne peut pas le rapetisser). Mêmes pièces, mêmes couleurs, mêmes boulons que sur Android ; ce qui est isolé ou masqué
     le reste ; le plancher est la dalle où l'acier du bas est posé (mesurerModele). Pas les dalles ni les murs : ils cacheraient les vrais.
     « Vérifier » lit l'image de la caméra : Safari ne le permet pas. On le dit, sans dire que « Sur place » manque aussi. */
  const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const vueApple = () => { const a = document.createElement("a"); return APPLE && ((a.relList && a.relList.supports && a.relList.supports("ar")) || /CriOS|EdgiOS|FxiOS/.test(navigator.userAgent)); };
  function crcDe(b){ let c = -1; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
  const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  function zipUsdz(nom, d){                              // un USDZ : un zip SANS compression, dont le contenu commence à un multiple de 64 octets
    const n = new TextEncoder().encode(nom), extra = (64 - (30 + n.length + 4) % 64) % 64 + 4, crc = crcDe(d), o0 = 30 + n.length + extra, B = new Uint8Array(o0 + d.length + 46 + n.length + 22), V = new DataView(B.buffer);
    const tete = p => { V.setUint16(p, 20, true); V.setUint16(p + 6, 0, true); V.setUint16(p + 8, 0x21, true); V.setUint32(p + 10, crc, true); V.setUint32(p + 14, d.length, true); V.setUint32(p + 18, d.length, true); V.setUint16(p + 22, n.length, true); };
    V.setUint32(0, 0x04034b50, true); tete(4); V.setUint16(28, extra, true); B.set(n, 30); V.setUint16(30 + n.length, 0x1986, true); V.setUint16(32 + n.length, extra - 4, true); B.set(d, o0);
    const c = o0 + d.length; V.setUint32(c, 0x02014b50, true); V.setUint16(c + 4, 20, true); tete(c + 6); B.set(n, c + 46);
    const f = c + 46 + n.length; V.setUint32(f, 0x06054b50, true); V.setUint16(f + 8, 1, true); V.setUint16(f + 10, 1, true); V.setUint32(f + 12, 46 + n.length, true); V.setUint32(f + 16, c, true);
    return B;
  }
  function modeleUsd(){                                  // le modèle affiché, en texte USD : en mètres, la hauteur en Y, l'origine au plancher
    mesurerModele();
    const G = new Map(), base = piecesL.length ? piecesL[0].J : VUE, P = S.pivot, ajout = (cle, col, p, n) => { let g = G.get(cle); if (!g) G.set(cle, g = {col, p: [], n: []}); for (let i = 0; i < p.length; i++){ g.p.push(p[i]); g.n.push(n[i]); } };
    for (const q of piecesL){ const out = {p: [], n: []}, c = PAL[q.J.A.indexOf(q.nom) % PAL.length]; for (const it of q.its) solide(q.J, it, null, O, out); ajout(c.join(), c, out.p, out.n); }
    if (base.H && !etat.iso){                             // (les boulons et ce qui dépasse des ancrages : comme « Sur place » sur Android)
      let mn = [1e18, 1e18, 1e18], mx = [-1e18, -1e18, -1e18]; for (const q of piecesL) for (const c of q.coins) for (let i = 0; i < 3; i++){ mn[i] = Math.min(mn[i], c[i]); mx[i] = Math.max(mx[i], c[i]); }
      geoGardee = []; const L = quincaillerie(base, O, VUE.a || etat.asm ? [mn, mx] : null), src = geoGardee; geoGardee = null;
      L.forEach((l, i) => { if (!l.entier) ajout("q" + l.col.join(), l.col, src[i].p, src[i].n); }); libererLots(L);
    }
    const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4), T = ['#usda 1.0\n(\n    defaultPrim = "SMJ"\n    metersPerUnit = 1\n    upAxis = "Y"\n)\n\ndef Xform "SMJ" (\n    kind = "component"\n)\n{\n    token preliminary:anchoring:type = "plane"\n    token preliminary:planeAnchoring:alignment = "horizontal"\n'];
    let k = 0;
    for (const g of G.values()) if (g.p.length){
      const nv = g.p.length / 3, pt = new Array(nv), no = new Array(nv), id = new Array(nv), nf = new Array(nv / 3).fill(3), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (let i = 0; i < nv; i++){ const X = [(g.p[i * 3] - P[0]) / 1000, (g.p[i * 3 + 2] - P[2]) / 1000, (P[1] - g.p[i * 3 + 1]) / 1000]; for (let a = 0; a < 3; a++){ mn[a] = Math.min(mn[a], X[a]); mx[a] = Math.max(mx[a], X[a]); }
        pt[i] = "(" + X[0].toFixed(4) + "," + X[1].toFixed(4) + "," + X[2].toFixed(4) + ")"; no[i] = "(" + (+g.n[i * 3].toFixed(3)) + "," + (+g.n[i * 3 + 2].toFixed(3)) + "," + (+(-g.n[i * 3 + 1]).toFixed(3)) + ")"; id[i] = i; }
      T.push('    def Mesh "m' + k + '" (\n        prepend apiSchemas = ["MaterialBindingAPI"]\n    )\n    {\n        uniform bool doubleSided = 1\n        uniform token subdivisionScheme = "none"\n        float3[] extent = [(' + mn.map(x => x.toFixed(4)).join(",") + "),(" + mx.map(x => x.toFixed(4)).join(",") + ')]\n        int[] faceVertexCounts = [' + nf.join(",") + "]\n        int[] faceVertexIndices = [" + id.join(",") + "]\n        point3f[] points = [" + pt.join(",") + "]\n        normal3f[] normals = [" + no.join(",") + '] (\n            interpolation = "vertex"\n        )\n        rel material:binding = </SMJ/c' + k + '>\n    }\n'
        + '    def Material "c' + k + '"\n    {\n        token outputs:surface.connect = </SMJ/c' + k + '/s.outputs:surface>\n        def Shader "s"\n        {\n            uniform token info:id = "UsdPreviewSurface"\n            color3f inputs:diffuseColor = (' + g.col.map(c => lin(c).toFixed(4)).join(",") + ')\n            float inputs:roughness = 0.65\n            float inputs:metallic = 0\n            token outputs:surface\n        }\n    }\n');
      k++;
    }
    T.push("}\n"); return k ? T : null;
  }
  RA.usdz = () => { const T = modeleUsd(); if (!T) return null; return zipUsdz("smj.usda", new TextEncoder().encode(T.join(""))); };
  function ouvrirApple(){
    if (!piecesL.length) return;
    let B = null; try { B = RA.usdz(); } catch (err) { toast(t("raRefus"), 7000); return; }
    if (!B) return;
    if (RA.urlApple) URL.revokeObjectURL(RA.urlApple);
    RA.urlApple = URL.createObjectURL(new Blob([B], {type: "model/vnd.usdz+zip"}));
    const a = document.createElement("a"), im = document.createElement("img"); a.rel = "ar"; a.download = "SMJ.usdz"; a.href = RA.urlApple + "#allowsContentScaling=0"; a.append(im); a.style.display = "none";      // (Apple veut une image dans le lien)
    document.body.append(a); a.click(); setTimeout(() => a.remove(), 1000);
  }

  /* ---- ouvrir, fermer */
  function fermer(){
    const murs = S.mursAvant, vf = S.verif, fini = S.fini;
    S.verif = null; S.fini = null; S.liaison = null; S.camTex = null; S.fx = null;
    if (vf) verifFermer(vf);
    RA.session = null; racine.hidden = true; pts.clear();
    clearTimeout(RA.tDebut); pied.classList.remove("debut");
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (murs !== undefined && murs !== etat.murs){ etat.murs = murs; construire(); }
    taille(); dessiner();
    if (fini) verifResultat(fini);
  }
  async function ouvrir(repere){                       // repere : la pièce repère (« Vérifier ») ; rien : « Sur place »
    if (RA.session) return;
    if ((!RA.ok || !navigator.xr) && !repere && vueApple()) return ouvrirApple();
    if (!RA.ok || !navigator.xr){ toast(t(APPLE ? (repere ? "vPasApple" : "raPasApple") : "raPas"), 7000); return; }
    if (!piecesL.length && !betonsL.length) return;
    let s = null;
    try {
      s = await navigator.xr.requestSession("immersive-ar", {requiredFeatures: ["hit-test"], optionalFeatures: repere ? ["dom-overlay", "anchors", "camera-access"] : ["dom-overlay", "anchors"], domOverlay: {root: racine}});
    } catch (err) { toast(t(err && err.name === "NotSupportedError" ? "raPas" : "raRefus"), 7000); return; }
    try {
      for (const k of Object.keys(S)) delete S[k];
      Object.assign(S, {fx: null, pose: false, lacet: null, pos: [0, 0, 0], sol: null, reticule: null, aligner: null, reperes: true, niveaux: [], iNiveau: 0, vue: null, ancre: null, erreur: null, perdu: false, cal: null, solCal: null, ancreSol: null, info: null, infoFin: 0, yHaut: -1e9});
      S.mursAvant = etat.murs;
      if (!repere && !etat.murs && VUE && ((JOB || VUE).B || []).some(b => b[11] === 1)){ etat.murs = true; construire(); }   // les murs du modèle : des repères
      mesurerModele();
      if (repere){
        S.verif = verifCreer(repere); autoPreparer(S.verif); S.camSens = reglage("camSens", "0") === "1";
        try { S.liaison = typeof XRWebGLBinding !== "undefined" ? new XRWebGLBinding(s, gl) : null; } catch (err) { S.liaison = null; }
        if (S.liaison && !S.liaison.getCameraImage) S.liaison = null;
      }
      S.aDesReperes = betons.length > 0;
      if (gl.makeXRCompatible) await gl.makeXRCompatible();
      s.updateRenderState({baseLayer: new XRWebGLLayer(s, gl)});
      S.repere = await s.requestReferenceSpace("local");
      const viseurEspace = await s.requestReferenceSpace("viewer");
      S.source = await s.requestHitTestSource({space: viseurEspace});
      s.addEventListener("end", fermer);
      s.addEventListener("select", () => { if (!s.domOverlayState) { if (!S.pose && !S.cal) poser(); } });   // (sans boutons à l'écran : toucher pose)
      RA.session = s;
      $("raTitre").textContent = repere ? t("vBouton") + " · " + S.verif.nom : t("raBouton");
      racine.hidden = false;
      racine.classList.toggle("sousBarre", (racine.clientHeight || innerHeight) >= (screen.height || 1e9) - 2);      // (v1.0.80 : la séance occupe tout l'écran - la barre du téléphone est dessinée par-dessus : voir style.css)
      majUI(); majMessage();
      /* (v1.0.76) Jean-Julien 2026-12-24 (vidéo) : pendant les 9 premières secondes, le message de Chrome (« Faites glisser l'écran… pour
         quitter le mode Plein écran ») couvre les boutons du bas. On ne peut pas l'enlever : les boutons se tiennent au-dessus, le temps qu'il parte. */
      clearTimeout(RA.tDebut); pied.classList.toggle("debut", !!repere); if (repere) RA.tDebut = setTimeout(() => { if (RA.session && S.verif){ S.debutFini = true; verifUI(); } }, 9500);
      s.requestAnimationFrame(image);
    } catch (err) {
      try { await s.end(); } catch (e2) { /* rien */ }
      RA.session = null; racine.hidden = true;
      toast(t("raPas") + " (" + (err && err.message || err) + ")", 9000);
    }
  }
  bouton.onclick = () => ouvrir(null);

  /* ================================================================ VÉRIFIER : l'assemblage posé sur la vraie pièce
     (Jean-Julien 2026-12-23 : « je veux que les assembleurs puissent vérifier les assemblages avec la réalité
     augmentée » ; « téléphone seulement et pas de QR code comme repère » ; « le plus précis possible » ; « je choisis
     la pièce repère et l'assemblage se place automatiquement avec la pièce réelle que je peux indiquer sur le
     téléphone ».)
     On touche la PIÈCE REPÈRE sur le modèle. Dans la caméra, elle flotte devant soi avec un point orange à chaque
     coin : on glisse chaque point sur le même coin de la vraie pièce. Chaque coin montré est un RAYON dans l'espace
     (de l'œil du téléphone vers le coin) ; l'assemblage se place là où les coins de la pièce repère tombent sur
     leurs rayons (moindres carrés, toutes les vues ensemble). Plus on montre de coins, et de plus d'endroits, plus
     c'est juste : la précision estimée est affichée en millimètres. Aucun code à coller, rien d'envoyé. */
  const KM = 0.001;
  const DEUX = 0.30;                                    // « deux endroits » : la pièce repère les voit sous 17° au moins
  const rot3 = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
  const mul3 = (A, B) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
  function expRot(w){                                   // rotation d'axe w, d'angle |w| (Rodrigues)
    const th = Math.hypot(w[0], w[1], w[2]); if (th < 1e-12) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const x = w[0] / th, y = w[1] / th, z = w[2] / th, c = Math.cos(th), s = Math.sin(th), C = 1 - c;
    return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, y * x * C + z * s, c + y * y * C, y * z * C - x * s, z * x * C - y * s, z * y * C + x * s, c + z * z * C];
  }
  function inverse6(H){                                 // inverse d'une matrice 6 x 6 (Gauss-Jordan, pivot partiel) ou null
    const n = 6, a = []; for (let i = 0; i < n; i++){ a.push(new Array(2 * n).fill(0)); for (let j = 0; j < n; j++) a[i][j] = H[i * n + j]; a[i][n + i] = 1; }
    for (let c = 0; c < n; c++){
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      if (Math.abs(a[p][c]) < 1e-14) return null;
      [a[c], a[p]] = [a[p], a[c]];
      const d = a[c][c]; for (let j = 0; j < 2 * n; j++) a[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c){ const f = a[r][c]; if (f) for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j]; }
    }
    const o = new Array(36); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o[i * n + j] = a[i][n + j]; return o;
  }
  /* écart d'un coin à son rayon, et les équations normales (pondérées) de la pose : X = R·P + T, R <- exp(w)·R */
  function equations(obs, R, T, avecH){
    const H = avecH ? new Array(36).fill(0) : null, g = avecH ? new Array(6).fill(0) : null;
    let cout = 0, e2 = 0, devant = true;
    for (const o of obs){
      const X = rot3(R, o.P), q = [X[0] + T[0] - o.o[0], X[1] + T[1] - o.o[1], X[2] + T[2] - o.o[2]];
      const k = q[0] * o.d[0] + q[1] * o.d[1] + q[2] * o.d[2];
      if (k < 0.05) devant = false;
      const e = [q[0] - k * o.d[0], q[1] - k * o.d[1], q[2] - k * o.d[2]];
      const sg = Math.max(0.0007, o.sa * Math.max(k, 0.2)), w = 1 / (sg * sg), ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      cout += ee * w; e2 += ee;
      if (!avecH) continue;
      const C = [[0, -X[2], X[1]], [X[2], 0, -X[0]], [-X[1], X[0], 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]];
      for (const c of C){ const s = c[0] * o.d[0] + c[1] * o.d[1] + c[2] * o.d[2]; c[0] -= s * o.d[0]; c[1] -= s * o.d[1]; c[2] -= s * o.d[2]; }
      for (let i = 0; i < 6; i++){
        g[i] += w * (C[i][0] * e[0] + C[i][1] * e[1] + C[i][2] * e[2]);
        for (let j = i; j < 6; j++) H[i * 6 + j] += w * (C[i][0] * C[j][0] + C[i][1] * C[j][1] + C[i][2] * C[j][2]);
      }
    }
    if (H) for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) H[i * 6 + j] = H[j * 6 + i];
    return {H, g, cout, e2, devant};
  }
  /* la pose qui met les coins sur leurs rayons (Levenberg-Marquardt). Ce que les coins montrés ne fixent pas encore
     ne bouge pas ; un seul coin : la pièce glisse sans tourner. */
  function ajuster(obs, R0, T0, tours, tourner){
    let R = R0.slice(), T = T0.slice(), lam = 1e-4, E = equations(obs, R, T, true);
    for (let it = 0; it < tours; it++){
      const A = E.H.slice();
      for (let i = 0; i < 6; i++) A[i * 6 + i] = A[i * 6 + i] * (1 + lam) + 1e-9;
      if (!tourner) for (let i = 0; i < 3; i++){ for (let j = 0; j < 6; j++){ A[i * 6 + j] = 0; A[j * 6 + i] = 0; } A[i * 6 + i] = 1; }
      const inv = inverse6(A); if (!inv) break;
      const x = new Array(6).fill(0);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) x[i] -= inv[i * 6 + j] * (!tourner && j < 3 ? 0 : E.g[j]);
      const R2 = mul3(expRot([x[0], x[1], x[2]]), R), T2 = [T[0] + x[3], T[1] + x[4], T[2] + x[5]];
      const E2 = equations(obs, R2, T2, true);
      if (E2.cout <= E.cout){ R = R2; T = T2; E = E2; lam = Math.max(lam / 4, 1e-6); if (Math.hypot(...x) < 1e-7) break; }
      else { lam *= 8; if (lam > 1e6) break; }
    }
    return {R, T, cout: E.cout, e2: E.e2, devant: E.devant};
  }
  /* 72 orientations de départ (les 24 du cube + 48 tirées une fois pour toutes) : pour ne pas rester sur une fausse pose */
  const cleS = c => Math.round(c[0] * 5) + "," + Math.round(c[1] * 5) + "," + Math.round(c[2] * 5);
  function sommetsNets(p){                              // les sommets NETS d'une pièce (pas les points d'un rond) : clé -> point
    const V = new Map(), out = new Map();
    for (const [a, b] of p.ar){
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]); if (l < 2) continue;
      for (const [c, sg] of [[a, 1], [b, -1]]){ const k = cleS(c); if (!V.has(k)) V.set(k, {c, dirs: []}); V.get(k).dirs.push([d[0] / l * sg, d[1] / l * sg, d[2] / l * sg]); }
    }
    for (const [k, v] of V){
      let net = v.dirs.length >= 3;
      for (let i = 0; i < v.dirs.length && net; i++) for (let j = i + 1; j < v.dirs.length; j++)
        if (v.dirs[i][0] * v.dirs[j][0] + v.dirs[i][1] * v.dirs[j][1] + v.dirs[i][2] * v.dirs[j][2] < -0.9){ net = false; break; }
      if (net) out.set(k, v.c);
    }
    return out;
  }
  function coinsNets(p){                                // les coins à montrer : 16 au plus, les plus loin du centre
    let out = [...sommetsNets(p).values()];
    if (out.length > 16){ const c = centre(out), d = q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]); out = out.sort((a, b) => d(b) - d(a)).slice(0, 16); }
    return out;
  }
  function traitsDe(L){                                 // les arêtes de pièces, sans le motif strié ni les facettes des ronds
    const e = [];
    for (const q of L){
      const nets = sommetsNets(q);
      q.ar.forEach(([a, b], k) => { if (k % 3 === 0 && !nets.has(cleS(a))) return; e.push(a[0], a[1], a[2], b[0], b[1], b[2]); });
    }
    return e;
  }
  function vibrer(p){ try { if (navigator.vibrate) navigator.vibrate(p); } catch (err) { /* rien */ } }
  /* LES PIÈCES EN COULEUR (Jean-Julien 2026-12-24 : « un visuel comme dans le vidéo, les pièces sont en couleur avec option de
     contour » ; « l'assemblage en couleur transparent… j'ai l'option d'ajuster la transparence de l'assemblage pour faciliter
     la vérification ») : chaque REPÈRE de pièce a sa couleur (toutes les M2 de la même couleur, les P3 d'une autre) ; les faces
     sont plus ou moins transparentes (le curseur « Transparence ») ; « Contour » montre ou cache le contour des pièces. Les
     2 réglages sont gardés sur le téléphone. */
  const PALV = [0x4fb3ff, 0x5fd08a, 0xe46f8f, 0xd9c45a, 0xb49cff, 0x3fd1c9, 0xff8a4c, 0x9ad14b].map(hex);
  function couleurNo(i){                                // la couleur du repère n° i : la palette, puis des teintes bien écartées
    if (i < PALV.length) return PALV[i];
    const hh = (i * 137.508) % 360 / 60, x = 1 - Math.abs(hh % 2 - 1), k = [[1, x, 0], [x, 1, 0], [0, 1, x], [0, x, 1], [x, 0, 1], [1, 0, x]][Math.floor(hh) % 6];
    return k.map(u => 0.36 + 0.60 * u);
  }
  function lotsCouleur(){
    const G = new Map();
    for (const q of piecesL){
      const f = q.J.F[q.it[0]], m = f[4] || nomPiece(f[6]) || "?";
      let g = G.get(m); if (!g){ g = {out: {p: [], n: [], k: [0, 0, 0]}, L: []}; G.set(m, g); }
      for (const it of q.its) solide(q.J, it, null, O, g.out);
      g.L.push(q);
    }
    return [...G.keys()].sort((a, b) => a.localeCompare(b, undefined, {numeric: true})).map((m, i) => {
      const g = G.get(m), col = couleurNo(i);
      return {m, col, face: lot(g.out, col, 0.45), trait: Object.assign(lot({p: [], n: [], e: traitsDe(g.L)}, col.map(u => u + (1 - u) * 0.38), 1), {lignes: true, al: 1})};
    });
  }
  const ptsBoite = $("raPts"), puce = $("raEcart"), pied = racine.querySelector(".raPied");
  function verifCreer(p){
    const coins = coinsNets(p), c = centre(coins);
    const mn = [1e18, 1e18, 1e18], mx = [-1e18, -1e18, -1e18];
    for (const q of piecesL) for (const k of q.coins) for (let i = 0; i < 3; i++){ mn[i] = Math.min(mn[i], k[i]); mx[i] = Math.max(mx[i], k[i]); }
    const boite = []; for (let i = 0; i < 8; i++) boite.push([i & 1 ? mx[0] : mn[0], i & 2 ? mx[1] : mn[1], i & 4 ? mx[2] : mn[2]]);
    const f = p.J.F[p.it[0]];
    // l'ACCROCHE : le groupe de points orange qu'on met devant soi (une pièce longue : ceux d'un bout, pas son milieu sans points)
    const Pm = coins.map(q => [(q[0] - c[0]) * KM, (q[1] - c[1]) * KM, (q[2] - c[2]) * KM]); let acc = [0, 0, 0];
    if (Math.max(...Pm.map(q => Math.hypot(q[0], q[1], q[2]))) > 0.33){
      let best = null;
      for (const a of Pm){ const G = Pm.filter(b => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.35); if (!best || G.length > best.length) best = G; }
      acc = [0, 1, 2].map(k => best.reduce((t0, q) => t0 + q[k], 0) / best.length);
    }
    ptsBoite.textContent = "";
    const pts = coins.map((q, i) => { const e = document.createElement("div"); e.className = "raPt"; e.hidden = true; ptsBoite.append(e); return e; });
    return {p, coins, c, boite, acc, unEndroit: true, R: null, T: null, M: null, pts, contour: reglage("vContour", "1") !== "0", transp: Math.max(0, Math.min(100, +reglage("vTransp", "55") || 0)), prec: null, nb: 0, info: null, infoFin: 0, capture: null, photo: null, verdict: null,
            nom: p.nom, marque: f[4] || "", segRep: traitsDe([p]), tVerrou: 0, lis: null, Md: null, lotRep: Object.assign(lot({p: [], n: [], e: traitsDe([p])}, [1, 1, 1], 1), {lignes: true, al: 1}), lotSel: null,
            lotsC: lotsCouleur()};
  }
  const mdl = (v, q) => [(q[0] - v.c[0]) * KM, (q[1] - v.c[1]) * KM, (q[2] - v.c[2]) * KM];     // un point du modèle (mm) autour du centre de la pièce repère (m)
  function verifMat(v){                                 // (modèle en mm, par rapport à O) -> le monde de la caméra (m)
    const R = v.R, k = KM, c = rot3(R, [v.c[0] * k, v.c[1] * k, v.c[2] * k]);
    v.M = [R[0] * k, R[3] * k, R[6] * k, 0, R[1] * k, R[4] * k, R[7] * k, 0, R[2] * k, R[5] * k, R[8] * k, 0, v.T[0] - c[0], v.T[1] - c[1], v.T[2] - c[2], 1];
    S.pos = v.T.slice();
  }
  function verifDeplacer(d){                            // le téléphone a corrigé sa carte : la pose et les rayons suivent
    const v = S.verif, Rd = [d[0], d[4], d[8], d[1], d[5], d[9], d[2], d[6], d[10]];
    v.R = mul3(Rd, v.R); v.T = pt4(d, v.T);
    if (v.auto){                                         // (placement automatique : ce qu'on sait de la pose tourne avec elle)
      const a = v.auto;
      if (a.su){ const B = new Array(36).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++){ B[i * 6 + j] = Rd[i * 3 + j]; B[(i + 3) * 6 + j + 3] = Rd[i * 3 + j]; }
        const M = new Array(36).fill(0), N = new Array(36).fill(0);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++){ let q = 0; for (let k = 0; k < 6; k++) q += B[i * 6 + k] * a.su[k * 6 + j]; M[i * 6 + j] = q; }
        for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++){ let q = 0; for (let k = 0; k < 6; k++) q += M[i * 6 + k] * B[j * 6 + k]; N[i * 6 + j] = q; }
        a.su = N; }
      for (const q of a.vues || []) q.dir = rot3(Rd, q.dir);
      a.cand = null; a.stab = 0;
    }
    if (v.lis){ v.lis.w = rot3(Rd, v.lis.w); v.lis.t = rot3(Rd, v.lis.t); }      // (ce qui reste à rattraper en douceur tourne avec le reste)
    verifMat(v);
  }
  /* (v1.0.76) LES CORRECTIONS GLISSENT AU LIEU DE SAUTER. Jean-Julien 2026-12-24 : « le tracking pourrait être mieux ». Une fois accroché,
     chaque lecture de l'image corrige la pose de quelques millimètres, plusieurs fois par seconde : montrée telle quelle, la pièce
     tremblote. On MONTRE donc la pose d'avant, qui rejoint la nouvelle en un dixième de seconde (v.lis : ce qui reste à rattraper -
     une petite rotation w autour du centre de la pièce repère et un petit glissement t ; v.Md : la matrice montrée). Le calcul, lui,
     part toujours de la vraie pose (v.R, v.T). Un grand écart (plus de 3 cm ou de 2°) n'est pas une retouche : on ne le fait pas traîner. */
  function verifLisser(v, tm){
    const l = v.lis; if (!l){ v.Md = null; return; }
    const dt = Math.max(0, Math.min(100, tm - l.tm)), k = Math.exp(-dt / 110); l.tm = tm;
    for (let i = 0; i < 3; i++){ l.w[i] *= k; l.t[i] *= k; }
    if (Math.hypot(l.w[0], l.w[1], l.w[2]) < 2e-5 && Math.hypot(l.t[0], l.t[1], l.t[2]) < 5e-5){ v.lis = null; v.Md = null; return; }
    v.Md = autoMat(v, mul3(expRot(l.w), v.R), [v.T[0] + l.t[0], v.T[1] + l.t[1], v.T[2] + l.t[2]]);
  }
  function verifGlisser(v, R0, T0){                      // une lecture vient de corriger la pose (elle était R0, T0) : ce qu'on montre repart d'où il était
    const l = v.lis, Rd = l ? mul3(expRot(l.w), R0) : R0, Td = l ? [T0[0] + l.t[0], T0[1] + l.t[1], T0[2] + l.t[2]] : T0;
    const D = mul3(Rd, [v.R[0], v.R[3], v.R[6], v.R[1], v.R[4], v.R[7], v.R[2], v.R[5], v.R[8]]);      // (ce qu'on montrait, vu depuis la nouvelle pose)
    const an = Math.acos(Math.max(-1, Math.min(1, (D[0] + D[4] + D[8] - 1) / 2))), kk = an < 1e-9 ? 0.5 : an / (2 * Math.sin(an));
    const t = [Td[0] - v.T[0], Td[1] - v.T[1], Td[2] - v.T[2]];
    v.lis = an > 0.035 || Math.hypot(t[0], t[1], t[2]) > 0.03 ? null : {w: [(D[7] - D[5]) * kk, (D[2] - D[6]) * kk, (D[3] - D[1]) * kk], t, tm: performance.now()};
    if (!v.lis) v.Md = null;
  }
  function ecran(X){                                    // un point du monde -> l'écran (null : derrière)
    const M = S.vue.PV, w = M[3] * X[0] + M[7] * X[1] + M[11] * X[2] + M[15]; if (w < 0.05) return null;
    const W = racine.clientWidth || innerWidth, H = racine.clientHeight || innerHeight;
    return [((M[0] * X[0] + M[4] * X[1] + M[8] * X[2] + M[12]) / w * 0.5 + 0.5) * W, (1 - ((M[1] * X[0] + M[5] * X[1] + M[9] * X[2] + M[13]) / w * 0.5 + 0.5)) * H, w];
  }
  const monde = (v, q) => { const X = rot3(v.R, mdl(v, q)); return [X[0] + v.T[0], X[1] + v.T[1], X[2] + v.T[2]]; };
  /* ================================================================ VÉRIFIER : LE PLACEMENT AUTOMATIQUE (v1.0.73)
     (Jean-Julien 2026-12-24 : « j'aimerais déterminer une pièce repère sur l'assemblage dans l'application et après, quand je
     pointe la caméra sur la pièce repère, l'assemblage en couleur transparent se place automatiquement. Par la suite, j'ai
     l'option d'ajuster la transparence de l'assemblage pour faciliter la vérification ».)
     La pièce repère est montrée en CONTOUR BLANC, attachée à l'écran (le gabarit), tournée comme on la regardait dans le modèle.
     On bouge le téléphone pour mettre la vraie pièce dans le contour : l'application lit l'image de la caméra, cherche les
     vraies arêtes de la pièce autour de celles du contour, et place l'assemblage dessus (moindres carrés robustes, comme les
     points orange : chaque bout d'arête retrouvé est un PLAN qui passe par l'œil du téléphone ; l'arête du modèle doit être
     dedans). Trois images de suite d'accord : c'est placé, le téléphone vibre, l'assemblage apparaît en couleur. Ensuite, tant
     que la pièce repère est dans l'image, le placement est corrigé tout seul, et il s'affine à chaque nouvel endroit d'où on
     la regarde (la profondeur se trouve en faisant le tour). Rien à coller sur l'acier, rien d'envoyé : l'image de la caméra
     ne quitte pas le téléphone. (v1.0.81 : le placement avec des points est retiré - Jean-Julien 2026-12-26 : « Je ne veux plus avoir la fonction de placée les points ».) */
  const AUTO = RA.AUTO = {cote: 960, loin: 32, tousCherche: 3, tousPlace: 3, bon: 3, seuil: 5, dedans: 1.5, part: 0.5, autres: 1e-6, compte: 1 / 16, echelle: 0.008, tour: 0.006, vallee: true, valleeDirs: 3, valleePas: 0.05, retenu: 6, accord: 0.15, desaccord: 1.5, ferme: 0.01, partAutres: 0.25, segSeuil: 26, segLong: 14, segTrou: 24, coinTrou: 40, maxCand: 3, partBord: 0.7, pisteRate: 8, base: 0.06, residu: 0.006, sigMax: 0.035, fixe: 0.02, exJum: true, ligne: true, viteCherche: 0.30, viteSuivi: 2.5, partSuivi: 0.35, derivePart: 0.025, fraisMs: 700, largeMm: 100, largeMs: 400, polMs: 4000, qT: 0.002, qR: 0.00087, ratesLarge: 3, douteMs: 1200, perduMs: 5000, jumMs: 800};
  let fboA = null, pxA = null;
  function autoFbo(w, h){                                  // un tampon à la taille de la zone (refait si l'écran tourne)
    if (fboA && fboA.w === w && fboA.h === h) return fboA;
    if (fboA){ gl.deleteFramebuffer(fboA.f); gl.deleteTexture(fboA.t); gl.deleteRenderbuffer(fboA.d); }
    const f = gl.createFramebuffer(), tx = gl.createTexture(), d = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    gl.bindTexture(gl.TEXTURE_2D, null);
    fboA = {f, t: tx, d, w, h}; pxA = new Uint8Array(w * h * 4);
    return fboA;
  }
  function autoAretes(p){                                  // les arêtes brutes d'une pièce (mm), 2 faces chacune
    const out = {p: [], n: [], k: [0, 0, 0]};
    for (const it of p.its) solide(p.J, it, null, O, out);
    const P = out.p, N = out.n, cle = q => Math.round(q[0] * 20) + "," + Math.round(q[1] * 20) + "," + Math.round(q[2] * 20), E = new Map();
    for (let i = 0; i < P.length; i += 9){
      const n = [N[i], N[i + 1], N[i + 2]], V = [0, 1, 2].map(k => [P[i + 3 * k], P[i + 3 * k + 1], P[i + 3 * k + 2]]), K = V.map(cle);
      if (K[0] === K[1] || K[1] === K[2] || K[0] === K[2]) continue;
      for (let k = 0; k < 3; k++){
        const ka = K[k], kb = K[(k + 1) % 3], key = ka < kb ? ka + "|" + kb : kb + "|" + ka;
        let e = E.get(key); if (!e){ e = {a: V[k], b: V[(k + 1) % 3], n: []}; E.set(key, e); }
        e.n.push(n);
      }
    }
    const L = [];
    for (const e of E.values()){
      if (e.n.length !== 2) continue;
      const c = e.n[0][0] * e.n[1][0] + e.n[0][1] * e.n[1][1] + e.n[0][2] * e.n[1][2];
      if (c > 0.9995) continue;                            // (2 triangles de la même face plane)
      L.push({a: e.a, b: e.b, n1: e.n[0], n2: e.n[1], c});
    }
    return {ar: L, faces: out};
  }
  const autoPt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  /* UN JOINT À FLEUR N'EST PAS UN BORD. Un limon en U est dessiné en 3 solides (l'âme et 2 ailes), une poutre encochée en 2, et
     2 pièces soudées bout à bout se touchent : là où 2 solides se touchent et que leurs faces du dehors se prolongent dans le
     même plan, il y a 2 arêtes l'une sur l'autre dans le modèle et AUCUN bord dans l'image. Ces paires sont ôtées (même droite,
     une face dans le même plan, l'autre face dos à dos). */
  function autoFleur(G){
    const M = new Map();
    for (const e of G){
      const u = [e.b[0] - e.a[0], e.b[1] - e.a[1], e.b[2] - e.a[2]], l = Math.hypot(u[0], u[1], u[2]); if (l < 1){ e.ote = true; continue; }
      let d = [u[0] / l, u[1] / l, u[2] / l]; if (d[0] < -1e-6 || (Math.abs(d[0]) <= 1e-6 && (d[1] < -1e-6 || (Math.abs(d[1]) <= 1e-6 && d[2] < 0)))) d = [-d[0], -d[1], -d[2]];
      const t0 = autoPt(e.a, d), p0 = [e.a[0] - d[0] * t0, e.a[1] - d[1] * t0, e.a[2] - d[2] * t0];
      e.d = d; e.t0 = Math.min(t0, autoPt(e.b, d)); e.t1 = Math.max(t0, autoPt(e.b, d)); e.p0 = p0;
      // (rangées par direction, à 3° près - 2 cases si elle tombe près d'un bord de case ; le reste se vérifie paire par paire)
      const cles = new Set(); for (const o of [-0.3, 0.3]) cles.add(Math.round(d[0] * 10 + o) + "," + Math.round(d[1] * 10 + o) + "," + Math.round(d[2] * 10 + o));
      for (const k of cles){ if (!M.has(k)) M.set(k, []); M.get(k).push(e); }
    }
    for (const L of M.values()) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){
      const p = L[i], q = L[j];
      if (autoPt(p.d, q.d) < 0.99999) continue;
      const dm = [(q.a[0] + q.b[0]) / 2 - p.a[0], (q.a[1] + q.b[1]) / 2 - p.a[1], (q.a[2] + q.b[2]) / 2 - p.a[2]], tm = autoPt(dm, p.d);
      if (Math.hypot(dm[0] - p.d[0] * tm, dm[1] - p.d[1] * tm, dm[2] - p.d[2] * tm) > 1.2) continue;      // (pas sur la même droite, à 1,2 mm près)
      const rec = Math.min(p.t1, q.t1) - Math.max(p.t0, q.t0); if (rec < 0.5 * Math.min(p.t1 - p.t0, q.t1 - q.t0)) continue;
      for (const [a1, a2] of [[p.n1, p.n2], [p.n2, p.n1]]) for (const [b1, b2] of [[q.n1, q.n2], [q.n2, q.n1]])
        if (autoPt(a1, b1) > 0.999 && autoPt(a2, b2) < -0.999){      // (a1 et b1 : le même plan dehors ; a2 et b2 : dos à dos, dedans)
          if (rec >= 0.8 * (p.t1 - p.t0)) p.ote = true; if (rec >= 0.8 * (q.t1 - q.t0)) q.ote = true;
        }
    }
    return G.filter(e => !e.ote);
  }
  /* UN COIN ARRONDI EST UN SEUL BORD. Le congé d'un profilé laminé (le coin d'une cornière) est modelé en 2 ou 3 petites facettes :
     3 arêtes parallèles à 2 ou 3 mm l'une de l'autre, là où l'image ne montre qu'UN bord. Deux arêtes parallèles qui se longent à
     moins de 8 mm, de part et d'autre d'une même facette, dont une au moins tourne peu (moins de 65°), sont donc fondues en une
     seule, au milieu, entre les 2 grandes faces. (Les 2 arêtes du chant d'un plat - 90° chacune - restent 2.)
     -> les arêtes prêtes : en mètres autour de la pièce repère ; VIVE : les 2 faces font un angle net (on la voit dès qu'une des
     2 faces regarde l'œil) ; douce (un rond) : on ne voit que son contour (une face vers l'œil, l'autre non). */
  function autoFondre(v, L, court){
    const pt = autoPt;
    for (let encore = true, garde = 0; encore && garde < 400; garde++){
      encore = false;
      for (let i = 0; i < L.length && !encore; i++) for (let j = i + 1; j < L.length && !encore; j++){
        const p = L[i], q = L[j]; if (p.c < 0.42 && q.c < 0.42) continue;
        const u = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]], lu = Math.hypot(u[0], u[1], u[2]), w = [q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]], lw = Math.hypot(w[0], w[1], w[2]);
        if (lu < 1 || lw < 1 || Math.abs(pt(u, w)) < 0.995 * lu * lw) continue;
        const d = [q.a[0] - p.a[0], q.a[1] - p.a[1], q.a[2] - p.a[2]], t0 = pt(d, u) / lu, t1 = t0 + pt(w, u) / lu;
        if (Math.hypot(d[0] - u[0] / lu * t0, d[1] - u[1] / lu * t0, d[2] - u[2] / lu * t0) > 8) continue;
        const g0 = Math.max(0, Math.min(t0, t1)), g1 = Math.min(lu, Math.max(t0, t1)); if (g1 - g0 < 0.5 * Math.min(lu, lw)) continue;
        let np = null, nq = null;                         // la facette commune : une normale de p égale à une normale de q
        for (const [a1, a2] of [[p.n1, p.n2], [p.n2, p.n1]]) for (const [b1, b2] of [[q.n1, q.n2], [q.n2, q.n1]]) if (!np && pt(a2, b1) > 0.999){ np = a1; nq = b2; }
        if (!np) continue;
        const sur = (o, dir, l, t) => [o[0] + dir[0] / l * t, o[1] + dir[1] / l * t, o[2] + dir[2] / l * t], sg = pt(w, u) >= 0 ? 1 : -1;
        const A1 = sur(p.a, u, lu, g0), B1 = sur(p.a, u, lu, g1), A2 = sur(q.a, w, lw, sg * (g0 - t0)), B2 = sur(q.a, w, lw, sg * (g1 - t0));
        L.splice(j, 1); L.splice(i, 1);
        L.push({a: [(A1[0] + A2[0]) / 2, (A1[1] + A2[1]) / 2, (A1[2] + A2[2]) / 2], b: [(B1[0] + B2[0]) / 2, (B1[1] + B2[1]) / 2, (B1[2] + B2[2]) / 2], n1: np, n2: nq, c: pt(np, nq)});
        encore = true;
      }
    }
    const ar = [];
    for (const e of L){
      if (court && Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1], e.a[2] - e.b[2]) < court) continue;
      ar.push({a: mdl(v, e.a), b: mdl(v, e.b), n1: e.n1, n2: e.n2, vif: e.c < 0.88});
    }
    return ar;
  }
  /* LE GABARIT : la pièce repère attachée à l'écran. gab.R : la pièce vue par la caméra (au départ, comme on la regardait
     dans le modèle) ; gab.D : sa distance ; gab.x, gab.y : son décalage à l'écran. */
  function autoGabarit(v){
    const g = v.gab, vu = S.vue, Rc = vu.Rc, W = S.cssW, H = S.cssH, f = vu.P[5] * H / 2;
    if (!g.D){
      const r = Math.max(0.05, g.rayon);                 // la pièce entière à l'écran si elle est petite ; sinon un de ses bouts. Jamais de plus loin que 1,8 m :
      g.D = g.long ? 1.8 : Math.max(0.35, Math.min(1.8, r * f / (0.30 * Math.min(W, 0.62 * H))));      // plus loin, un pixel vaut trop de millimètres (à 4,5 m : 6 mm)
    }
    const R = mul3(Rc, g.R), q = rot3(R, g.acc), c = [g.x * g.D / f, -g.y * g.D / f, -g.D], t = rot3(Rc, c);
    return {R, T: [vu.oeil[0] + t[0] - q[0], vu.oeil[1] + t[1] - q[1], vu.oeil[2] + t[2] - q[2]]};
  }
  function autoBatir(v, seule){                           // les arêtes et les coins de la pièce repère et de ses voisines (seule : sans elles - pour savoir si elle a ses 3 coins)
    {
      const coinsM = v.p.coins.map(q => mdl(v, q)), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (const q of coinsM) for (let i = 0; i < 3; i++){ if (q[i] < mn[i]) mn[i] = q[i]; if (q[i] > mx[i]) mx[i] = q[i]; }
      // les arêtes de TOUTES les pièces de l'assemblage (celles à 2 m de la pièce repère au plus), moins les joints à fleur
      let A = null, G = [];
      piecesL.forEach((q, iq) => {
        if ((seule || G.length > 9000) && q !== v.p) return;
        if (q !== v.p && !q.coins.some(c => { const m = mdl(v, c); return m.every((x, i) => x > mn[i] - 2 && x < mx[i] + 2); })) return;
        const r = autoAretes(q); if (q === v.p) A = r;
        for (const e of r.ar){ e.iq = iq; G.push(e); }
      });
      const brutRef = A.ar.map(e => ({a: e.a, b: e.b, n1: e.n1, n2: e.n2, c: e.c}));      // (v1.0.77 : les arêtes de la pièce repère, avant que ses voisines n'en cachent)
      G = autoFleur(G);
      const ipr = piecesL.indexOf(v.p), parPiece = new Map(); for (const e of G){ if (!parPiece.has(e.iq)) parPiece.set(e.iq, []); parPiece.get(e.iq).push(e); }
      const arRef = autoFondre(v, parPiece.get(ipr) || [], 0), arA = [];
      for (const [iq, L] of parPiece) if (iq !== ipr) for (const e of autoFondre(v, L, 20)) arA.push(e);
      A.ar = arRef;
      const boiteM = []; for (let i = 0; i < 8; i++) boiteM.push([i & 1 ? mx[0] : mn[0], i & 2 ? mx[1] : mn[1], i & 4 ? mx[2] : mn[2]]);
      const dims = [0, 1, 2].map(i => mx[i] - mn[i]).sort((p, q) => q - p);      // (v1.0.77) « 2 coins écartés », « une arête assez longue » : à la taille de la pièce
      // (v1.0.77) POUR LES COINS : les arêtes de la pièce repère TOUTE SEULE (ses propres joints à fleur ôtés - l'âme et les ailes d'un U -, pas ceux avec ses
      // voisines). Une arête que seule une voisine cache (la plaque de bout soudée à fleur au bout d'un limon) y reste, marquée « fleur » : dans l'image
      // le bord est là, à l'épaisseur de la plaque près. Sans elles, un limon fermé d'une plaque n'avait de coins qu'à son autre bout.
      const memeAr = (x, e) => (Math.hypot(x.a[0] - e.a[0], x.a[1] - e.a[1], x.a[2] - e.a[2]) < 0.0006 && Math.hypot(x.b[0] - e.b[0], x.b[1] - e.b[1], x.b[2] - e.b[2]) < 0.0006) || (Math.hypot(x.a[0] - e.b[0], x.a[1] - e.b[1], x.a[2] - e.b[2]) < 0.0006 && Math.hypot(x.b[0] - e.a[0], x.b[1] - e.a[1], x.b[2] - e.a[2]) < 0.0006);
      const arC = autoFondre(v, autoFleur(brutRef), 0).map(e => arRef.find(x => memeAr(x, e)) || Object.assign(e, {fleur: true}));
      v.auto = {ar: A.ar, arA, arC, coinsM, boiteM, dmin: Math.max(0.02, Math.min(0.10, 0.6 * dims[1])), lmin: Math.max(0.015, Math.min(0.04, 0.25 * dims[1]))};
      v.auto.sym = autoSymetries(v);
      v.lotRepF = lot({p: A.faces.p, n: A.faces.n}, [1, 1, 1], 0.10);
    }
  }
  function autoDebut(v){                                  // (au départ, et « Recommencer »)
    if (!v.auto) autoBatir(v);
    Object.assign(v.auto, {etat: "cherche", n: 0, stab: 0, cand: null, su: null, vues: [], glisseur: 0, confirme: false, verrou: false, reverrou: false, jum: 0, mem: [], memDoute: 0, vide: 0, videDit: false, pol: null, jetTour: 0, hyp: null, nbCoins: 0, attendBase: false, attendVue: false, tr: [], orph: [], refus: [], lect: 0, vite: 0, calme: true, variante: false, PV0: null, sens: null, sensE: 0, sensOk: false, rate: 0, vu: 0, dernier: 0, ms: 0, debut: performance.now(), sain: true, bilan: null, angle: 0, angleAcquis: 0, conflit: 0, des: 0, sv: null});
    const p = autoGabarit(v);
    v.R = p.R; v.T = p.T; v.prec = null; v.unEndroit = true; v.info = null; v.lis = null; v.Md = null;
    verifMat(v); S.pose = true; S.veutAncre = false;
    if (S.ancre && S.ancre.delete) try { S.ancre.delete(); } catch (err) { /* rien */ }
    S.ancre = null; S.ancre0 = S.ancreM = null;
    majUI();
  }
  const autoProj = X => { const M = S.vue.PV, w = M[3] * X[0] + M[7] * X[1] + M[11] * X[2] + M[15];
    return [((M[0] * X[0] + M[4] * X[1] + M[8] * X[2] + M[12]) / w * 0.5 + 0.5) * S.cssW, (0.5 - (M[1] * X[0] + M[5] * X[1] + M[9] * X[2] + M[13]) / w * 0.5) * S.cssH, w]; };
  /* une arête à l'écran (pose R, T) : ses 2 bouts, coupée devant l'œil s'il le faut. -> {pa, pb, ta, tb} ou rien */
  function autoSeg(e, R, T){
    let A = rot3(R, e.a), B = rot3(R, e.b); A = [A[0] + T[0], A[1] + T[1], A[2] + T[2]]; B = [B[0] + T[0], B[1] + T[1], B[2] + T[2]];
    let pa = autoProj(A), pb = autoProj(B), ta = 0, tb = 1;
    if (pa[2] < 0.1 && pb[2] < 0.1) return null;
    if (pa[2] < 0.1 || pb[2] < 0.1){
      const k = (0.1 - pa[2]) / (pb[2] - pa[2]), C = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
      if (pa[2] < 0.1){ ta = k; pa = autoProj(C); } else { tb = k; pb = autoProj(C); }
    }
    return {pa, pb, ta, tb};
  }
  function autoCouper(ax, ay, dx, dy, x0, y0, x1, y1){     // la part d'un segment dans un rectangle : [u0, u1] ou rien
    let u0 = 0, u1 = 1;
    for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]){
      if (Math.abs(p) < 1e-9){ if (q < 0) return null; continue; }
      const r = q / p; if (p < 0){ if (r > u0) u0 = r; } else if (r < u1) u1 = r;
    }
    return u1 > u0 ? [u0, u1] : null;
  }
  /* la ZONE de l'image à lire : TOUT L'ÉCRAN, à sa finesse (un pixel lu par pixel d'écran), dès qu'on y voit assez de la pièce
     repère là où elle est attendue. Tout l'écran, pas seulement le tour de la pièce repère : une pièce longue et mince (un
     limon) ne dit presque rien de sa rotation sur elle-même ; ce sont les pièces qui s'en éloignent (les marches, l'autre
     limon) qui la donnent. Et à sa finesse : les petites arêtes du bout d'une pièce sont celles qui l'empêchent de glisser. */
  function autoZone(v, R, T){
    const W = S.cssW, H = S.cssH; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const e of v.auto.ar){
      const g = autoSeg(e, R, T); if (!g) continue;
      const dx = g.pb[0] - g.pa[0], dy = g.pb[1] - g.pa[1], u = autoCouper(g.pa[0], g.pa[1], dx, dy, 0, 0, W, H); if (!u) continue;
      for (const k of u){ const x = g.pa[0] + dx * k, y = g.pa[1] + dy * k; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 - x0 < 40 && y1 - y0 < 40) return null;       // (la pièce repère n'est pas à l'écran)
    const s = Math.min(1, AUTO.cote / Math.max(W, H)), fw = Math.round(W * s), fh = Math.round(H * s);      // (un pixel du tampon par pixel de l'écran)
    return {x: 0, y: 0, w: W, h: H, fw, fh, sx: fw / W, sy: fh / H};
  }
  const autoMat = (v, R, T) => { const k = KM, c = rot3(R, [v.c[0] * k, v.c[1] * k, v.c[2] * k]);
    return [R[0] * k, R[3] * k, R[6] * k, 0, R[1] * k, R[4] * k, R[7] * k, 0, R[2] * k, R[5] * k, R[8] * k, 0, T[0] - c[0], T[1] - c[1], T[2] - c[2], 1]; };
  /* une lecture : l'image de la caméra en gris (dans le canal A) et la profondeur de l'assemblage attendu (dans R, V, B),
     pour la zone, en UNE lecture. Puis on revient dessiner à l'écran. */
  function autoLire(v, z, R, T, vp){
    const F = autoFbo(z.fw, z.fh), W = S.cssW, H = S.cssH;
    if (!PG.gris) PG.gris = prog(`attribute vec3 p;uniform vec4 R;varying vec2 uv;void main(){uv=R.xy+(p.xy*.5+.5)*R.zw;gl_Position=vec4(p.xy,0.,1.);}`,
      `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D T;uniform vec2 d;varying vec2 uv;
void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(T,uv+vec2(float(i),float(j))*d).rgb;
gl_FragColor=vec4(0.,0.,0.,dot(c,vec3(.299,.587,.114))/9.);}`);
    if (!quad) quad = tampon([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.f); gl.viewport(0, 0, z.fw, z.fh);
    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true); gl.clearColor(1, 1, 1, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u0 = z.x / W, du = z.w / W, v0 = 1 - (z.y + z.h) / H, dv = z.h / H, fl = S.camSens;
    gl.useProgram(PG.gris);
    gl.uniform4f(gl.getUniformLocation(PG.gris, "R"), u0, fl ? 1 - v0 : v0, du, fl ? -dv : dv);
    gl.uniform2f(gl.getUniformLocation(PG.gris, "d"), du / z.fw / 3, dv / z.fh / 3);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.camTex); gl.uniform1i(gl.getUniformLocation(PG.gris, "T"), 0);
    gl.colorMask(false, false, false, true);
    attrib(PG.gris, "p", quad); gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindTexture(gl.TEXTURE_2D, null);
    const ax = 2 * z.x / W - 1, bx = 2 * (z.x + z.w) / W - 1, by = 1 - 2 * z.y / H, ay = 1 - 2 * (z.y + z.h) / H;
    const Z = [2 / (bx - ax), 0, 0, 0, 0, 2 / (by - ay), 0, 0, 0, 0, 1, 0, -(bx + ax) / (bx - ax), -(by + ay) / (by - ay), 0, 1];
    gl.colorMask(true, true, true, false); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS);
    gl.useProgram(PG.prof);
    gl.uniformMatrix4fv(gl.getUniformLocation(PG.prof, "M"), false, mul(Z, mul(S.vue.PV, autoMat(v, R, T))));
    gl.uniform1f(gl.getUniformLocation(PG.prof, "loin"), AUTO.loin);
    for (const o of v.lotsC){ attrib(PG.prof, "p", o.face.p); gl.drawArrays(gl.TRIANGLES, 0, o.face.nv); }
    gl.colorMask(true, true, true, true);
    gl.readPixels(0, 0, z.fw, z.fh, gl.RGBA, gl.UNSIGNED_BYTE, pxA);
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.couche ? S.couche.framebuffer : null); gl.viewport(vp.x, vp.y, vp.width, vp.height);
    gl.depthFunc(gl.LESS);
  }
  /* L'IMAGE DE LA CAMÉRA EST-ELLE DONNÉE À L'ENDROIT ? Rien ne le dit d'avance (ça dépend du téléphone et du navigateur) : on le
     VOIT. Quand le téléphone bascule, l'image glisse - vers le haut ou vers le bas, on sait lequel par le suivi du téléphone.
     Si elle glisse à l'envers de ce qui est attendu, elle est donnée tête en bas : on la retourne (loupe et photo aussi). */
  function autoSens(a, z, D){
    const fw = z.fw, fh = z.fh, L = new Float32Array(fh);
    for (let y = 0; y < fh; y++){ let s = 0, i = y * fw * 4 + 3; for (let x = 0; x < fw; x += 2, i += 8) s += pxA[i]; L[y] = s / Math.ceil(fw / 2); }
    const cle = [fw, fh, Math.round(z.x), Math.round(z.y)].join(","), av = a.sens, vu = S.vue;
    const X = [vu.oeil[0] + vu.avant[0] * D, vu.oeil[1] + vu.avant[1] * D, vu.oeil[2] + vu.avant[2] * D];
    a.sens = {L, cle, X, PV: vu.PV};
    if (!av || av.cle !== cle) return;
    const M = vu.PV, w = M[3] * av.X[0] + M[7] * av.X[1] + M[11] * av.X[2] + M[15], M0 = av.PV, w0 = M0[3] * av.X[0] + M0[7] * av.X[1] + M0[11] * av.X[2] + M0[15];
    if (!(w > 0.1) || !(w0 > 0.1)) return;
    const att = ((M[1] * av.X[0] + M[5] * av.X[1] + M[9] * av.X[2] + M[13]) / w - (M0[1] * av.X[0] + M0[5] * av.X[1] + M0[9] * av.X[2] + M0[13]) / w0) * 0.5 * S.cssH * z.sy;   // (pixels du tampon, vers le haut)
    if (Math.abs(att) < 2 || Math.abs(att) > 11) return;
    const G = 14; let best = 0, sb = 1e18, s0 = 0; const som = [];
    for (let m = -G; m <= G; m++){
      let s = 0, n = 0;
      for (let y = G; y < fh - G; y++){ s += Math.abs(L[y + m] - av.L[y]); n++; }
      s /= n || 1; som.push(s); if (m === 0) s0 = s; if (s < sb){ sb = s; best = m; }
    }
    const tri = som.slice().sort((p, q) => p - q), med = tri[tri.length >> 1];
    if (!(sb < 0.8 * med) || !(sb < 0.9 * s0) || Math.abs(best) < 2) return;      // (rien de net à suivre dans l'image)
    if (Math.abs(best - att) <= 2.5) a.sensE += Math.abs(att); else if (Math.abs(best + att) <= 2.5) a.sensE -= Math.abs(att);
    if (a.sensE >= 9 && !a.sensOk){ a.sensOk = true; garder("camSens", S.camSens ? "1" : "0"); }
    if (a.sensE <= -9){ S.camSens = !S.camSens; a.sensE = 0; a.sensOk = false; a.sens = null; a.retourne = (a.retourne || 0) + 1; }
  }
  const autoProf = (z, x, y) => { const i = (y * z.fw + x) * 4; return (pxA[i] / 255 + pxA[i + 1] / 65025 + pxA[i + 2] / 16581375) * AUTO.loin; };
  /* les points à chercher : le long des arêtes qu'on voit (pose R, T), tous les quelques pixels. « Vu » se décide à la pose
     de la lecture (Rz, Tz) : le point n'est caché ni par sa pièce ni par une autre pièce de l'assemblage.
     (v1.0.77) LES AUTRES PIÈCES NE TIRENT PLUS LA POSE (AUTO.autres : un millionième). C'est la pièce repère qu'on place : ses 3 coins, vus de
     plusieurs endroits, la fixent entièrement, et ce qu'on sait d'eux la retient quand on n'en voit que le milieu. Une pièce voisine dessinée
     ailleurs que la vraie - c'est justement ce qu'on vérifie - n'a pas à emmener le dessin (essayé : les pattes de la table dessinées 32 mm à
     côté des vraies ; le dessin, juste posé, partait de 40 mm puis se perdait). Les autres pièces restent comptées (soutenues ou non : le bon
     sens de l'assemblage en dépend). Avant, depuis la 1.0.73 :
     LES AUTRES PIÈCES COMPTENT AUTANT QUE LA PIÈCE REPÈRE. Une pièce repère longue et mince - un limon - ne montre souvent que
     ses longues arêtes, toutes parallèles : seule, elle glisse le long d'elle-même et tourne sur elle-même sans que rien ne la
     retienne (essayé : 2 placements faux sur 4 quand elle pèse 4 fois plus que les autres, aucun sur 5 à poids égal). Ce sont
     les marches, l'autre limon, les plaques de bout qui tiennent la pose. La pièce repère garde son rôle : c'est ELLE qu'on
     vise (le contour blanc, jusqu'à la 1.0.76), et rien n'accroche si elle n'est pas retrouvée (la moitié de ses points au moins sur un bord).
     Et une pièce mal posée ou oubliée ne déplace pas l'assemblage : un point à plus de 3 pixels de tout bord ne tire plus du
     tout (voir autoEq) - elle se voit donc à côté de sa couleur, c'est le but de la vérification. */
  function autoPoints(v, z, R, T, Rz, Tz, marge, pa, seule){
    const a = v.auto, o = S.vue.oeil, out = [], L = [], total = [0, 0];
    const d0 = [o[0] - T[0], o[1] - T[1], o[2] - T[2]], eL = [R[0] * d0[0] + R[3] * d0[1] + R[6] * d0[2], R[1] * d0[0] + R[4] * d0[1] + R[7] * d0[2], R[2] * d0[0] + R[5] * d0[1] + R[8] * d0[2]];
    for (const ref of seule ? [1] : [1, 0]){
      const liste = ref ? a.ar : a.arA, mini = ref ? 7 : 10;
      for (let ie = 0; ie < liste.length; ie++){
        const e = liste[ie], qx = eL[0] - e.a[0], qy = eL[1] - e.a[1], qz = eL[2] - e.a[2];
        const f1 = e.n1[0] * qx + e.n1[1] * qy + e.n1[2] * qz > 0, f2 = e.n2[0] * qx + e.n2[1] * qy + e.n2[2] * qz > 0;
        if (!(e.vif ? (f1 || f2) : (f1 !== f2))) continue;
        const sg = autoSeg(e, R, T); if (!sg) continue;
        const pa2 = sg.pa, pb = sg.pb;
        const ax = (pa2[0] - z.x) * z.sx, ay = (z.y + z.h - pa2[1]) * z.sy, dx = (pb[0] - z.x) * z.sx - ax, dy = (z.y + z.h - pb[1]) * z.sy - ay, lg = Math.hypot(dx, dy);
        if (lg < mini) continue;
        const u = autoCouper(ax, ay, dx, dy, marge, marge, z.fw - marge, z.fh - marge);      // (la partie de l'arête dans le tampon, moins la marge de recherche)
        if (!u || (u[1] - u[0]) * lg < mini) continue;
        L.push({ie: ref ? ie : -1 - ie, e, ref, ax, ay, dx, dy, lg, u0: u[0], u1: u[1], ta: sg.ta, tb: sg.tb, wa: pa2[2], wb: pb[2]}); total[ref] += (u[1] - u[0]) * lg;
      }
    }
    const pas = [Math.max(7, total[0] / 170), Math.max(5, total[1] / 220)], M = S.vue.PV, W = S.cssW, H = S.cssH; let caches = 0;
    for (const s of L){
      const n = Math.max(1, Math.floor((s.u1 - s.u0) * s.lg / pas[s.ref])), tx = s.dx / s.lg, ty = s.dy / s.lg, e = s.e;
      for (let j = 0; j < n; j++){
        const u = s.u0 + (s.u1 - s.u0) * (j + 0.5) / n, t3 = u * s.wa / (u * s.wa + (1 - u) * s.wb), tt = s.ta + (s.tb - s.ta) * t3;
        const P = [e.a[0] + (e.b[0] - e.a[0]) * tt, e.a[1] + (e.b[1] - e.a[1]) * tt, e.a[2] + (e.b[2] - e.a[2]) * tt];
        const X = rot3(Rz, P); X[0] += Tz[0]; X[1] += Tz[1]; X[2] += Tz[2];
        const w = M[3] * X[0] + M[7] * X[1] + M[11] * X[2] + M[15]; if (!(w > 0.1)) continue;
        const fx = (((M[0] * X[0] + M[4] * X[1] + M[8] * X[2] + M[12]) / w * 0.5 + 0.5) * W - z.x) * z.sx, fy = (z.y + z.h - (0.5 - (M[1] * X[0] + M[5] * X[1] + M[9] * X[2] + M[13]) / w * 0.5) * H) * z.sy;
        const ix = Math.floor(fx), iy = Math.floor(fy);
        if (ix < 1 || iy < 1 || ix >= z.fw - 1 || iy >= z.fh - 1) continue;
        let zm = 0; for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++){ const q = autoProf(z, ix + c, iy + b); if (q > zm) zm = q; }
        if (w > zm + 0.0015 + 0.0007 * w){ if (s.ref) caches++; continue; }
        out.push({P, x: s.ax + s.dx * u, y: s.ay + s.dy * u, tx, ty, ie: s.ie, ref: s.ref, C: []});
      }
    }
    // LE POIDS PAR DIRECTION : 100 points sur de longues arêtes parallèles ne doivent pas écraser les 10 points d'un bout.
    // Chaque direction d'arête pèse autant (pour la pièce repère d'un côté, pour les autres pièces de l'autre).
    for (const ref of [1, 0]){
      const nb = new Array(12).fill(0); let nd = 0, n = 0;
      for (const s of out) if (s.ref === ref){ s.dir = Math.min(11, Math.floor(((Math.atan2(s.ty, s.tx) % Math.PI + Math.PI) % Math.PI) / Math.PI * 12)); n++; if (!nb[s.dir]++) nd++; }
      for (const s of out) if (s.ref === ref) s.pd = Math.max(0.3, Math.min(6, n / nd / nb[s.dir])) * (ref ? 1 : pa);
    }
    out.caches = caches; out.nref = out.reduce((t0, s) => t0 + s.ref, 0); out.naut = out.length - out.nref;
    return out;
  }
  /* la recherche : en travers de chaque point (± K pas), les endroits où le gris change d'un coup (un bord). On garde les 4
     plus nets : le bon se choisit ensuite avec tous les autres points (c'est la pose qui décide). */
  function autoBords(E, z, pas, K, bord){                  // (bord, v1.0.80 : la recherche peut dépasser de l'image - ce qui dépasse n'est pas lu, le reste l'est)
    const fw = z.fw, fh = z.fh, px = pxA, n = 2 * K + 3, g = new Float32Array(n), D = new Float32Array(n);
    const gris = (x, y) => {
      const xf = x - 0.5, yf = y - 0.5, x0 = Math.floor(xf), y0 = Math.floor(yf);
      if (x0 < 0 || y0 < 0 || x0 >= fw - 1 || y0 >= fh - 1) return -1;
      const ax = xf - x0, ay = yf - y0, i = (y0 * fw + x0) * 4 + 3, j = i + fw * 4;
      return (px[i] * (1 - ax) + px[i + 4] * ax) * (1 - ay) + (px[j] * (1 - ax) + px[j + 4] * ax) * ay;
    };
    for (const s of E){
      const nx = -s.ty, ny = s.tx; let ok = true; s.C = [];
      for (let k = 0; k < n && ok; k++){
        const c = (k - K - 1) * pas; let t0 = 0;
        for (let j = -2; j <= 2; j++){ const q = gris(s.x + nx * c + s.tx * j * 1.5, s.y + ny * c + s.ty * j * 1.5); if (q < 0){ if (bord) t0 = -1e9; else ok = false; break; } t0 += q; }
        g[k] = t0 < 0 ? -1 : t0 / 5;
      }
      if (!ok) continue;
      let mx = 0;
      for (let k = 1; k < n - 1; k++){ D[k] = g[k + 1] < 0 || g[k - 1] < 0 ? 0 : g[k + 1] - g[k - 1]; if (Math.abs(D[k]) > mx) mx = Math.abs(D[k]); }
      const seuil = Math.max(AUTO.seuil, 0.14 * mx), C = [];
      for (let k = 2; k < n - 2; k++){
        const a0 = Math.abs(D[k]), am = Math.abs(D[k - 1]), ap = Math.abs(D[k + 1]);
        if (a0 < seuil || a0 < am || a0 <= ap || (s.pol && (D[k] > 0 ? 1 : -1) !== s.pol)) continue;      // (s.pol, v1.0.80 : le sens du bord attendu - voir autoPol)
        const den = am - 2 * a0 + ap;
        C.push({d: (k - K - 1 + (den < -1e-6 ? 0.5 * (am - ap) / den : 0)) * pas, f: D[k]});
      }
      C.sort((p, q) => Math.abs(q.f) - Math.abs(p.f));
      s.C = C.slice(0, 5);
    }
  }
  /* UN BORD DE L'IMAGE NE SERT QU'À UNE ARÊTE : si 2 arêtes voisines (parallèles, à quelques pixels) trouvent le même bord, il va à
     celle qui en est le plus près ; l'autre le perd (sinon elle tirerait la pose vers ce bord qui n'est pas le sien). */
  function autoUnique(E){
    const prise = new Map(), cle = (x, y) => Math.round(x / 2) + "," + Math.round(y / 2);
    const proche = s => { let b = null; for (const c of s.C) if (Math.abs(c.d) <= 4 && (!b || Math.abs(c.d) < Math.abs(b.d))) b = c; return b; };
    for (const s of E){
      const c = proche(s); if (!c) continue;
      const k = cle(s.x - s.ty * c.d, s.y + s.tx * c.d), q = prise.get(k);
      if (!q || (q.ie !== s.ie && Math.abs(c.d) < Math.abs(q.d))) prise.set(k, {ie: s.ie, d: c.d});
    }
    for (const s of E){
      const c = proche(s); if (!c) continue;
      const mx = s.x - s.ty * c.d, my = s.y + s.tx * c.d;
      for (const [ox, oy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]){
        const q = prise.get(cle(mx + ox, my + oy));
        if (q && q.ie !== s.ie && Math.abs(q.d) < Math.abs(c.d) - 0.3){ s.C = s.C.filter(x => x !== c); break; }
      }
    }
  }
  /* chaque bord trouvé devient un PLAN du monde : il passe par l'œil et par le bord vu dans l'image. -> les observations */
  function autoPlans(E, z){
    const vu = S.vue, Rc = vu.Rc, Pm = vu.P, W = S.cssW, H = S.cssH, o = vu.oeil.slice(), sa = 1 / (Pm[5] * H / 2 * z.sy), out = [];
    const ray = (fx, fy) => { const cx = ((z.x + fx / z.sx) / W * 2 - 1 + Pm[8]) / Pm[0], cy = (1 - (z.y + z.h - fy / z.sy) / H * 2 + Pm[9]) / Pm[5];
      return [Rc[0] * cx + Rc[1] * cy - Rc[2], Rc[3] * cx + Rc[4] * cy - Rc[5], Rc[6] * cx + Rc[7] * cy - Rc[8]]; };
    for (const s of E){
      if (!s.C.length) continue;
      const nx = -s.ty, ny = s.tx, C = [];
      for (const c of s.C){
        const mx = s.x + nx * c.d, my = s.y + ny * c.d, r1 = ray(mx - s.tx * 20, my - s.ty * 20), r2 = ray(mx + s.tx * 20, my + s.ty * 20);
        const N = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]], l = Math.hypot(N[0], N[1], N[2]) || 1;
        C.push({N: [N[0] / l, N[1] / l, N[2] / l], f: c.f});
      }
      out.push({P: s.P, o, C, sa, ie: s.ie, pd: s.pd, ref: s.ref});
    }
    return out;
  }
  /* les équations normales (robustes) de la pose pour des plans : écart = N·(R·P + T - œil). Chaque point prend, de ses bords
     possibles, celui qui colle le mieux à la pose en cours ; un point loin de tous ses bords ne tire presque plus (Huber),
     puis plus du tout. sig : l'écart admis, en pixels. */
  function autoEq(L, R, T, sig, avecH, ret, fin, su, axe){
    const H = avecH ? new Array(36).fill(0) : null, g = avecH ? new Array(6).fill(0) : null, k = 2, km = 6, ct = 3, ct2 = ct * ct / 3;
    const bs = [0, 0, 0, 0, 0, 0]; let cout = 0, cs = 0, gs = 0;
    if (su){                                              // CE QU'ON SAIT DÉJÀ (su.L : l'information gardée des endroits d'où on a vu la pièce ; su.R, su.T : la pose d'alors)
      const D = mul3(R, [su.R[0], su.R[3], su.R[6], su.R[1], su.R[4], su.R[7], su.R[2], su.R[5], su.R[8]]);
      const d = [(D[7] - D[5]) / 2, (D[2] - D[6]) / 2, (D[3] - D[1]) / 2, T[0] - su.T[0], T[1] - su.T[1], T[2] - su.T[2]];
      for (let i = 0; i < 6; i++){ let q = 0; for (let j = 0; j < 6; j++) q += su.L[i * 6 + j] * d[j]; cout += d[i] * q; if (avecH) g[i] += q; }
      if (avecH) for (let i = 0; i < 6; i++) for (let j = i; j < 6; j++) H[i * 6 + j] += su.L[i * 6 + j];
    }
    if (ret) for (const q of ret.pts){                    // LA RETENUE : chaque coin de la pièce repère reste près d'où il était (à « ret.px » pixels) -
      const X = rot3(R, q.P), r = [X[0] + T[0] - q.X0[0], X[1] + T[1] - q.X0[1], X[2] + T[2] - q.X0[2]], w = 1 / (q.s * q.s);      // sinon la pose part au loin là où l'image ne la tient pas
      cout += w * (r[0] * r[0] + r[1] * r[1] + r[2] * r[2]);
      if (!avecH) continue;
      const J = [[0, X[2], -X[1], 1, 0, 0], [-X[2], 0, X[0], 0, 1, 0], [X[1], -X[0], 0, 0, 0, 1]];
      for (let c = 0; c < 3; c++) for (let i = 0; i < 6; i++){ g[i] += w * J[c][i] * r[c]; for (let j = i; j < 6; j++) H[i * 6 + j] += w * J[c][i] * J[c][j]; }
    }
    for (const o of L){
      const X = rot3(R, o.P), qx = X[0] + T[0] - o.o[0], qy = X[1] + T[1] - o.o[1], qz = X[2] + T[2] - o.o[2];
      const sg = o.sa * Math.max(0.2, Math.hypot(qx, qy, qz)) * sig;
      let e = 1e9, N = null;
      for (const c of o.C){ const ec = c.N[0] * qx + c.N[1] * qy + c.N[2] * qz; if (Math.abs(ec) < Math.abs(e)){ e = ec; N = c.N; } }
      const u = e / sg, au = Math.abs(u), pd = o.pd || 1;
      let w;
      if (fin){                                           // (Tukey : au-delà de 3 fois l'écart admis, le point ne compte plus - une pièce mal posée ne tire pas)
        if (au >= ct){ cout += ct2 * pd; continue; }
        const q = 1 - u * u / (ct * ct); cout += ct2 * (1 - q * q * q) * pd; w = q * q;
      } else {
        if (au >= km){ cout += (2 * k * km - k * k) * pd; continue; }
        cout += (au <= k ? u * u : 2 * k * au - k * k) * pd; w = au <= k ? 1 : k / au;
      }
      w *= pd / (sg * sg);
      const J = [X[1] * N[2] - X[2] * N[1], X[2] * N[0] - X[0] * N[2], X[0] * N[1] - X[1] * N[0], N[0], N[1], N[2]];
      if (axe){ const js = (qx * axe[0] + qy * axe[1] + qz * axe[2]) * (N[0] * axe[0] + N[1] * axe[1] + N[2] * axe[2]); cs += w * js * js; gs += w * js * e; for (let i = 0; i < 6; i++) bs[i] += w * J[i] * js; }
      if (!avecH) continue;
      for (let i = 0; i < 6; i++){ g[i] += w * J[i] * e; for (let j = i; j < 6; j++) H[i * 6 + j] += w * J[i] * J[j]; }
    }
    /* L'ÉCHELLE DE L'IMAGE N'EST PAS SÛRE (l'optique du téléphone à 1 % près, des bords un peu en dedans ou en dehors des arêtes) :
       ce qu'une vue dit de la PROFONDEUR par la seule taille de la pièce à l'écran ne vaut donc pas ce que ses points semblent
       dire. On retire des équations ce qui tient à l'échelle (une inconnue de plus par vue, éliminée) : la profondeur se trouve
       alors en regardant d'un autre endroit, pas en se fiant à la taille. */
    if (axe && cs > 0){
      const den = cs + 1 / (AUTO.echelle * AUTO.echelle); cout -= gs * gs / den;
      if (avecH) for (let i = 0; i < 6; i++){ g[i] -= bs[i] * gs / den; for (let j = i; j < 6; j++) H[i * 6 + j] -= bs[i] * bs[j] / den; }
    }
    if (H) for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) H[i * 6 + j] = H[j * 6 + i];
    return {H, g, cout};
  }
  function autoRetenue(v, R0, T0, z, px){                 // (les 8 coins de la boîte de la pièce repère, là où ils sont au départ)
    const o = S.vue.oeil, sa = 1 / (S.vue.P[5] * S.cssH / 2 * z.sy);
    return {pts: v.auto.boiteM.map(P => { const X = rot3(R0, P), X0 = [X[0] + T0[0], X[1] + T0[1], X[2] + T0[2]]; return {P, X0, s: px * sa * Math.max(0.3, Math.hypot(X0[0] - o[0], X0[1] - o[1], X0[2] - o[2]))}; })};
  }
  function autoSol(L, R0, T0, sig, tours, ret, fin, su){ // (Levenberg-Marquardt, comme « ajuster »)
    const axe = su && !su.libre ? S.vue.avant : null;     // (avec ce qu'on sait d'autres endroits : la taille à l'écran ne décide plus de la profondeur)
    let R = R0.slice(), T = T0.slice(), lam = 1e-3, E = autoEq(L, R, T, sig, true, ret, fin, su, axe);
    for (let it = 0; it < tours; it++){
      const A = E.H.slice(); for (let i = 0; i < 6; i++) A[i * 6 + i] = A[i * 6 + i] * (1 + lam) + 1e-9;
      const inv = inverse6(A); if (!inv) break;
      const x = new Array(6).fill(0); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) x[i] -= inv[i * 6 + j] * E.g[j];
      const R2 = mul3(expRot([x[0], x[1], x[2]]), R), T2 = [T[0] + x[3], T[1] + x[4], T[2] + x[5]], E2 = autoEq(L, R2, T2, sig, true, ret, fin, su, axe);
      if (E2.cout <= E.cout){ R = R2; T = T2; E = E2; lam = Math.max(lam / 4, 1e-7); if (Math.hypot(x[0], x[1], x[2]) < 2e-6 && Math.hypot(x[3], x[4], x[5]) < 2e-6) break; }
      else { lam *= 8; if (lam > 1e7) break; }
    }
    return {R, T, cout: E.cout};
  }
  /* le bilan d'une pose : combien de points de la PIÈCE REPÈRE sont sur un bord (à 1,5 pixel près), leur écart moyen, sur
     combien d'arêtes différentes ; « dans » : tous les points gardés (ceux des autres pièces aussi, avec leur petit poids) */
  function autoBilan(L, R, T){
    let nin = 0, s2 = 0, nref = 0; const dans = [], ar = new Map();
    for (const o of L){
      const X = rot3(R, o.P), qx = X[0] + T[0] - o.o[0], qy = X[1] + T[1] - o.o[1], qz = X[2] + T[2] - o.o[2], ro = Math.max(0.2, Math.hypot(qx, qy, qz));
      let e = 1e9, cb = null;
      for (const c of o.C){ const ec = c.N[0] * qx + c.N[1] * qy + c.N[2] * qz; if (Math.abs(ec) < Math.abs(e)){ e = ec; cb = c; } }
      const u = e / (o.sa * ro); if (o.ref) nref++;
      if (Math.abs(u) > AUTO.dedans) continue;
      dans.push({P: o.P, o: o.o, C: [cb], sa: o.sa, ie: o.ie, pd: o.pd, ref: o.ref});
      if (o.ref){ nin++; s2 += u * u; ar.set(o.ie, (ar.get(o.ie) || 0) + 1); }
    }
    let nar = 0; for (const c of ar.values()) if (c >= 2) nar++;
    return {nin, nref, rms: nin ? Math.sqrt(s2 / nin) : 9, dans, nar};
  }
  function autoCompte(L, R, T, tol){                      // le poids des points qui sont sur un bord (à « tol » pixels près)
    let n = 0;
    for (const o of L){
      const X = rot3(R, o.P), qx = X[0] + T[0] - o.o[0], qy = X[1] + T[1] - o.o[1], qz = X[2] + T[2] - o.o[2], lim = tol * o.sa * Math.max(0.2, Math.hypot(qx, qy, qz));
      for (const c of o.C) if (Math.abs(c.N[0] * qx + c.N[1] * qy + c.N[2] * qz) <= lim){ n += o.pd || 1; break; }
    }
    return n;
  }
  /* ce que les points trouvés laissent flotter (m) : le pire coin d'une boîte (la pièce repère, ou tout l'assemblage) */
  function autoFlou(L, R, T, boite, sig, oeil){          // (oeil donné : seulement ce qui flotte EN TRAVERS du regard)
    const E = autoEq(L, R, T, sig, true, null, true), inv = inverse6(E.H); if (!inv) return 9;
    let pire = 0;
    for (const b of boite){
      const X = rot3(R, b), J = [[0, X[2], -X[1], 1, 0, 0], [-X[2], 0, X[0], 0, 1, 0], [X[1], -X[0], 0, 0, 0, 1]]; let tr = 0;
      for (const r of J) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) tr += r[i] * inv[i * 6 + j] * r[j];
      if (!(tr >= 0)) return 9;
      if (oeil){
        const d = [X[0] + T[0] - oeil[0], X[1] + T[1] - oeil[1], X[2] + T[2] - oeil[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, jd = [0, 1, 2, 3, 4, 5].map(i => (J[0][i] * d[0] + J[1][i] * d[1] + J[2][i] * d[2]) / l);
        let vd = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) vd += jd[i] * inv[i * 6 + j] * jd[j];
        tr = Math.max(0, tr - vd);
      }
      if (tr > pire) pire = tr;
    }
    return Math.sqrt(pire);
  }
  /* LE PREMIER JET : avant d'ajuster finement, de combien le contour doit-il glisser, tourner (à plat) et grossir pour que le
     plus de points possible tombent sur un bord ? Chaque bord possible VOTE pour tous les glissements qui le mettraient sous
     son point (une droite, comme dans une transformée de Hough) ; le glissement le plus voté gagne. C'est ce qui fait que le
     contour « accroche » même posé à peu près. */
  function autoPente(E){                                  // de combien les vrais bords penchent par rapport au contour (rad) : 2 points voisins d'une même arête votent
    const nb = 49, pasA = 0.00875, H = new Float32Array(nb); let av = null;
    for (const s of E){
      if (av && av.ie === s.ie && s.C.length && av.C.length){
        const L = Math.hypot(s.x - av.x, s.y - av.y);
        if (L > 2 && L < 40) for (const p of av.C) for (const q of s.C){ const k = Math.round(Math.atan2(q.d - p.d, L) / pasA) + 24; if (k >= 0 && k < nb) H[k] += Math.min(s.pd, av.pd); }
      }
      av = s;
    }
    let kb = 24, mb = -1;
    for (let k = 1; k < nb - 1; k++){ const m = (H[k - 1] + 2 * H[k] + H[k + 1]) * (1 - 0.004 * Math.abs(k - 24)); if (m > mb){ mb = m; kb = k; } }
    return (kb - 24) * pasA;
  }
  function autoGros(E, G, pas){                            // (pas, v1.0.80 : les cases du vote sont à la mesure du pas de recherche - 3 pixels pour un pas de 2)
    let cx = 0, cy = 0, n = 0; for (const s of E){ cx += s.x; cy += s.y; n++; } cx /= n || 1; cy /= n || 1;
    const B = 1.5 * (pas || 2), h = Math.ceil(G / B), m = 2 * h + 1, acc = new Float32Array(m * m), lis = new Float32Array(m * m), pente = pas > 3 ? 0 : autoPente(E), out = [];
    for (const th of Math.abs(pente) < 0.012 ? [0] : [0, pente]) for (const sg of [1, 0.93, 1.075, 0.86, 1.16, 0.8, 1.25]){
      acc.fill(0); const c = Math.cos(th) * sg, si = Math.sin(th) * sg, pen = 1 - 0.02 * (Math.abs(th) / 0.18 + Math.abs(Math.log(sg)) / 0.223);      // (à égalité : le moins de changement)
      for (const s of E){
        if (!s.C.length) continue;
        const nx = -s.ty, ny = s.tx, rx = s.x - cx, ry = s.y - cy, b = nx * (c * rx - si * ry - rx) + ny * (si * rx + c * ry - ry), nc = Math.min(4, s.C.length);
        for (let q = 0; q < nc; q++){
          const r = s.C[q].d - b;
          if (Math.abs(nx) >= Math.abs(ny)){ for (let j = 0; j < m; j++){ const i = Math.round((r - ny * (j - h) * B) / nx / B + h); if (i >= 0 && i < m) acc[j * m + i] += s.pd; } }
          else for (let i = 0; i < m; i++){ const j = Math.round((r - nx * (i - h) * B) / ny / B + h); if (j >= 0 && j < m) acc[j * m + i] += s.pd; }
        }
      }
      let b1 = null, b2 = null;                           // les 2 meilleurs glissements de ce tour (à 15 pixels l'un de l'autre au moins)
      for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++){
        const q = j * m + i, tx = (i - h) * B, ty = (j - h) * B;
        lis[q] = (acc[q - m - 1] + acc[q - m] + acc[q - m + 1] + acc[q - 1] + acc[q] + acc[q + 1] + acc[q + m - 1] + acc[q + m] + acc[q + m + 1]) * (1 - (pas > 3 ? 0.0036 / B : 0.0012) * Math.hypot(tx, ty)) * pen;
        if (!b1 || lis[q] > b1.n) b1 = {n: lis[q], th, sg, tx, ty};
      }
      for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++){
        const q = j * m + i, tx = (i - h) * B, ty = (j - h) * B;
        if (Math.hypot(tx - b1.tx, ty - b1.ty) >= 5 * B && (!b2 || lis[q] > b2.n)) b2 = {n: lis[q], th, sg, tx, ty};
      }
      out.push(b1); if (b2) out.push(b2);
      if (pas > 3 && b2){                                // (v1.0.80, reprise à grands pas : un 3e glissement par tour, loin des 2 premiers)
        let b3 = null;
        for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++){ const q = j * m + i, tx = (i - h) * B, ty = (j - h) * B;
          if (Math.hypot(tx - b1.tx, ty - b1.ty) >= 5 * B && Math.hypot(tx - b2.tx, ty - b2.ty) >= 5 * B && (!b3 || lis[q] > b3.n)) b3 = {n: lis[q], th, sg, tx, ty}; }
        if (b3) out.push(b3);
      }
    }
    out.sort((p, q) => q.n - p.n);
    if (pas > 3){ const g = []; for (const q of out) if (g.length < 6 && g.every(o => Math.hypot(o.tx - q.tx, o.ty - q.ty) >= 5 * B)) g.push(q); return g; }      // (v1.0.80 : des ENDROITS différents - le même à 4 échelles n'en fait qu'un)
    return out.slice(0, 4);
  }
  function autoGlisser(g, z, R0, T0, E){                  // le premier jet, appliqué à la pose (autour du milieu des points, à sa profondeur)
    const Pm = [0, 0, 0]; for (const s of E){ Pm[0] += s.P[0] / E.length; Pm[1] += s.P[1] / E.length; Pm[2] += s.P[2] / E.length; }
    const X = rot3(R0, Pm), o = S.vue.oeil, Rc = S.vue.Rc; X[0] += T0[0]; X[1] += T0[1]; X[2] += T0[2];
    const d = [X[0] - o[0], X[1] - o[1], X[2] - o[2]], ro = Math.hypot(d[0], d[1], d[2]) || 1, ax = [d[0] / ro, d[1] / ro, d[2] / ro];
    const Rt = expRot([-ax[0] * g.th, -ax[1] * g.th, -ax[2] * g.th]), ro2 = ro / g.sg, k = ro2 / (S.vue.P[5] * S.cssH / 2 * z.sy);
    const X2 = [o[0] + ax[0] * ro2 + (Rc[0] * g.tx + Rc[1] * g.ty) * k, o[1] + ax[1] * ro2 + (Rc[3] * g.tx + Rc[4] * g.ty) * k, o[2] + ax[2] * ro2 + (Rc[6] * g.tx + Rc[7] * g.ty) * k];
    const q = rot3(Rt, [T0[0] - X[0], T0[1] - X[1], T0[2] - X[2]]);
    return {R: mul3(Rt, R0), T: [X2[0] + q[0], X2[1] + q[1], X2[2] + q[2]]};
  }
  /* LA VALLÉE. Une seule vue ne dit pas tout d'une pièce : un limon peut reculer en pivotant, glisser le long de lui-même ou
     rouler sur lui-même sans que SES arêtes quittent leurs bords dans l'image (essayé : le même soutien, 206 points sur 215,
     à la vraie place et 13 cm plus loin). Ce sont les AUTRES pièces qui tranchent : à la vraie place, bien plus de leurs points
     tombent sur un bord (77 sur 121, contre 49 sur 125 à la fausse). Mais le calcul, parti d'un côté, ne saute pas tout seul de
     l'autre (les marches se ressemblent toutes : chaque arête trouve un bord voisin). On essaie donc plusieurs départs le long
     de ce que la pièce repère ne retient pas - les directions faibles de ses propres équations -, on aligne depuis chacun, et
     on garde la pose où le plus de points de TOUT l'assemblage sont sur un bord. S'il n'y a pas mieux, nettement : rien ne change. */
  function autoPropres(A){                                // (Jacobi : valeurs et vecteurs propres d'une matrice symétrique 6 x 6 ; vecteur k = colonne k de vec)
    const n = 6, a = A.slice(), V = new Array(36).fill(0); for (let i = 0; i < n; i++) V[i * n + i] = 1;
    let dg = 0; for (let i = 0; i < n; i++) dg += a[i * n + i] * a[i * n + i];
    for (let tour = 0; tour < 40; tour++){
      let hors = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) hors += a[i * n + j] * a[i * n + j];
      if (!(hors > 1e-24 * (dg + 1e-300))) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++){
        const apq = a[p * n + q]; if (apq === 0) continue;
        const th = (a[q * n + q] - a[p * n + p]) / (2 * apq), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), sn = t * c;
        for (let k = 0; k < n; k++){ const x = a[k * n + p], y = a[k * n + q]; a[k * n + p] = c * x - sn * y; a[k * n + q] = sn * x + c * y; }
        for (let k = 0; k < n; k++){ const x = a[p * n + k], y = a[q * n + k]; a[p * n + k] = c * x - sn * y; a[q * n + k] = sn * x + c * y; }
        for (let k = 0; k < n; k++){ const x = V[k * n + p], y = V[k * n + q]; V[k * n + p] = c * x - sn * y; V[k * n + q] = sn * x + c * y; }
      }
    }
    return {val: [0, 1, 2, 3, 4, 5].map(i => a[i * n + i]), vec: V};
  }
  const ETAPES_FINES = [[1, 10, 1.5, 8], [1, 5, 1, 10]], ETAPES_SERREES = [[1, 5, 1, 10]], ETAPES_LARGES = [[2, 24, 3, 10], [2, 10, 2.5, 8], [1, 9, 1.5, 8], [1, 5, 1, 10]];
  function autoEtapes(v, z, R, T, Rz, Tz, etapes){      // (les étapes fines depuis une pose donnée, sur l'image déjà lue) -> {R, T, E, L} ou null
    let E = null, L = null;
    for (const [pas, K, sig, tours] of etapes){
      E = autoPoints(v, z, R, T, Rz, Tz, (K + 2) * pas + 4, AUTO.autres); if (E.nref < 12) return null;
      autoBords(E, z, pas, K); if (pas === 1) autoUnique(E); L = autoPlans(E, z); if (L.length < 10) return null;
      let s = autoSol(L, R, T, sig, tours, autoRetenue(v, R, T, z, K > 6 ? 12 : 5), false, null); R = s.R; T = s.T;
      if (K <= 6){ s = autoSol(L, R, T, sig, tours, autoRetenue(v, R, T, z, 5), true, null); R = s.R; T = s.T; }
    }
    return {R, T, E, L};
  }
  function autoSoutien(v, z, R, T, Rz, Tz){             // combien de points qu'on devrait voir sont sur un bord (à 1,5 pixel) : la pièce repère, les autres
    const E = autoPoints(v, z, R, T, Rz, Tz, 9, AUTO.autres); autoBords(E, z, 1, 3); autoUnique(E);
    const o = {ref: 0, nref: 0, aut: 0, naut: 0};
    for (const s of E){ let ok = false; for (const c of s.C) if (Math.abs(c.d) <= 1.5){ ok = true; break; } if (s.ref){ o.nref++; if (ok) o.ref++; } else { o.naut++; if (ok) o.aut++; } }
    return o;
  }
  function autoFaibles(v, dansRef, R, T){               // les 6 directions de la pose, de celle que la pièce repère retient le moins à celle qu'elle tient le mieux
    const H = autoEq(dansRef, R, T, 1, true, null, true).H;
    let bras = 0.3; for (const q of v.boite){ const X = mdl(v, q); bras = Math.max(bras, Math.hypot(X[0], X[1], X[2])); }      // (une rotation se compte par ce qu'elle déplace au coin le plus loin)
    const Hs = H.slice(); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) Hs[i * 6 + j] /= (i < 3 ? bras : 1) * (j < 3 ? bras : 1);
    const pr = autoPropres(Hs);
    return [0, 1, 2, 3, 4, 5].sort((p, q) => pr.val[p] - pr.val[q]).map(k => ({
      sens: Math.sqrt(Math.max(0, pr.val[k]) / dansRef.length),      // (pixels d'écart de la pièce repère par mètre de déplacement dans cette direction)
      w: [0, 1, 2].map(i => pr.vec[i * 6 + k] / bras), d: [3, 4, 5].map(i => pr.vec[i * 6 + k])}));      // (rotation et glissement pour 1 m dans cette direction)
  }
  const autoPousser = (R, T, f, m) => ({R: mul3(expRot([f.w[0] * m, f.w[1] * m, f.w[2] * m]), R), T: [T[0] + f.d[0] * m, T[1] + f.d[1] * m, T[2] + f.d[2] * m]});
  /* LES AUTRES PIÈCES SONT-ELLES VRAIMENT D'ACCORD ? Dans une image pleine de bords (des marches, des solives, des barreaux), la
     moitié des points tombent sur un bord PAR HASARD, où qu'on mette l'assemblage (essayé : 50 % à 8 cm de la vraie place, 75 %
     à la vraie). On mesure donc ce hasard dans la même image : la part des points des autres pièces sur un bord ICI, et la même
     part À CÔTÉ - l'assemblage poussé de 5 puis 10 cm le long de ce que la pièce repère ne retient pas. D'accord = nettement
     mieux ici qu'à côté (15 points de pourcentage). Sinon les autres pièces ne prouvent rien : c'est à la pièce repère de tenir
     la pose à elle seule, ou rien n'accroche. */
  function autoAccord(v, z, R, T, Rz, Tz, b){
    const dansRef = b.dans.filter(o => o.ref); if (dansRef.length < 12) return {sur: false, ici: 0, cote: 0};
    const s0 = autoSoutien(v, z, R, T, Rz, Tz); if (s0.naut < 12) return {sur: false, ici: 0, cote: 0};
    const F = autoFaibles(v, dansRef, R, T), ici = s0.aut / s0.naut, P = [];
    for (const [k, m] of [[0, -1], [0, 1], [1, -1], [1, 1], [0, -2], [0, 2]]){
      const q = autoPousser(R, T, F[k], m * AUTO.valleePas), s = autoSoutien(v, z, q.R, q.T, Rz, Tz);
      if (s.naut >= 12) P.push(s.aut / s.naut);
    }
    if (P.length < 3) return {sur: false, ici, cote: 0};
    P.sort((p, q) => p - q); const cote = P[P.length >> 1];
    return {sur: ici >= cote + AUTO.accord, ici, cote};
  }
  function autoVallee(v, z, R, T, Rz, Tz, b){
    const a = v.auto, h0 = performance.now(), dansRef = b.dans.filter(o => o.ref); if (dansRef.length < 12) return null;
    const F = autoFaibles(v, dansRef, R, T);
    const s0 = autoSoutien(v, z, R, T, Rz, Tz); let best = {R, T, s: s0, E: null, L: null}, essais = 0;
    // on compare des PARTS, pas des nombres : une pose qui fait entrer plus de points dans l'image n'en est pas meilleure pour autant
    // (essayé : 71 points sur 86 « battaient » 59 sur 66, et l'assemblage sautait de 18 mm au moment d'accrocher).
    const pr0 = s0.ref / Math.max(1, s0.nref), pa = s => s.naut >= 12 ? s.aut / s.naut : 0;
    const mieux = (s, que) => s.nref >= 0.7 * s0.nref && s.ref / Math.max(1, s.nref) >= pr0 - 0.04 && pa(s) > pa(que);
    const pasDe = f => { const p = Math.min(AUTO.valleePas, 1.5 / Math.max(f.sens, 1e-9)); return p < 0.010 ? 0 : p; };      // (0 : direction bien tenue par la pièce repère, rien à essayer)
    const essayer = (q, loc) => {
      const r = autoEtapes(v, z, q.R, q.T, Rz, Tz, ETAPES_FINES); essais++; if (!r) return loc;
      const s = autoSoutien(v, z, r.R, r.T, Rz, Tz);
      return mieux(s, loc.s) ? {R: r.R, T: r.T, s, E: r.E, L: r.L} : loc;
    };
    // 1) LES 2 DIRECTIONS LES PLUS FAIBLES ENSEMBLE : une grille de départs tous les 5 cm (jusqu'à 10 cm dans les 2, 15 cm dans une
    //    seule). Une à la fois ne suffit pas (essayé, une solive dont on ne voit que les longues arêtes : la vraie place était à
    //    25 mm dans l'une ET 58 mm dans l'autre - aucun départ en ligne droite n'y tombait).
    const p1 = pasDe(F[0]), p2 = pasDe(F[1]);
    if (p1){
      const dep = best; let loc = best;
      for (let m1 = -3; m1 <= 3; m1++) for (let m2 = -3; m2 <= 3; m2++){
        if ((!m1 && !m2) || (m2 && !p2) || (Math.max(Math.abs(m1), Math.abs(m2)) === 3 && m1 && m2)) continue;      // (les coins à 15 cm : non)
        const q1 = autoPousser(dep.R, dep.T, F[0], m1 * p1);
        loc = essayer(m2 ? autoPousser(q1.R, q1.T, F[1], m2 * p2) : q1, loc);
      }
      best = loc;
    }
    // 2) puis les directions suivantes, une à une, depuis le meilleur
    for (const f of F.slice(2, AUTO.valleeDirs + 1)){
      const pas = pasDe(f); if (!pas) continue;
      const dep = best; let loc = best;
      for (const m of [-1, 1, -2, 2, -3, 3]) loc = essayer(autoPousser(dep.R, dep.T, f, m * pas), loc);
      best = loc;
    }
    const gagne = best.E && pa(best.s) >= pa(s0) + 0.12 && best.s.aut >= s0.aut + 6;      // (un gain NET : 12 points de pourcentage et 6 points de plus au moins)
    a.vallee = {essais, de: [s0.ref, s0.nref, s0.aut, s0.naut], a: [best.s.ref, best.s.nref, best.s.aut, best.s.naut], gagne: !!gagne, bouge: gagne ? autoBouge(v, R, T, best.R, best.T) : 0, ms: performance.now() - h0};
    return gagne ? best : null;
  }
  /* ================================================================ (v1.0.80) VERROUILLÉ : LE DESSIN SUIT LA VRAIE PIÈCE, ET L'APPLICATION LE DIT QUAND ELLE NE LE TIENT PLUS
     Jean-Julien 2026-12-25 13:41 (vidéo de son essai de la 1.0.79 sur sa table de cuisine) : « Il a encore beaucoup d'amélioration a faire, regarde le
     video » ; 14:12 : « Faut garder en tête que la majorité des assemblages sera sur des tables, ou dehors ou en chantier je ne sais pas trop où ».
     CE QUE SA VIDÉO MONTRAIT (mesuré sur ses images, avec la patte de sa table - 1 3/4 po - comme règle) :
     - 1:20 -> 1:27, verrouillé, le téléphone à 30 cm d'un coin : le dessin décroche de 5 à 8 cm en 3 secondes ; l'application met 7 secondes à s'en
       rendre compte (« Le repère du téléphone a sauté »), puis recommence les 3 coins depuis zéro - 39 secondes -, et il faut verrouiller de nouveau ;
     - pendant tout ça, la pastille annonce ± 10 ou ± 20 mm, bien allumée.
     POURQUOI (ses images rejouées dans le faux téléphone - rejouer7.py -, lecture par lecture et point par point - voir_trace.py) :
     - CE QU'ON SAVAIT DE LA POSE CLOUAIT LE DESSIN AU REPÈRE DU TÉLÉPHONE : jusqu'à 6 vues pesaient contre l'image qu'on lit, dans toutes les directions -
       chaque lecture ne rattrapait qu'un septième de l'écart (voir autoRelache). Rejoué avec une pose « bien connue » comme sur son téléphone (verrouillé
       depuis longtemps, vu de tous les côtés), la 1.0.79 « tient » à chaque lecture et ne déplace le dessin de RIEN : il suit le glissement du téléphone ;
     - UNE LECTURE « TENAIT » AVEC UN SEUL BORD : 40 % des points sur le long bord de la table, pendant que le dessin glissait LE LONG de ce bord, l'autre
       bord du coin dessiné 9 cm à côté du vrai (voir autoVide) ;
     - LA REPRISE LARGE NE CHERCHAIT PAS ASSEZ LOIN DE PRÈS : ± 48 pixels, c'est ± 10 cm à 1,5 m mais ± 2 cm à 30 cm (voir autoLarges) ;
     - ELLE RETENTAIT TOUJOURS LE MÊME MAUVAIS ENDROIT : dans une image pleine de lignes parallèles (les planches du dessus, les joints du carrelage, une
       chaise à côté), plusieurs glissements mettent autant de bords sous le dessin (voir a.jetTour dans autoAligner, et autoPol) ;
     - 16 lectures ratées de suite, et tout repartait de zéro (autoDebut) : le verrouillage était perdu ;
     - la pastille ne se grisait qu'après 2 lectures RATÉES - pas quand on ne lisait pas, ni quand une lecture « tenait » de travers.
     LES RÈGLES (annoncées à 14:16, pour toutes les jobs, où que soit la pièce) :
     1. LE DESSIN SE RECALE BIEN PLUS SOUVENT ET SUIT L'IMAGE : une lecture toutes les 3 images (AUTO.tousPlace : 10 par seconde) ; la position connue est
        relâchée de ce que le téléphone a pu glisser, l'orientation tenue raide (autoRelache) ; de près la reprise large cherche à ± 10 cm (autoLarges) ;
     2. IL NE RESTE PLUS À CÔTÉ SANS LE SAVOIR : une arête bien visible de la pièce repère sans aucun bord sous elle (autoVide) -> à la 2e lecture, reprise
        large sur la même image ; toutes les 0,8 s (AUTO.jumMs) la pose est CONTRÔLÉE comme au placement (autoControle : les coins, la règle des jumelles) ;
        décalé d'un trait de plat mince, avec un coin en vue : on essaie le dessin décalé, gardé seulement si un coin s'y confirme (autoJumelles) ;
     3. LA PIÈCE PERDUE : la reprise large essaie les endroits possibles l'un après l'autre, ne garde que les bords du même sens (clair/foncé) qu'à la
        dernière lecture tenue, et n'est acceptée que CONTRÔLÉE (un coin confirmé, ou peu de déplacement) ; au bout de 1,2 s sans lecture qui tienne
        (AUTO.douteMs) le dessin s'estompe et on le dit ; au bout de 5 s (AUTO.perduMs) la recherche des 3 coins reprend - et dès qu'elle a replacé le
        dessin, il est DE NOUVEAU VERROUILLÉ, sans rien toucher (a.reverrou) ;
     4. LA PASTILLE SE GRISE dès qu'aucune lecture n'a tenu le dessin depuis 0,7 s (AUTO.fraisMs), ou qu'une arête reste dans le vide (a.videDit).
     MESURÉ (ses images de 1:20 à 1:28 rejouées, pose bien connue) : lectures qui tiennent le dessin : 8 sur 39 avant, 47 sur 71 ; le dessin reste sur la
     table jusqu'à 1:26 (un écart d'une seconde à 1:24) au lieu de décrocher à 1:21 ; à 1:27, quand il recule vite, il est perdu dans les deux versions -
     estompé, pastille grise, toujours verrouillé (avant : tout recommençait à zéro).
     PAS RÉGLÉ : le dessin « 2 cm trop haut » de 2:43. Sa table a un tablier sous le plateau : le dessous du plateau n'a pas de bord dans l'image, et décalé
     d'une épaisseur le dessin tient autant (60 à 75 % des points). Rejoué de 2:43 à 2:54, la 1.0.80 y reste comme la 1.0.79 (13 mm d'écart médian contre 17).
     ESSAYÉ ET REJETÉ, pour ne pas le refaire :
     - lire l'image MOINS FIN de près (un pixel du tampon = 1,5 mm sur la pièce) : 46 points au lieu de 215, la pose tourne de 10° en une seconde ;
     - compter les bords une épaisseur plus haut ou plus bas et prendre le mieux soutenu : sur sa table les deux se valent (gardé à part :
       outils_1080/suivi_1080_pas_avec_epaisseur.js). */
  function autoPres(v, R, T){                              // à quelle distance de l'œil est ce qu'on VOIT de la pièce repère (m) : le plus près de ses 27 points qui sont à l'écran
    const a = v.auto, o = S.vue.oeil, M = S.vue.PV; let d = 1e9, dc = 1e9;
    for (const c of a.grille || a.boiteM){
      const X = rot3(R, c); X[0] += T[0]; X[1] += T[1]; X[2] += T[2];
      const w = M[3] * X[0] + M[7] * X[1] + M[11] * X[2] + M[15], l = Math.hypot(X[0] - o[0], X[1] - o[1], X[2] - o[2]); if (l < dc) dc = l; if (w < 0.1) continue;
      const x = (M[0] * X[0] + M[4] * X[1] + M[8] * X[2] + M[12]) / w, y = (M[1] * X[0] + M[5] * X[1] + M[9] * X[2] + M[13]) / w;
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && l < d) d = l;
    }
    return Math.max(0.15, d < 1e8 ? d : dc);
  }
  /* LE DESSIN EST-IL SUR LE BON TRAIT ? (r : la lecture qui vient de tenir ; strict : une reprise large qui a déplacé le dessin)
     -> rien (on garde r), une lecture corrigée (le dessin décalé d'un trait, contrôlé), ou false (strict : refusée). */
  function autoJumelles(v, r, vp, strict){
    const a = v.auto, c = autoControle(v, r.z, r.R, r.T, vp); a.ctlCoins = c ? c.coins.length : 0; a.ctlLong = c ? Math.max(0, ...c.coins.map(q => q.long)) : 0;
    if (RA.essai) a.jumCtl = c ? [c.ok ? 1 : 0, c.coins.length, c.decal.length, Math.round(c.part * 100)] : null;
    if (c && c.coins.length){ a.jum = 0; return null; }      // un coin confirmé : le dessin est sur le bon trait
    if (!c || !c.decal.length){ a.jum = 0; return strict ? (c && c.ok ? null : false) : null; }      // (rien à juger d'ici)
    if (!strict && ++a.jum < 2) return null;               // (en suivant : 2 contrôles de suite - pas une image floue)
    let best = null;
    for (const d of c.decal){
      const dm = rot3(r.R, d), T2 = [r.T[0] + dm[0], r.T[1] + dm[1], r.T[2] + dm[2]];
      const q = autoEtapes(v, r.z, r.R, T2, r.R, r.T, ETAPES_FINES); if (!q) continue;
      const b = autoBilan(q.L, q.R, q.T); if (!(b.nin >= 20 && b.nin >= AUTO.partSuivi * q.E.nref && b.rms <= 1.15 && b.nar >= 2)) continue;
      const c2 = autoControle(v, r.z, q.R, q.T, vp); if (!c2 || !c2.ok || !c2.coins.length) continue;      // (gardé seulement si un coin s'y confirme)
      if (!best || c2.coins.length > best.n) best = {n: c2.coins.length, q, b, long: Math.max(0, ...c2.coins.map(o => o.long))};
    }
    if (!best) return strict ? false : null;
    a.jum = 0; a.jumFait = (a.jumFait || 0) + 1; a.ctlCoins = best.n; a.ctlLong = best.long;
    return Object.assign({}, r, {R: best.q.R, T: best.q.T, dans: best.b.dans, nin: best.b.nin, rms: best.b.rms, nar: best.b.nar, nvu: best.q.E.nref});
  }
  /* LA REPRISE LARGE, DE PRÈS : une étape de plus, à grands pas. La reprise large cherche à ± 48 pixels : ± 10 cm à 1,5 m de la pièce, mais ± 2 cm
     à 30 cm - et de près le suivi du téléphone glisse de 5 à 8 cm (sa vidéo). Quand 48 pixels valent moins de 6 cm sur la pièce (à moins de 90 cm), on
     cherche d'abord à ± 24 pas de 3 à 10 pixels : ± 10 cm (AUTO.largeMm), 5 fois plus loin au plus. Le vote (autoGros) trouve le glissement qui met le
     plus de bords sous le dessin ; les étapes habituelles finissent le travail. La recherche peut dépasser de l'image (autoBords, « bord »). */
  function autoLarges(v, z, R, T){
    const mm = autoPres(v, R, T) * 1000 / (S.vue.P[5] * S.cssH / 2 * z.sy), f = Math.min(5, AUTO.largeMm / (48 * mm));      // (mm : ce que vaut un pixel du tampon sur la pièce, au plus près)
    return f >= 1.6 ? [[2 * f, 24, 3, 10]].concat(ETAPES_LARGES) : ETAPES_LARGES;
  }
  /* UNE ARÊTE DANS LE VIDE ? (E : les points qu'on devrait voir ; b : le bilan de la pose.) Vrai si une direction d'arêtes de la pièce repère bien visible
     (8 points ou plus : l'arête, ses jumelles, le bord d'en face) n'a AUCUNE arête soutenue (moins du quart des points de chacune sur un bord).
     Sa vidéo, 1:22 : vu de près, le long bord de la table tenait le dessin (40 % des points sur un bord : la lecture « tient »), pendant que le dessin
     glissait LE LONG de ce bord - l'autre bord du coin dessiné 9 cm à côté du vrai, dans le vide. Rien ne le disait. */
  function autoVide(E, b){
    const vu = new Map();
    for (const s of E) if (s.ref){ let q = vu.get(s.ie); if (!q) vu.set(s.ie, q = {n: 0, k: 0, tx: s.tx, ty: s.ty}); q.n++; }
    for (const o of b.dans) if (o.ref){ const q = vu.get(o.ie); if (q) q.k++; }
    const A = [...vu.values()].filter(q => q.n >= 5);
    for (const q of A){
      let n = 0, mieux = 0;
      for (const t of A) if (Math.abs(t.tx * q.tx + t.ty * q.ty) > 0.97){ n += t.n; mieux = Math.max(mieux, t.k / t.n); }
      if (n >= 8 && mieux < 0.25) return true;
    }
    return false;
  }
  /* LE SENS DES BORDS. Un bord de l'image a un sens : clair d'un côté, foncé de l'autre. Chaque lecture qui tient note, pour chaque arête de la pièce repère,
     le sens du bord qu'elle a trouvé (a.pol). Quand le dessin est perdu, la reprise large cherche loin (± 10 cm) : elle ne retient, pour ces arêtes, que
     les bords du MÊME sens qu'il y a un instant (4 s au plus : AUTO.polMs - on n'a presque pas bougé). Sa vidéo, 1:25 : le bord gauche du dessus de la
     table (sol foncé -> bois clair) s'accrochait au bord d'une chaise voisine (bois clair -> sol foncé), 16 cm à côté. */
  function autoPol(v, E){
    const a = v.auto; if (!a.pol) return;
    for (const s of E){ if (!s.ref) continue; const q = a.pol.get(s.ie); if (q && (a.tImg || 0) - q.t <= AUTO.polMs) s.pol = q.s; }
  }
  /* CE QU'ON SAIT RETIENT LA POSE - MAIS LE REPÈRE DU TÉLÉPHONE GLISSE. Jusqu'à la 1.0.79, ce qu'on savait de la pose (jusqu'à 6 vues) pesait 6 fois plus
     que l'image qu'on lit, dans TOUTES les directions : chaque lecture ne rattrapait qu'un septième de l'écart. Le dessin suivait donc le glissement du
     téléphone avec une demi-seconde à une seconde de retard : à 5 cm par seconde (sa vidéo, de près), 3 cm de retard - les vrais bords sortent de la
     fenêtre de recherche (± 10 pixels), et plus rien ne tient. Or ce qui glisse, c'est la POSITION du repère du téléphone (des centimètres) ; son
     orientation, elle, ne bouge presque pas. Donc, pour la lecture fine :
     - la POSITION connue est relâchée de ce que le téléphone a pu glisser depuis la dernière lecture (AUTO.qT : 2 mm) : là où l'image voit bien, c'est
       elle qui décide, d'un coup ; là où elle ne voit rien (le long d'un bord, en profondeur), le dessin reste où le téléphone le porte ;
     - l'ORIENTATION est tenue raide (AUTO.qR : 0,05° par lecture) : une vue de près d'un seul coin ne fait plus basculer tout le dessin.
     (Essayé à la 1.0.78, sans les 2 autres règles d'aujourd'hui, et rejeté : le dessin glissait le long d'un bord droit vu de près et n'était pas rattrapé
     au coin. Maintenant l'arête dans le vide se voit - autoVide - et la reprise large va le chercher jusqu'à 10 cm.) */
  function autoRelache(L){
    const A = L.slice(); let tr = 0; for (let i = 0; i < 6; i++) tr += A[i * 7];
    for (let i = 0; i < 6; i++) A[i * 7] += 1e-9 * tr + 1e-9;
    const P = inverse6(A); if (!P) return L;
    for (let i = 3; i < 6; i++) P[i * 7] += AUTO.qT * AUTO.qT;
    const M = inverse6(P); if (!M || M.some(x => !isFinite(x))) return L;
    for (let i = 0; i < 3; i++) M[i * 7] += 1 / (AUTO.qR * AUTO.qR);
    return M;
  }
  /* UNE IMAGE : lire la zone, chercher les bords du plus large au plus fin, placer. -> {R, T, bon, nvu, nin, rms, dans…} */
  function autoAligner(v, R0, T0, vp, large, su){
    const a = v.auto, z = autoZone(v, R0, T0); if (!z) return null;
    const h0 = performance.now(), tps = {};
    autoLire(v, z, R0, T0, vp); tps.lire = performance.now() - h0;
    if (a.etat === "cherche") autoSens(a, z, v.gab.D);
    let R = R0, T = T0, E = null, L = null, gros = null, premier = true;
    const rien = () => ({z, bon: false, nvu: E ? E.nref : 0, nin: 0, rms: 9, R, T, dans: [], flou: 9});
    for (const [pas, K, sig, tours] of large === "serre" ? ETAPES_SERREES : large ? autoLarges(v, z, R0, T0) : ETAPES_FINES){ const pa = AUTO.autres, grand = pas > 3;      // (grand, v1.0.80 : l'étape à grands pas de la reprise large de près)
      let h = performance.now();
      E = autoPoints(v, z, R, T, R0, T0, grand ? 14 : (K + 2) * pas + 4, pa); if (E.nref < 12) return rien();
      tps.points = (tps.points || 0) + performance.now() - h; h = performance.now();
      if (large && large !== "serre") autoPol(v, E); autoBords(E, z, pas, K, grand); if (pas === 1) autoUnique(E); L = autoPlans(E, z);
      tps.bords = (tps.bords || 0) + performance.now() - h; h = performance.now();
      if (L.length < 10) return rien();
      if (RA.essai && !a.trace0) a.trace0 = {z, E: E.map(s => ({x: s.x, y: s.y, tx: s.tx, ty: s.ty, ref: s.ref, C: s.C.map(c => c.d)})), px: pxA.slice(0, z.fw * z.fh * 4)};
      if (K > 20){
        // LE PREMIER JET : les glissements les plus votés (et « ne rien changer »), chacun VÉRIFIÉ dans l'image : à cette pose, quelle
        // part des points de la pièce repère tombe sur un bord ? Des arêtes parallèles font voter aussi fort pour « une ligne plus
        // bas » ; seule la bonne réponse met TOUTES les arêtes sur un bord.
        const jets = [];
        const vf = grand ? 2 : 1;                          // (un jet à grands pas est juste à une dizaine de pixels près : on le vérifie à 10 pixels, pas à 5)
        for (const g of [{n: 0, th: 0, sg: 1, tx: 0, ty: 0}].concat(autoGros(E, K * pas, pas))){
          const q = (g.th || g.sg !== 1 || g.tx || g.ty) ? autoGlisser(g, z, R, T, E) : {R, T};      // (v1.0.80 : depuis la pose EN COURS - c'est R0, T0 à la première étape, le jet à grands pas à la suivante)
          const Ev = autoPoints(v, z, q.R, q.T, R0, T0, 12, AUTO.autres); autoPol(v, Ev); autoBords(Ev, z, 1.5 * vf, 4, grand);
          let n1 = 0, nt = 0; for (const s of Ev){ nt += s.pd; if (s.C.some(c => Math.abs(c.d) <= 5 * vf)) n1 += s.pd; }
          if (RA.essai) (a.jetsDbg = a.jetsDbg || []).push([Math.round(pas * 10) / 10, Math.round(g.tx), Math.round(g.ty), g.sg, Math.round(g.n), Math.round(100 * (nt ? n1 / nt : 0))]);
          const part = nt ? n1 / nt : 0;
          if (RA.essai && RA.vrai) (a.jets = a.jets || []).push({th: g.th, sg: g.sg, tx: g.tx, ty: g.ty, votes: Math.round(g.n), part: Math.round(part * 100), err: Math.round(autoBouge(v, q.R, q.T, RA.vrai.R, RA.vrai.T) * 1000)});
          jets.push({part, R: q.R, T: q.T, g, loin: Math.hypot(g.tx, g.ty) / (pas / 2) + 300 * Math.abs(g.sg - 1) + 400 * Math.abs(g.th)});
        }
        // à soutien égal (à 5 % près), le jet le plus près du contour gagne : c'est là qu'on a mis la pièce. (Un garde-corps, ses
        // barreaux tous pareils : un cran plus loin, presque tout tombe aussi sur un bord.)
        const haut = Math.max(...jets.map(j => j.part)); let mieux = null;
        for (const j of jets) if (j.part >= haut - 0.05 && (!mieux || j.loin < mieux.loin)) mieux = j;
        // (v1.0.80) UNE REPRISE RATÉE N'ESSAIE PAS DEUX FOIS LE MÊME ENDROIT. Dans une image pleine de lignes parallèles (les planches du dessus, les joints du
        // carrelage, une chaise à côté), plusieurs glissements mettent autant de bords sous le dessin ; un seul est le bon, et c'est le CONTRÔLE qui le dit
        // (un coin confirmé), après. À chaque reprise refusée (a.jetTour), on essaie donc le glissement suivant, du mieux soutenu au moins bien.
        if (premier && a.jetTour){ const o = jets.filter(j => j !== mieux && j.part >= haut - 0.3).sort((p, q) => q.part - p.part), k = a.jetTour % (o.length + 1); if (k) mieux = o[k - 1]; }
        premier = false;
        R = mieux.R; T = mieux.T; gros = mieux.g; tps.gros = performance.now() - h;
        continue;
      }
      let s = autoSol(L, R, T, sig, tours, su ? null : autoRetenue(v, R, T, z, K > 6 ? 12 : 5), false, su); R = s.R; T = s.T;
      if (K <= 6){ s = autoSol(L, R, T, sig, tours, su ? null : autoRetenue(v, R, T, z, 5), true, su); R = s.R; T = s.T; }      // (la dernière étape : les points loin de tout bord ne tirent plus)
      if (RA.essai && RA.vrai) (a.jets = a.jets || []).push({etape: pas + "/" + K, err: Math.round(autoBouge(v, R, T, RA.vrai.R, RA.vrai.T) * 1000), compte: Math.round(autoCompte(L, R, T, 1.5) * 10) / 10, vrai: Math.round(autoCompte(L, RA.vrai.R, RA.vrai.T, 1.5) * 10) / 10});
      tps.sol = (tps.sol || 0) + performance.now() - h;
    }
    a.tps = tps;
    if (RA.essai){ const F = 1 / L[0].sa; a.traceF = {z, px: pxA.slice(0, z.fw * z.fh * 4), E: L.map(o => { const X = rot3(R, o.P), q = [X[0] + T[0] - o.o[0], X[1] + T[1] - o.o[1], X[2] + T[2] - o.o[2]], ro = Math.hypot(q[0], q[1], q[2]); let e = 1e9; for (const c of o.C){ const ec = c.N[0] * q[0] + c.N[1] * q[1] + c.N[2] * q[2]; if (Math.abs(ec) < Math.abs(e)) e = ec; }
      const s = autoProj([X[0] + T[0], X[1] + T[1], X[2] + T[2]]); return {x: (s[0] - z.x) * z.sx, y: (z.y + z.h - s[1]) * z.sy, u: e / (o.sa * ro), ref: o.ref, pd: o.pd}; })}; }
    // BON : assez de points de la pièce repère sur un bord (la moitié au moins de ceux qu'on voit), sur 2 arêtes au moins, et une
    // pose TENUE là où on regarde (à 2 cm près, EN TRAVERS du regard) - soit par la pièce repère à elle seule, soit avec les
    // autres pièces si elles collent pour la plupart (sinon on est peut-être un cran trop loin le long d'une volée de marches
    // toutes pareilles). La PROFONDEUR ne compte pas ici : une seule vue la dit mal (une plaque vue de face peut pencher sans que
    // rien ne bouge à l'écran : essayé, 24 à 30 mm de flou, elle n'accrochait pas) - c'est le pas de côté qui la confirme.
    let b = autoBilan(L, R, T);
    const colleDe = q => q.nin >= 20 && q.nin >= AUTO.part * E.nref && q.rms <= 1.15 && q.nar >= 2;
    // la pièce repère colle : les autres pièces sont-elles d'accord, ou y a-t-il mieux le long de ce qu'elle ne retient pas ? (au
    // premier accord, puis au moment d'accrocher ; pas à chaque image : c'est une vingtaine d'alignements)
    // (v1.0.76 : pas pendant qu'on bouge - l'image se fige un dixième de seconde, ça saccade ; téléphone tenu, ça ne se voit pas)
    if (AUTO.vallee && !su && colleDe(b) && (a.etat === "essai" || a.stab >= AUTO.bon - 1 || (a.calme !== false && h0 - (a.tVallee || 0) > 700))){
      a.tVallee = h0; const w = autoVallee(v, z, R, T, R0, T0, b); tps.vallee = a.vallee ? a.vallee.ms : 0;
      if (w){ R = w.R; T = w.T; E = w.E; L = w.L; b = autoBilan(L, R, T); }
    }
    const ici = b.dans.filter((o, i) => o.ref && i % 6 === 0).map(o => o.P);
    const aut = E.naut, autDans = b.dans.length - b.nin;      // (comptés sur TOUS les points qu'on devrait voir : un point sans aucun bord près de lui compte contre)
    const colle = colleDe(b);
    const acc = colle && !su ? autoAccord(v, z, R, T, R0, T0, b) : null;      // (en cherchant : les autres pièces prouvent-elles quelque chose ?)
    const surs = su ? autDans >= 12 && autDans >= AUTO.partAutres * aut : !!acc && acc.sur;
    const oe = S.vue.oeil, seule = colle ? autoFlou(b.dans.filter(o => o.ref), R, T, ici, 1, oe) : 9, flou = colle ? (surs ? Math.min(seule, autoFlou(b.dans, R, T, ici, 1, oe)) : seule) : 9;
    const bon = colle && flou < 0.02;
    if (a.etat === "cherche" && !a.variante) a.glisseur = colle && !bon ? (a.glisseur || 0) + 1 : 0;      // (tout colle, mais rien ne retient la pièce le long d'elle-même : il faut en montrer un bout)
    return {z, R, T, bon, colle, nvu: E.nref, nin: b.nin, rms: b.rms, nar: b.nar, dans: b.dans, flou, aut, autDans, caches: E.caches, gros, seule, acc, vide: autoVide(E, b)};
  }
  const autoBougeVu = (v, R1, T1, R2, T2) => {            // (de combien la pièce repère bouge EN TRAVERS du regard, d'une pose à l'autre)
    const o = S.vue.oeil; let m = 0;
    for (const P of v.auto.coinsM){
      const A = rot3(R1, P), B = rot3(R2, P), r = [A[0] + T1[0] - o[0], A[1] + T1[1] - o[1], A[2] + T1[2] - o[2]], l = Math.hypot(r[0], r[1], r[2]) || 1;
      const d = [B[0] + T2[0] - A[0] - T1[0], B[1] + T2[1] - A[1] - T1[1], B[2] + T2[2] - A[2] - T1[2]], k = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / l;
      m = Math.max(m, Math.hypot(d[0] - k * r[0] / l, d[1] - k * r[1] / l, d[2] - k * r[2] / l));
    }
    return m;
  };
  const autoBouge = (v, R1, T1, R2, T2) => { let m = 0; for (const P of v.auto.coinsM){ const A = rot3(R1, P), B = rot3(R2, P); m = Math.max(m, Math.hypot(A[0] + T1[0] - B[0] - T2[0], A[1] + T1[1] - B[1] - T2[1], A[2] + T1[2] - B[2] - T2[2])); } return m; };
  /* CE QU'ON SAIT DE LA POSE S'ADDITIONNE d'un endroit à l'autre (a.su : une matrice d'information 6 x 6 ; a.vues : les endroits).
     Une seule vue place bien l'assemblage en travers du regard, mal en profondeur, et une pièce mince presque pas en rotation
     sur elle-même ; ce qu'une vue ne dit pas, une autre le dit. Chaque NOUVEL endroit (10° de plus autour de la pièce, ou bien
     plus près) ajoute ce qu'il voit ; revenir au même endroit n'ajoute rien (les mêmes points se trompent de la même façon). Et
     chaque image est comptée 16 fois moins sûre que ses points ne le disent (des points voisins se trompent ensemble : c'est ce
     qui fait une précision affichée honnête - elle doit rester au-dessus de l'écart réel). */
  function autoInfo(r){ const H = autoEq(r.dans, r.R, r.T, 1, true, null, true, null, S.vue.avant).H; return H.map(x => x * AUTO.compte); }
  function autoDesaccord(v, r, lib){                      // de combien de pixels la pièce repère bouge, là où on la voit, entre la pose tenue (r) et la pose libre (lib)
    const o = S.vue.oeil, f = S.vue.P[5] * S.cssH / 2; let m = 0;
    for (const s of lib.E){
      if (!s.ref) continue;
      const A = rot3(r.R, s.P), B = rot3(lib.R, s.P), q = [A[0] + r.T[0] - o[0], A[1] + r.T[1] - o[1], A[2] + r.T[2] - o[2]], l = Math.hypot(q[0], q[1], q[2]) || 1;
      const d = [B[0] + lib.T[0] - A[0] - r.T[0], B[1] + lib.T[1] - A[1] - r.T[1], B[2] + lib.T[2] - A[2] - r.T[2]], k = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / l;
      m = Math.max(m, Math.hypot(d[0] - k * q[0] / l, d[1] - k * q[1] / l, d[2] - k * q[2] / l) / l * f);
    }
    return m;
  }
  function autoFerme(v, L){                               // de ce qu'on sait, ne garder que ce qui est tenu FERME : les directions 100 fois moins sûres que la plus sûre sont lâchées (à 2 %)
    let bras = 0.3; for (const q of v.boite){ const X = mdl(v, q); bras = Math.max(bras, Math.hypot(X[0], X[1], X[2])); }
    const Ls = L.slice(); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) Ls[i * 6 + j] /= (i < 3 ? bras : 1) * (j < 3 ? bras : 1);
    const pr = autoPropres(Ls), haut = Math.max(...pr.val), out = new Array(36).fill(0);
    for (let k = 0; k < 6; k++){
      const val = Math.max(0, pr.val[k]) * (pr.val[k] < haut * AUTO.ferme ? 0.02 : 1) + haut * 1e-9;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) out[i * 6 + j] += val * pr.vec[i * 6 + k] * pr.vec[j * 6 + k] * (i < 3 ? bras : 1) * (j < 3 ? bras : 1);
    }
    return out;
  }
  function autoSaut(L){                                   // le repère du téléphone a glissé : ce qu'on savait de la pose vaut moins (4 cm et 1° de flou en plus, dans tous les sens)
    const C = inverse6(L); if (!C) return L.map(x => x * 0.01);
    for (let i = 0; i < 6; i++) C[i * 6 + i] += (i < 3 ? 0.0003 : 0.0016) * AUTO.compte;
    return inverse6(C) || L.map(x => x * 0.01);
  }
  function autoVue(r){                                    // d'où cette image regarde la pièce repère (son bout visé : celui que le contour met au milieu de l'écran)
    const o = S.vue.oeil, q = rot3(r.R, S.verif.gab.acc), d = [o[0] - r.T[0] - q[0], o[1] - r.T[1] - q[1], o[2] - r.T[2] - q[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    return {dir: [d[0] / l, d[1] / l, d[2] / l], dist: l};
  }
  const autoEcart = (p, q) => Math.acos(Math.max(-1, Math.min(1, p.dir[0] * q.dir[0] + p.dir[1] * q.dir[1] + p.dir[2] * q.dir[2])));
  /* la précision affichée (mm), pour tout l'assemblage : ce que les vues laissent flotter ; ce que l'optique du téléphone peut
     fausser en profondeur tant qu'on n'a regardé que d'un endroit ; un tiers de degré de rotation qu'on ne garantit pas (compté
     au coin de l'assemblage le plus loin du bout visé : sur un assemblage de 3 m, c'est 2 cm à l'autre bout ; et bien plus tant
     que les endroits d'où on a regardé sont proches l'un de l'autre - essayé : 97 mm d'écart après un seul pas de côté) ; et 2 mm pour le
     suivi du téléphone. Elle doit rester AU-DESSUS de l'écart réel : mieux vaut annoncer 25 mm et être à 5 que l'inverse.
     (v1.0.78) Le suivi du téléphone ne vaut pas 2 mm quand on marche : sa vidéo du 2026-12-24 22:35 montrait « ± 10 mm » pendant que le contour était
     à 25 mm du vrai bord. Tant qu'aucune lecture n'a tenu le dessin, ce que le téléphone a marché compte : 2,5 % du chemin (25 mm par mètre). */
  function autoPrecision(v){
    const a = v.auto, inv = a.su && inverse6(a.su); if (!inv) return v.prec === null ? 99 : v.prec;
    let pire = 0;
    for (const b of v.boite){
      const X = rot3(v.R, mdl(v, b)), J = [[0, X[2], -X[1], 1, 0, 0], [-X[2], 0, X[0], 0, 1, 0], [X[1], -X[0], 0, 0, 0, 1]]; let tr = 0;
      for (const r of J) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) tr += r[i] * inv[i * 6 + j] * r[j];
      if (tr > pire) pire = tr;
    }
    let angle = a.angleAcquis || 0;                        // (acquis avant une reprise : ce qu'on savait reste, élargi de 4 cm et de 1° - c'est déjà dans « pire »)
    for (let i = 0; i < a.vues.length; i++) for (let j = i + 1; j < a.vues.length; j++) angle = Math.max(angle, autoEcart(a.vues[i], a.vues[j]));
    const dist = Math.min(...a.vues.map(q => q.dist)), optique = 0.004 * dist / Math.max(1, angle / 0.15);
    let bras = 0; for (const b of v.boite){ const q = mdl(v, b); bras = Math.max(bras, Math.hypot(q[0] - v.gab.acc[0], q[1] - v.gab.acc[1], q[2] - v.gab.acc[2])); }
    const tour = AUTO.tour * Math.max(1, 0.8 / Math.max(angle, 0.05)) * bras;      // (2 endroits à 10° l'un de l'autre : 5 fois plus ; à 45° et plus : le tiers de degré)
    a.angle = angle; v.unEndroit = angle < DEUX;
    const suivi = 0.002 + AUTO.derivePart * (a.sv ? a.sv.chemin : 0);      // (v1.0.78) le suivi du téléphone : 2 mm, plus 2,5 % du chemin fait depuis la dernière lecture qui a tenu le dessin (mesuré sur sa vidéo : 1 à 3 cm par mètre)
    return Math.sqrt(Math.max(0, pire) + optique * optique + tour * tour + suivi * suivi) * 1000;
  }
  /* LA CADENCE : une lecture toutes les 3 images, en cherchant comme une fois placé (v1.0.80 ; toutes les 6 une fois placé, avant) - moins souvent si le téléphone met
     longtemps à lire l'image (au plus le quart du temps y passe : l'image de la caméra ne doit pas saccader). Sauf quand ça
     presse : en train d'accrocher (« Ne bougez plus… »), ou quand le placement ne colle plus (il faut le reprendre vite). */
  const autoCadence = (a, base) => AUTO.cadence === false || (a.etat === "place" ? a.rate > 0 : a.stab > 0) ? base : Math.max(base, Math.min(20, Math.ceil((a.msMoy || 0) / 8)));
  /* (v1.0.76) À QUELLE VITESSE LA PIÈCE REPÈRE DÉFILE DANS L'IMAGE (rad/s). C'est ce qui la rend floue - pas le mouvement du téléphone
     lui-même : en tournant autour d'elle sans la quitter des yeux, elle reste nette, et on continue à la lire (avant, on comptait
     la rotation du téléphone : faire le tour de la pièce arrêtait les lectures). Ses coins, là où on la croit, vus par l'image
     d'avant puis par celle-ci. */
  /* (v1.0.78) … MESURÉE SUR CE QU'ON VOIT. Jusqu'à la 1.0.77, on prenait le coin de la pièce repère qui défilait le plus vite - même un coin HORS de
     l'écran. Vu de près (un coin de la table à l'écran, les 3 autres à côté ou presque derrière soi), ces coins-là « défilent » à toute allure pour un
     rien : sur sa vidéo du 2026-12-24 22:35, rejouée image par image, la pièce passait pour trop rapide 78 % du temps, et l'image n'était lue que 1,2
     fois par seconde (des trous de 3 et 4 secondes) pendant qu'il tournait autour de sa table. On prend maintenant 27 points de la boîte de la pièce
     (coins, milieux, centre) et on ne compte que ceux qui sont à l'écran ; aucun à l'écran : un point à 1,5 m droit devant (la caméra qui tourne).
     UNE FOIS POSÉ SEULEMENT. EN CHERCHANT, on garde la mesure d'avant (le coin le plus rapide, même hors de l'écran, et le seuil de 0,30 rad/s) : elle
     ne lit que les images vraiment posées, donc nettes, et c'est ce qu'il faut pour trouver des coins. Essayé avec la nouvelle mesure sur SA recherche
     (les 10 premières secondes de sa vidéo, rejouées de 4 départs) : posé en 8,7 et 9,2 s avec l'ancienne ; en 10 à 11,5 s, ou pas du tout en 13 s, avec
     la nouvelle (elle laisse passer des images floues : les coins s'y lisent mal, les pistes se perdent). */
  function autoDefile(v, a, tm){
    const PV = S.vue.PV, P0 = a.PV0, P = S.vue.P, dt = Math.max(0.008, (tm - (a.tPV || tm)) / 1000); a.PV0 = PV.slice(); a.tPV = tm;
    if (!P0 || !v.R || !v.T) return 0;
    if (a.etat === "cherche"){
      let m = 0;
      for (const c of a.coinsM){
        const X = rot3(v.R, c); X[0] += v.T[0]; X[1] += v.T[1]; X[2] += v.T[2];
        const w0 = P0[3] * X[0] + P0[7] * X[1] + P0[11] * X[2] + P0[15], w1 = PV[3] * X[0] + PV[7] * X[1] + PV[11] * X[2] + PV[15]; if (w0 < 0.05 || w1 < 0.05) continue;
        const dx = ((PV[0] * X[0] + PV[4] * X[1] + PV[8] * X[2] + PV[12]) / w1 - (P0[0] * X[0] + P0[4] * X[1] + P0[8] * X[2] + P0[12]) / w0) / P[0];
        const dy = ((PV[1] * X[0] + PV[5] * X[1] + PV[9] * X[2] + PV[13]) / w1 - (P0[1] * X[0] + P0[5] * X[1] + P0[9] * X[2] + P0[13]) / w0) / P[5];
        const d = Math.hypot(dx, dy); if (d > m) m = d;
      }
      return m / dt;
    }
    if (!a.grille){ const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const q of a.boiteM) for (let i = 0; i < 3; i++){ if (q[i] < mn[i]) mn[i] = q[i]; if (q[i] > mx[i]) mx[i] = q[i]; }
      a.grille = []; for (let i = 0; i < 27; i++) a.grille.push([0, 1, 2].map(k => mn[k] + (mx[k] - mn[k]) * (Math.floor(i / Math.pow(3, k)) % 3) / 2)); }
    const vit = X => {
      const w0 = P0[3] * X[0] + P0[7] * X[1] + P0[11] * X[2] + P0[15], w1 = PV[3] * X[0] + PV[7] * X[1] + PV[11] * X[2] + PV[15]; if (w0 < 0.15 || w1 < 0.15) return -1;
      const x1 = (PV[0] * X[0] + PV[4] * X[1] + PV[8] * X[2] + PV[12]) / w1, y1 = (PV[1] * X[0] + PV[5] * X[1] + PV[9] * X[2] + PV[13]) / w1; if (Math.abs(x1) > 1 || Math.abs(y1) > 1) return -1;
      return Math.hypot((x1 - (P0[0] * X[0] + P0[4] * X[1] + P0[8] * X[2] + P0[12]) / w0) / P[0], (y1 - (P0[1] * X[0] + P0[5] * X[1] + P0[9] * X[2] + P0[13]) / w0) / P[5]);
    };
    let m = -1;
    for (const c of a.grille){ const X = rot3(v.R, c); X[0] += v.T[0]; X[1] += v.T[1]; X[2] += v.T[2]; const d = vit(X); if (d > m) m = d; }
    if (m < 0){ const o = S.vue.oeil, f = S.vue.avant; m = Math.max(0, vit([o[0] + f[0] * 1.5, o[1] + f[1] * 1.5, o[2] + f[2] * 1.5])); }
    return m / dt;
  }
  /* ================================================================ (v1.0.77) ON BALAIE LA PIÈCE REPÈRE : PLUS DE CONTOUR À REMPLIR, 3 COINS
     Jean-Julien 2026-12-24 17:42 (vidéo de son essai de la 1.0.76, sur sa table de cuisine) : « Le tracking automatique n'a jamais été à la
     bonne place. C'était tout croche. […] Je n'aime pas les rectangles blancs, trouve une meilleure façon [pour] le setting du tracking » ;
     18:05 : « Je veux rien faire manuellement, tout doit se faire automatiquement » ; 18:15 : « Je propose 3 points pour s'assurer de
     bon positionnement ».
     CE QUE SA VIDÉO MONTRAIT : accroché 5 fois, jamais à la bonne place. D'où il visait, 3 bords du dessus tombaient sur la table et le
     4e dépassait de 10 cm : une seule vue, où on ne voit qu'un coin, ne dit ni la profondeur ni le basculement - et rien n'exigeait
     les coins. Avec des points (4 coins montrés à la main, de 2 endroits), le dessin était juste, à ± 8 mm.
     LA RÈGLE : le placement automatique fait TOUT SEUL ce que font les points orange. On passe le téléphone sur la pièce repère ;
     l'application trouve ses COINS dans l'image (un coin : 2 bords qui se rencontrent ET s'arrêtent là) ; chaque coin trouvé est un
     rayon dans l'espace, comme un point orange ; au 3e coin (3 coins qui ne sont pas en ligne, vus de 2 endroits un peu écartés),
     la pose est calculée sur les rayons et contrôlée dans l'image : alors seulement le dessin se pose. Rien à l'écran pendant la
     recherche, sauf les coins trouvés (en vert). Plus de contour blanc, plus de gestes, plus d'essais « au hasard » (les départs d'à
     côté et le défi de la 1.0.76 sont retirés).
     COMMENT :
     (1) les segments droits de l'image (autoSegments) ;
     (2) les COINS EN L : 2 segments qui se rencontrent, dont l'un au moins S'ARRÊTE là et dont aucun ne continue (autoCoinsL) ;
     (3) chaque coin en L vu est un rayon. Le téléphone bouge : le MÊME coin, vu de 3 endroits, donne 3 rayons qui se croisent en un
         point - sa vraie place, à sa vraie distance (autoSuivre). Ce qui n'est pas un vrai coin (un bord qui passe derrière un
         barreau de chaise, un reflet) ne se recroise pas : il est oublié ;
     (4) 2 coins ainsi trouvés, écartés comme 2 coins de la pièce repère : une pose possible (autoPoseDe2), aussitôt alignée sur
         l'image (autoCaler : la pièce repère seule) et CONTRÔLÉE (autoControle) - c'est la PISTE ;
     (5) à chaque lecture, les coins de la pièce confirmés dans l'image (leurs 2 arêtes soutenues jusqu'au coin, et qui s'y arrêtent)
         deviennent des rayons, comme des points orange posés tout seuls, et la pose se recalcule sur eux (ajuster, comme les points) ;
     (6) à 3 coins : accroché (transparent, cerné de vert). Reste à verrouiller. */
  const autoZoneTout = () => { const W = S.cssW, H = S.cssH, s = Math.min(1, AUTO.cote / Math.max(W, H)), fw = Math.round(W * s), fh = Math.round(H * s); return {x: 0, y: 0, w: W, h: H, fw, fh, sx: fw / W, sy: fh / H}; };
  const autoRayon = (z, fx, fy) => { const vu = S.vue, Pm = vu.P, Rc = vu.Rc, cx = ((z.x + fx / z.sx) / S.cssW * 2 - 1 + Pm[8]) / Pm[0], cy = (1 - (z.y + z.h - fy / z.sy) / S.cssH * 2 + Pm[9]) / Pm[5];
    return norm3([Rc[0] * cx + Rc[1] * cy - Rc[2], Rc[3] * cx + Rc[4] * cy - Rc[5], Rc[6] * cx + Rc[7] * cy - Rc[8]]); };
  const autoVec = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const autoDist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  /* (1) LES SEGMENTS DROITS DE L'IMAGE, à demi-résolution : là où le gris change d'un coup (un pixel par bord : le plus fort en travers),
     les pixels voisins de même direction (à 23° près) forment une région ; une région mince et longue est un segment. Puis ceux qui
     sont dans le prolongement l'un de l'autre (un bord coupé par un reflet, un nœud du bois) n'en font qu'un.
     -> [{x0, y0, x1, y1}] en pixels du tampon (y vers le haut). */
  let segT = null;
  function autoSegments(z){
    const fw = z.fw, fh = z.fh, w = fw >> 1, h = fh >> 1, n = w * h, px = pxA;
    if (!segT || segT.n !== n) segT = {n, w, h, seuil: 0, g: new Float32Array(n), m: new Float32Array(n), an: new Float32Array(n), et: new Uint8Array(n), pile: new Int32Array(n)};
    const g = segT.g, m = segT.m, an = segT.an, et = segT.et, pile = segT.pile; let som = 0;
    for (let y = 0; y < h; y++){ let i = 2 * y * fw * 4 + 3, j = i + fw * 4, k = y * w; for (let x = 0; x < w; x++, i += 8, j += 8, k++) g[k] = (px[i] + px[i + 4] + px[j] + px[j + 4]) * 0.25; }
    m.fill(0); et.fill(0);
    for (let y = 1; y < h - 1; y++) for (let x = 1, k = y * w + 1; x < w - 1; x++, k++){
      const gx = g[k - w + 1] + 2 * g[k + 1] + g[k + w + 1] - g[k - w - 1] - 2 * g[k - 1] - g[k + w - 1], gy = g[k + w - 1] + 2 * g[k + w] + g[k + w + 1] - g[k - w - 1] - 2 * g[k - w] - g[k - w + 1];
      const mg = Math.sqrt(gx * gx + gy * gy); m[k] = mg; som += mg; if (mg > 8) an[k] = Math.atan2(gy, gx);
    }
    const seuil = Math.max(AUTO.segSeuil, 1.8 * som / Math.max(1, (w - 2) * (h - 2))); segT.seuil = seuil;
    for (let y = 2; y < h - 2; y++) for (let x = 2, k = y * w + 2; x < w - 2; x++, k++){
      const mg = m[k]; if (mg < seuil) continue;
      const c = Math.cos(an[k]), s = Math.sin(an[k]), d = (c > 0.38 ? 1 : c < -0.38 ? -1 : 0) + (s > 0.38 ? w : s < -0.38 ? -w : 0);
      if (mg >= m[k + d] && mg > m[k - d]) et[k] = 1;
    }
    const out = [], TOL = 0.40, PI = Math.PI;
    for (let y0 = 2; y0 < h - 2; y0++) for (let x0 = 2, k0 = y0 * w + 2; x0 < w - 2; x0++, k0++){
      if (et[k0] !== 1) continue;
      let np = 0, top = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
      const t0 = an[k0] + PI / 2; let sc = Math.cos(2 * t0), ss = Math.sin(2 * t0);
      pile[top++] = k0; et[k0] = 2;
      while (top > 0){
        const k = pile[--top], x = k % w, yy = (k - x) / w; np++; sx += x; sy += yy; sxx += x * x; syy += yy * yy; sxy += x * yy;
        const moy = Math.atan2(ss, sc) / 2;
        for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++){
          if (!b && !c) continue; const q = k + c + b * w; if (et[q] !== 1) continue;
          const tq = an[q] + PI / 2; let dth = tq - moy; dth -= PI * Math.round(dth / PI);
          if (Math.abs(dth) > TOL) continue;
          et[q] = 2; pile[top++] = q; sc += Math.cos(2 * tq); ss += Math.sin(2 * tq);
        }
      }
      if (np < 8) continue;
      const mx = sx / np, my = sy / np, cxx = sxx / np - mx * mx, cyy = syy / np - my * my, cxy = sxy / np - mx * my;
      const th = 0.5 * Math.atan2(2 * cxy, cxx - cyy), ux = Math.cos(th), uy = Math.sin(th);
      const l1 = cxx * ux * ux + 2 * cxy * ux * uy + cyy * uy * uy, l2 = cxx + cyy - l1;      // (les variances : le long, en travers)
      if (l2 > 0.9) continue;                              // (pas droit)
      const lg = Math.sqrt(12 * Math.max(0, l1)); if (lg < AUTO.segLong) continue;      // (un segment de longueur L, ses points étalés : variance L² / 12)
      out.push({x0: (mx - ux * lg / 2) * 2 + 1, y0: (my - uy * lg / 2) * 2 + 1, x1: (mx + ux * lg / 2) * 2 + 1, y1: (my + uy * lg / 2) * 2 + 1, n: np});
    }
    for (let passe = 0; passe < 3; passe++){
      let fait = false;
      for (let i = 0; i < out.length; i++){
        const p = out[i]; if (!p) continue;
        for (let j = i + 1; j < out.length; j++){
          const q = out[j]; if (!q) continue;
          const pdx = p.x1 - p.x0, pdy = p.y1 - p.y0, pl = Math.hypot(pdx, pdy), qdx = q.x1 - q.x0, qdy = q.y1 - q.y0, ql = Math.hypot(qdx, qdy);
          if (Math.abs(pdx * qdx + pdy * qdy) < 0.9965 * pl * ql) continue;      // (5°)
          const ux = pdx / pl, uy = pdy / pl, nx = -uy, ny = ux, d0 = (q.x0 - p.x0) * nx + (q.y0 - p.y0) * ny, d1 = (q.x1 - p.x0) * nx + (q.y1 - p.y0) * ny;
          if (Math.abs(d0) > 3 || Math.abs(d1) > 3) continue;
          const a0 = (q.x0 - p.x0) * ux + (q.y0 - p.y0) * uy, a1 = (q.x1 - p.x0) * ux + (q.y1 - p.y0) * uy, lo = Math.min(a0, a1), hi = Math.max(a0, a1);
          if (Math.max(lo - pl, -hi, 0) > AUTO.segTrou) continue;
          const A = Math.min(0, lo), B = Math.max(pl, hi), off = (d0 + d1) / 2 * ql / (pl + ql), bx = p.x0, by = p.y0;
          p.x0 = bx + ux * A + nx * off; p.y0 = by + uy * A + ny * off; p.x1 = bx + ux * B + nx * off; p.y1 = by + uy * B + ny * off; p.n += q.n;
          out[j] = null; fait = true;
        }
      }
      if (!fait) break;
    }
    return out.filter(Boolean);
  }
  /* la part d'un bout de droite (pixels du tampon) qui est sur un bord de l'image de même direction, à 1 pixel près de la demi-résolution
     (les tableaux d'autoSegments ; un bord 2 fois moins net qu'un segment compte encore). -> 0 à 1, ou -1 si plus de la moitié sort de l'image */
  function segSoutien(X0, Y0, X1, Y1){
    const w = segT.w, h = segT.h, m = segT.m, an = segT.an, s2 = segT.seuil * 0.45, x0 = (X0 - 1) / 2, y0 = (Y0 - 1) / 2, x1 = (X1 - 1) / 2, y1 = (Y1 - 1) / 2;
    const lg = Math.hypot(x1 - x0, y1 - y0); if (lg < 1e-6) return -1;
    const n = Math.max(2, Math.round(lg / 1.5)), th = Math.atan2(y1 - y0, x1 - x0), nx = -(y1 - y0) / lg, ny = (x1 - x0) / lg, PI = Math.PI; let ok = 0, tot = 0;
    for (let k = 0; k < n; k++){
      const u = (k + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) continue;
      tot++;
      for (let c = -1; c <= 1; c++){
        const q = Math.round(y + ny * c) * w + Math.round(x + nx * c); if (m[q] < s2) continue;
        let dth = an[q] + PI / 2 - th; dth -= PI * Math.round(dth / PI); if (Math.abs(dth) < 0.5){ ok++; break; }
      }
    }
    return tot * 2 < n ? -1 : ok / tot;
  }
  /* (2) LES COINS EN L : 2 segments dont les droites se croisent près de leurs bouts (à 40 pixels au plus, et le bord va bien jusque-là :
     un nœud du bois, un reflet peuvent avoir coupé le segment avant le coin), à plus de 25° l'un de l'autre. Et le coin est un VRAI
     coin : après lui, dans le prolongement, l'un des 2 bords au moins S'ARRÊTE, et aucun ne continue (un joint de planche qui bute sur
     le bord de la table, 2 joints de carreaux qui se croisent : ça continue, ce n'est pas un coin).
     -> [{x, y, d1, d2 (les 2 bords, en partant du coin), l1, l2, net}] */
  function autoCoinsL(L){
    const C = [], n = L.length, G = AUTO.coinTrou, bout = (s, e) => e ? [s.x1, s.y1] : [s.x0, s.y0], W = 2 * segT.w, H = 2 * segT.h;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){
      const p = L[i], q = L[j];
      for (let ei = 0; ei < 2; ei++) for (let ej = 0; ej < 2; ej++){
        const a = bout(p, ei), b = bout(q, ej); if (Math.abs(a[0] - b[0]) > 2 * G || Math.abs(a[1] - b[1]) > 2 * G) continue;
        const a2 = bout(p, 1 - ei), b2 = bout(q, 1 - ej), pl = Math.hypot(a2[0] - a[0], a2[1] - a[1]), ql = Math.hypot(b2[0] - b[0], b2[1] - b[1]);
        const d1 = [(a2[0] - a[0]) / pl, (a2[1] - a[1]) / pl], d2 = [(b2[0] - b[0]) / ql, (b2[1] - b[1]) / ql], cr = d1[0] * d2[1] - d1[1] * d2[0];
        if (Math.abs(cr) < 0.42) continue;
        const t = ((b[0] - a[0]) * d2[1] - (b[1] - a[1]) * d2[0]) / cr, u = ((b[0] - a[0]) * d1[1] - (b[1] - a[1]) * d1[0]) / cr;      // (du bout du segment au coin : moins = au-delà du bout)
        if (t > 6 || u > 6 || t < -Math.min(G, 0.8 * pl) || u < -Math.min(G, 0.8 * ql)) continue;
        const x = a[0] + t * d1[0], y = a[1] + t * d1[1]; if (x < 8 || y < 8 || x > W - 8 || y > H - 8) continue;
        if (t < -5 && segSoutien(x, y, a[0], a[1]) < 0.5) continue;      // (le bord ne va pas jusqu'au coin)
        if (u < -5 && segSoutien(x, y, b[0], b[1]) < 0.5) continue;
        let net = 0, passe = false;
        for (const d of [d1, d2]){ const s = segSoutien(x - d[0] * 5, y - d[1] * 5, x - d[0] * 27, y - d[1] * 27); if (s < 0) continue; if (s >= 0.6){ passe = true; break; } if (s <= 0.34) net++; }
        if (passe || !net) continue;
        C.push({x, y, d1, d2, l1: pl, l2: ql, net});
      }
    }
    C.sort((p, q) => q.net - p.net || Math.min(q.l1, q.l2) - Math.min(p.l1, p.l2));
    const out = [], dot = (p, q) => p[0] * q[0] + p[1] * q[1];
    for (const c of C) if (!out.some(o => Math.abs(o.x - c.x) < 5 && Math.abs(o.y - c.y) < 5 && ((dot(o.d1, c.d1) > 0.9 && dot(o.d2, c.d2) > 0.9) || (dot(o.d1, c.d2) > 0.9 && dot(o.d2, c.d1) > 0.9)))) out.push(c);
    return out;
  }
  /* (3) CHAQUE COIN EN L VU EST UN RAYON DANS L'ESPACE (de l'œil, par le coin), avec ses 2 bords : pour chacun, sa direction en travers du
     rayon (g) et le plan qui passe par l'œil et par le bord (n). */
  function autoObsL(z, C, tm, lu){
    const o = S.vue.oeil.slice(), sa = 2 / (S.vue.P[5] * S.cssH * z.sy), out = [];
    for (const c of C){
      const r = autoRayon(z, c.x, c.y), n = [], g = [];
      for (const d of [c.d1, c.d2]){ const q = autoRayon(z, c.x + d[0] * 40, c.y + d[1] * 40), k = autoPt(q, r), t = norm3([q[0] - k * r[0], q[1] - k * r[1], q[2] - k * r[2]]); g.push(t); n.push(autoVec(r, t)); }
      out.push({o, r, n, g, sa, t: tm, lu});
    }
    return out;
  }
  const autoTol = (k, sa) => 0.002 + 3 * sa * Math.max(k, 0.2);      // (de combien un rayon peut passer à côté d'un coin : 3 pixels à cette distance, et 2 mm)
  const autoMemeL = (p, q) => autoPt(p.g[0], q.g[0]) > 0.95 && autoPt(p.g[1], q.g[1]) > 0.95 ? 1 : autoPt(p.g[0], q.g[1]) > 0.95 && autoPt(p.g[1], q.g[0]) > 0.95 ? 2 : 0;      // (les mêmes 2 bords, à 18° près : dans l'ordre, croisés, ou non)
  const autoEcartR = (X, p) => { const w = [X[0] - p.o[0], X[1] - p.o[1], X[2] - p.o[2]], k = autoPt(w, p.r); return k < 0.15 ? 1e9 : Math.hypot(w[0] - k * p.r[0], w[1] - k * p.r[1], w[2] - k * p.r[2]) / autoTol(k, p.sa); };      // (d'un point à un rayon, en tolérances)
  function autoCroiser(p, q){                              // là où 2 rayons passent au plus près l'un de l'autre -> {X, s, t, d} ou rien (parallèles à 1° près, ou derrière)
    const w = [p.o[0] - q.o[0], p.o[1] - q.o[1], p.o[2] - q.o[2]], b = autoPt(p.r, q.r), d = autoPt(p.r, w), e = autoPt(q.r, w), den = 1 - b * b; if (den < 4e-4) return null;
    const s = (b * e - d) / den, t = (e - b * d) / den; if (s < 0.2 || t < 0.2 || s > 9 || t > 9) return null;
    const A = [p.o[0] + s * p.r[0], p.o[1] + s * p.r[1], p.o[2] + s * p.r[2]], B = [q.o[0] + t * q.r[0], q.o[1] + t * q.r[1], q.o[2] + t * q.r[2]];
    return {X: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], s, t, d: autoDist(A, B)};
  }
  function autoPoint(O){                                   // le point le plus près de tous les rayons (moindres carrés)
    let a00 = 0, a01 = 0, a02 = 0, a11 = 0, a12 = 0, a22 = 0, b0 = 0, b1 = 0, b2 = 0;
    for (const p of O){ const r = p.r, o = p.o, k = autoPt(r, o);
      a00 += 1 - r[0] * r[0]; a01 -= r[0] * r[1]; a02 -= r[0] * r[2]; a11 += 1 - r[1] * r[1]; a12 -= r[1] * r[2]; a22 += 1 - r[2] * r[2];
      b0 += o[0] - k * r[0]; b1 += o[1] - k * r[1]; b2 += o[2] - k * r[2]; }
    const c00 = a11 * a22 - a12 * a12, c01 = a02 * a12 - a01 * a22, c02 = a01 * a12 - a02 * a11, det = a00 * c00 + a01 * c01 + a02 * c02; if (Math.abs(det) < 1e-12) return null;
    const c11 = a00 * a22 - a02 * a02, c12 = a01 * a02 - a00 * a12, c22 = a00 * a11 - a01 * a01;
    return [(c00 * b0 + c01 * b1 + c02 * b2) / det, (c01 * b0 + c11 * b1 + c12 * b2) / det, (c02 * b0 + c12 * b1 + c22 * b2) / det];
  }
  /* LE MÊME COIN, VU DE 3 ENDROITS : 3 rayons qui se croisent en un point (à 3 pixels près), pris à 3 cm au moins l'un de l'autre, les
     2 bords tournés pareil. C'est un coin de quelque chose, à sa vraie place (a.tr). Tant qu'un rayon n'a pas trouvé les siens, il
     attend 3 secondes (a.orph). Un coin déjà trouvé prend les rayons qui passent par lui : sa place s'affine. */
  function autoSuivre(v, O, tm){
    const a = v.auto, T = a.tr, orph = a.orph;
    const fermer = t => {
      let base = 0, k = 0; for (const p of t.obs){ k += autoDist(t.X, p.o); for (const q of t.obs) base = Math.max(base, autoDist(p.o, q.o)); }
      k /= t.obs.length; t.base = base; t.sig = Math.min(0.2, 1.5 * t.obs[0].sa * k * k / Math.max(base, 0.01)); t.ok = t.obs.length >= 3 && base >= 0.05;      // (sig : ce que sa profondeur flotte)
    };
    for (const q of O){
      let best = null, eb = 1.2, mb = 0;
      for (const t of T){
        const e = autoEcartR(t.X, q); if (e >= eb) continue;
        const p = t.obs[t.obs.length - 1], m = autoDist(p.o, q.o) < 0.3 ? autoMemeL(p, q) : 3; if (!m) continue;
        best = t; eb = e; mb = m;
      }
      if (best){
        if (mb === 2){ q.g.reverse(); q.n.reverse(); }
        const L2 = best.obs.concat([q]), X = autoPoint(L2);
        if (X && L2.every(p => autoEcartR(X, p) < 1.3)){ best.obs = L2.length > 12 ? [L2[0]].concat(L2.slice(2)) : L2; best.X = X; best.vu = tm; fermer(best); continue; }
      }
      const cands = orph.filter(p => p.lu !== q.lu && autoDist(p.o, q.o) >= 0.03 && autoMemeL(p, q)); let fait = false;
      for (let i = 0; i < cands.length && !fait; i++){
        const p = cands[i], c = autoCroiser(p, q); if (!c || c.d > autoTol(c.s, p.sa) + autoTol(c.t, q.sa)) continue;
        for (let j = 0; j < cands.length; j++){
          const p2 = cands[j]; if (j === i || p2.lu === p.lu || autoDist(p2.o, p.o) < 0.03 || autoEcartR(c.X, p2) > 1) continue;
          const parLect = new Map();                       // (tous les rayons en attente qui passent par là : un par lecture, le plus près)
          for (const x of cands){ const e = autoEcartR(c.X, x); if (e > 1.2) continue; const y = parLect.get(x.lu); if (!y || e < y.e) parLect.set(x.lu, {x, e}); }
          const obs = [...parLect.values()].map(y => y.x).sort((x, y) => x.t - y.t).concat([q]), X = autoPoint(obs);
          if (!X || !obs.every(x => autoEcartR(X, x) < 1.3)) continue;
          for (const x of obs) if (x !== q && autoMemeL(x, q) === 2){ x.g.reverse(); x.n.reverse(); }
          const t = {X, obs: obs.slice(-12), vu: tm, ne: tm, id: a.trId = (a.trId || 0) + 1}; fermer(t); T.push(t);
          for (const x of obs){ const k = orph.indexOf(x); if (k >= 0) orph.splice(k, 1); }
          fait = true; break;
        }
      }
      if (!fait) orph.push(q);
    }
    a.orph = orph.filter(p => tm - p.t < 3000); if (a.orph.length > 400) a.orph.splice(0, a.orph.length - 400);
    a.tr = T.filter(t => tm - t.vu < 45000 && (t.ok || tm - t.vu < 4000)); if (a.tr.length > 60) a.tr.splice(0, a.tr.length - 60);
  }
  /* LES COINS DE LA PIÈCE REPÈRE QU'ON PEUT TROUVER DANS UNE IMAGE : 2 arêtes vives assez longues (4 cm ; moins pour une petite pièce), à plus de
     25° l'une de l'autre, dont les droites se croisent PRÈS DU BOUT de chacune (à 25 mm du bout au plus, et à 8 mm l'une de l'autre au plus).
     Pas seulement 2 arêtes qui partagent un sommet : un limon en U est dessiné en 3 solides (l'âme et 2 ailes) ; au bout, sa longue arête
     et la coupe de l'âme se rejoignent à l'épaisseur d'une tôle près (l'une finit 19 mm avant le bout de l'autre, ou passe 4 mm à côté) -
     dans l'image c'est UN coin (essayé : avec les seuls sommets communs, le limon de l'escalier droit n'avait que 2 coins, et le placement
     automatique se repliait sur les points).
     -> [{P (m, autour du centre), mm (mm du modèle), u (les 2 arêtes, en partant du coin), l (leurs longueurs), e (les 2 arêtes de a.ar), b (leur bout : 0 = a, 1 = b)}] */
  function autoCoinsModele(v){
    const a = v.auto; if (a.cm) return a.cm;
    const E = [], out = [], J = 0.025;
    for (const e of a.arC || a.ar){ if (!e.vif) continue; const d = [e.b[0] - e.a[0], e.b[1] - e.a[1], e.b[2] - e.a[2]], l = Math.hypot(d[0], d[1], d[2]); if (l >= a.lmin) E.push({e, u: [d[0] / l, d[1] / l, d[2] / l], l}); }
    for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++){
      const p = E[i], q = E[j]; if (Math.abs(autoPt(p.u, q.u)) > 0.906) continue;
      for (let bp = 0; bp < 2; bp++) for (let bq = 0; bq < 2; bq++){
        const pa = bp ? p.e.b : p.e.a, qa = bq ? q.e.b : q.e.a; if (autoDist(pa, qa) > 2 * J) continue;
        const up = bp ? [-p.u[0], -p.u[1], -p.u[2]] : p.u, uq = bq ? [-q.u[0], -q.u[1], -q.u[2]] : q.u;      // (du bout vers l'intérieur de l'arête)
        const w = [pa[0] - qa[0], pa[1] - qa[1], pa[2] - qa[2]], b = autoPt(up, uq), d = autoPt(up, w), f = autoPt(uq, w), den = 1 - b * b, s = (b * f - d) / den, t = (f - b * d) / den;
        if (Math.abs(s) > J || Math.abs(t) > J) continue;      // (les droites se croisent près du bout de chaque arête - pas au milieu de l'une)
        const X1 = [pa[0] + s * up[0], pa[1] + s * up[1], pa[2] + s * up[2]], X2 = [qa[0] + t * uq[0], qa[1] + t * uq[1], qa[2] + t * uq[2]]; if (autoDist(X1, X2) > 0.008) continue;
        const P = [(X1[0] + X2[0]) / 2, (X1[1] + X2[1]) / 2, (X1[2] + X2[2]) / 2];
        if (out.some(c => autoDist(c.P, P) < 0.0005 && ((autoPt(c.u[0], up) > 0.999 && autoPt(c.u[1], uq) > 0.999) || (autoPt(c.u[0], uq) > 0.999 && autoPt(c.u[1], up) > 0.999)))) continue;
        out.push({P, mm: [P[0] / KM + v.c[0], P[1] / KM + v.c[1], P[2] / KM + v.c[2]], u: [up, uq], l: [p.l, q.l], e: [p.e, q.e], b: [bp, bq]});
      }
    }
    a.cm = out; return out;
  }
  // le cosinus entre une arête du modèle (w, dans le monde) et le bord e d'un coin vu, en travers du rayon (0,3 si l'arête pointe vers l'œil : on ne sait pas)
  const autoCosL = (o, e, w) => { const k = autoPt(w, o.r), p = [w[0] - k * o.r[0], w[1] - k * o.r[1], w[2] - k * o.r[2]], l = Math.hypot(p[0], p[1], p[2]); return l < 0.2 ? 0.3 : autoPt(p, o.g[e]) / l; };
  /* (4) 2 COINS TROUVÉS (A, B), PRIS POUR 2 COINS DU MODÈLE (MA, MB) : la pose qui met MA sur A et MB sur B. Reste à tourner autour de la
     droite A-B : on essaie tous les 15°, et on garde l'angle où les arêtes du modèle partent comme les bords vus à chaque coin. Puis
     tout s'ajuste ensemble (les coins sur leurs rayons, les arêtes dans les plans des bords). -> {R, T, cout} ou rien */
  function autoPoseDe2(v, A, B, MA, MB, compte){
    const um = norm3([MB.P[0] - MA.P[0], MB.P[1] - MA.P[1], MB.P[2] - MA.P[2]]), uw = norm3([B.X[0] - A.X[0], B.X[1] - A.X[1], B.X[2] - A.X[2]]);
    const ax = autoVec(um, uw), sn = Math.hypot(ax[0], ax[1], ax[2]), cs = autoPt(um, uw); let R0;
    if (sn < 1e-6){ if (cs > 0) R0 = [1, 0, 0, 0, 1, 0, 0, 0, 1]; else { const p = norm3(autoVec(um, Math.abs(um[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])); R0 = expRot([p[0] * Math.PI, p[1] * Math.PI, p[2] * Math.PI]); } }
    else { const th = Math.atan2(sn, cs); R0 = expRot([ax[0] / sn * th, ax[1] / sn * th, ax[2] / sn * th]); }
    const OA = A.obs.slice(-3), OB = B.obs.slice(-3), tourne = phi => mul3(expRot([uw[0] * phi, uw[1] * phi, uw[2] * phi]), R0);
    let phiB = 0, sB = 1e9;
    for (let k = 0; k < 24; k++){
      const R = tourne(k * Math.PI / 12); let s = 0;
      for (const [O, Mx] of [[OA, MA], [OB, MB]]) for (const o of O) for (let e = 0; e < 2; e++){ let b = -1; for (const u of Mx.u){ const c = autoCosL(o, e, rot3(R, u)); if (c > b) b = c; } s += 1 - b; }
      if (s < sB){ sB = s; phiB = k * Math.PI / 12; }
    }
    if (sB > 0.24 * (OA.length + OB.length)) return null;      // (en moyenne à plus de 28° des bords vus : ce n'est pas ça)
    const R = tourne(phiB), mi = rot3(R, [(MA.P[0] + MB.P[0]) / 2, (MA.P[1] + MB.P[1]) / 2, (MA.P[2] + MB.P[2]) / 2]), T = [(A.X[0] + B.X[0]) / 2 - mi[0], (A.X[1] + B.X[1]) / 2 - mi[1], (A.X[2] + B.X[2]) / 2 - mi[2]];
    const L = []; let pds = 0; if (compte) compte.n++;
    for (const [t, Mx] of [[A, MA], [B, MB]]) for (const o of t.obs) for (let e = 0; e < 2; e++){
      L.push({P: Mx.P, o: o.o, C: [{N: o.n[e]}], sa: o.sa, pd: 1}); pds += 1;
      let b = 0.8, ub = null, lb = 0; Mx.u.forEach((u, i) => { const c = autoCosL(o, e, rot3(R, u)); if (c > b){ b = c; ub = u; lb = Mx.l[i]; } });
      if (ub){ const s = Math.min(0.15, 0.5 * lb); L.push({P: [Mx.P[0] + ub[0] * s, Mx.P[1] + ub[1] * s, Mx.P[2] + ub[2] * s], o: o.o, C: [{N: o.n[e]}], sa: o.sa, pd: 0.5}); pds += 0.5; }
    }
    const s = autoSol(L, R, T, 2, 12, null, false, null), cout = autoEq(L, s.R, s.T, 2, false, null, false, null).cout / pds;
    return cout > 1.5 ? null : {R: s.R, T: s.T, cout, A, B};
  }
  // 2 poses mettent-elles la pièce repère au même endroit (ses coins, à « tol » près) ? Une pièce symétrique peut y être tournée d'un demi-tour : c'est la même place.
  function autoMemePlace(v, p, q, tol){
    const M = autoCoinsModele(v), Q = M.map(c => { const X = rot3(q.R, c.P); return [X[0] + q.T[0], X[1] + q.T[1], X[2] + q.T[2]]; });
    for (const c of M){ const X = rot3(p.R, c.P); X[0] += p.T[0]; X[1] += p.T[1]; X[2] += p.T[2]; let m = 1e9; for (const Y of Q){ const d = autoDist(X, Y); if (d < m) m = d; } if (m > tol) return false; }
    return true;
  }
  /* LES SYMÉTRIES DE LA PIÈCE REPÈRE : les façons de la tourner qui remettent chacun de ses coins sur un coin, arêtes comprises (un plat
     rectangulaire : 4 ; un tube carré : 8 ; une pièce encochée d'un seul côté : une seule, ne rien faire). Dans une image, rien ne
     distingue ces poses-là. -> [{g (rotation), t (glissement), pm (quel coin va sur quel coin)}], « ne rien faire » en premier */
  function autoSymetries(v){
    const M = autoCoinsModele(v), n = M.length, out = [{g: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0], pm: M.map((c, i) => i)}]; if (n < 3 || n > 64) return out;
    const de = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const repere = (A, B, C) => { const e1 = norm3(de(A, B)), w = de(A, C), k = autoPt(w, e1), e2 = norm3([w[0] - k * e1[0], w[1] - k * e1[1], w[2] - k * e1[2]]), e3 = autoVec(e1, e2); return [e1[0], e2[0], e3[0], e1[1], e2[1], e3[1], e1[2], e2[2], e3[2]]; };
    let ref = null;
    for (let i = 1; i < n && !ref; i++) for (let j = i + 1; j < n; j++){ const c = autoVec(de(M[0].P, M[i].P), de(M[0].P, M[j].P)); if (Math.hypot(c[0], c[1], c[2]) > 1e-4){ ref = [M[0].P, M[i].P, M[j].P]; break; } }
    if (!ref) return out;
    const F0 = repere(ref[0], ref[1], ref[2]), F0t = [F0[0], F0[3], F0[6], F0[1], F0[4], F0[7], F0[2], F0[5], F0[8]], d01 = autoDist(ref[0], ref[1]), d02 = autoDist(ref[0], ref[2]), d12 = autoDist(ref[1], ref[2]);
    for (const A of M) for (const B of M){
      if (A === B || Math.abs(autoDist(A.P, B.P) - d01) > 0.002) continue;
      for (const C of M){
        if (C === A || C === B || Math.abs(autoDist(A.P, C.P) - d02) > 0.002 || Math.abs(autoDist(B.P, C.P) - d12) > 0.002) continue;
        const g = mul3(repere(A.P, B.P, C.P), F0t), q = rot3(g, ref[0]), t = [A.P[0] - q[0], A.P[1] - q[1], A.P[2] - q[2]];
        if (out.some(h => h.g.every((x, i) => Math.abs(x - g[i]) < 1e-3) && autoDist(h.t, t) < 0.001)) continue;
        const pm = M.map(m => { const X = rot3(g, m.P); X[0] += t[0]; X[1] += t[1]; X[2] += t[2]; return M.findIndex(k => autoDist(k.P, X) < 0.002 && m.u.every(u => { const w = rot3(g, u); return k.u.some(x => autoPt(x, w) > 0.99); })); });
        if (pm.every(i => i >= 0)) out.push({g, t, pm});
      }
    }
    return out;
  }
  /* les paires de coins du modèle (p, q) à essayer : une seule par famille de paires que les symétries échangent (elles donnent la même place à la pièce) */
  function autoPaires(v){
    const a = v.auto; if (a.paires) return a.paires;
    const M = autoCoinsModele(v), n = M.length, out = [];
    for (let p = 0; p < n; p++) for (let q = 0; q < n; q++){
      if (p === q) continue; let mini = p * n + q; for (const s of a.sym) mini = Math.min(mini, s.pm[p] * n + s.pm[q]);
      if (mini === p * n + q) out.push({p, q, d: autoDist(M[p].P, M[q].P)});
    }
    a.paires = out; return out;
  }
  /* les poses possibles : chaque paire de coins trouvés (vus depuis 30 s au plus, et dont la profondeur est sûre à 3,5 cm : il faut avoir
     assez bougé) écartés comme 2 coins du modèle (à 12 mm près, plus ce que leur profondeur flotte), les coins les plus sûrs d'abord ;
     6 au plus, la mieux ajustée d'abord, chacune une seule fois. (Sans cette exigence, 2 coins du dossier d'une chaise, vus de 3
     endroits trop proches, passaient pour 2 coins du dessus de la table : la distance entre eux n'était pas encore connue.) */
  function autoCandidats(v, tm){
    const a = v.auto, M = autoCoinsModele(v), PQ = autoPaires(v), T = a.tr.filter(t => t.ok && t.sig <= AUTO.sigMax && tm - t.vu < 30000), paires = [], out = [], compte = {n: 0};
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++){ const d = autoDist(T[i].X, T[j].X); if (d >= a.dmin) paires.push({A: T[i], B: T[j], d, s: T[i].sig + T[j].sig}); }
    paires.sort((x, y) => x.s - y.s);
    for (const pr of paires){
      const tol = Math.min(0.06, 0.012 + 2 * pr.s);
      for (const k of PQ){
        if (Math.abs(k.d - pr.d) > tol || compte.n >= 40) continue;
        for (const [A, B] of [[pr.A, pr.B], [pr.B, pr.A]]){ const c = autoPoseDe2(v, A, B, M[k.p], M[k.q], compte); if (c) out.push(c); }
      }
    }
    out.sort((x, y) => x.cout - y.cout);
    const uniq = []; for (const c of out){ if (uniq.length >= 6) break; if (!uniq.some(u => autoMemePlace(v, u, c, 0.012))) uniq.push(c); }
    return uniq;
  }
  /* ALIGNER LA PIÈCE REPÈRE SEULE sur l'image déjà lue (à la pose R0, T0), du plus large au plus fin. En cherchant, les autres pièces ne
     tirent pas : c'est la pièce repère qu'on place, et ce sont SES coins qui comptent. « su » : ce que les rayons des coins disent déjà
     de la pose (l'image n'ajuste alors que le reste) ; et rien ne part loin d'où il était (la retenue, comme toujours). -> {z, R, T, colle, nvu, nin, rms, nar, dans} ou rien (trop peu de la pièce à l'écran) */
  const ETAPES_PISTE = [[2, 10, 2.5, 8], [1, 9, 1.5, 8], [1, 5, 1, 10]];
  function autoCaler(v, z, R0, T0, su){
    let R = R0, T = T0, E = null, L = null;
    for (const [pas, K, sig, tours] of ETAPES_PISTE){
      E = autoPoints(v, z, R, T, R0, T0, (K + 2) * pas + 4, 0, true); if (E.nref < 12) return null;
      autoBords(E, z, pas, K); if (pas === 1) autoUnique(E); L = autoPlans(E, z); if (L.length < 10) return null;
      let s = autoSol(L, R, T, sig, tours, autoRetenue(v, R, T, z, K > 6 ? 12 : 5), false, su); R = s.R; T = s.T;
      if (K <= 6){ s = autoSol(L, R, T, sig, tours, autoRetenue(v, R, T, z, 5), true, su); R = s.R; T = s.T; }
    }
    const b = autoBilan(L, R, T);
    return {z, R, T, nvu: E.nref, nin: b.nin, rms: b.rms, nar: b.nar, dans: b.dans, colle: b.nin >= 20 && b.nin >= AUTO.part * E.nref && b.rms <= 1.15 && b.nar >= 2};
  }
  const autoDroite = P => { let sx = 0, sy = 0; for (const p of P){ sx += p[0]; sy += p[1]; } const mx = sx / P.length, my = sy / P.length; let cxx = 0, cyy = 0, cxy = 0;
    for (const p of P){ cxx += (p[0] - mx) * (p[0] - mx); cyy += (p[1] - my) * (p[1] - my); cxy += (p[0] - mx) * (p[1] - my); } const th = 0.5 * Math.atan2(2 * cxy, cxx - cyy); return {x: mx, y: my, dx: Math.cos(th), dy: Math.sin(th)}; };
  const autoCroise = (p, q) => { const cr = p.dx * q.dy - p.dy * q.dx; if (Math.abs(cr) < 0.2) return null; const t = ((q.x - p.x) * q.dy - (q.y - p.y) * q.dx) / cr; return [p.x + t * p.dx, p.y + t * p.dy]; };
  /* LE CONTRÔLE D'UNE POSE DANS L'IMAGE. Ce qui manquait (sa vidéo : 3 bords sur la table, le 4e dans le vide, et « accroché ») :
     - les bords visibles de la pièce repère doivent tomber sur un bord de l'image (à 2 pixels près) : 60 % de leurs points en tout, et
       AUCUN bord dans le vide (moins de 30 % de ses points). Les arêtes jumelles - le dessus et le dessous d'un plat mince, 2 traits à
       quelques pixels - comptent pour un seul bord. Un bord en partie caché (une chaise devant, un outil posé dessus) passe ;
     - un COIN est confirmé quand ses 2 arêtes sont soutenues jusqu'à lui ET s'arrêtent là : juste après le coin, dans le prolongement,
       plus de bord (un joint de planche qui bute sur le bord de la table continue ; le coin de la table, non). Sa place exacte
       dans l'image : là où se croisent les 2 bords trouvés. Et si une de ses arêtes a une jumelle visible, la jumelle doit être soutenue aussi.
     -> {ok, part, bords, manque, faibles, coins: [{k (dans autoCoinsModele), x, y}]} */
  function autoControle(v, z, R, T, vp){
    const a = v.auto, M = autoCoinsModele(v), o = S.vue.oeil, fw = z.fw, fh = z.fh, A = [], tous = [], larges = [];
    autoLire(v, z, R, T, vp);                              // (l'image, et la profondeur du modèle À CETTE POSE : ce qu'il cache, là où il ne dessine rien)
    const d0 = [o[0] - T[0], o[1] - T[1], o[2] - T[2]], eL = [R[0] * d0[0] + R[3] * d0[1] + R[6] * d0[2], R[1] * d0[0] + R[4] * d0[1] + R[7] * d0[2], R[2] * d0[0] + R[5] * d0[1] + R[8] * d0[2]];
    if (!a.arT) a.arT = a.ar.concat((a.arC || []).filter(e => e.fleur));      // (les arêtes visibles, plus celles qu'une voisine à fleur cache : pour les coins seulement)
    for (const e of a.arT){
      const qx = eL[0] - e.a[0], qy = eL[1] - e.a[1], qz = eL[2] - e.a[2], f1 = e.n1[0] * qx + e.n1[1] * qy + e.n1[2] * qz > 0, f2 = e.n2[0] * qx + e.n2[1] * qy + e.n2[2] * qz > 0;
      if (!(e.vif ? (f1 || f2) : (f1 !== f2))) continue;
      const sg = autoSeg(e, R, T); if (!sg) continue;
      const ax = (sg.pa[0] - z.x) * z.sx, ay = (z.y + z.h - sg.pa[1]) * z.sy, bx = (sg.pb[0] - z.x) * z.sx, by = (z.y + z.h - sg.pb[1]) * z.sy, lg = Math.hypot(bx - ax, by - ay); if (lg < 12) continue;
      A.push({e, ax, ay, bx, by, lg, tx: (bx - ax) / lg, ty: (by - ay) / lg, wa: sg.pa[2], wb: sg.pb[2], coupe: sg.ta > 0 || sg.tb < 1, P: [], n: 0, ok: 0, fleur: !!e.fleur, pli: f1 && f2});      // (pli : ses 2 faces se voient - un pli entre 2 faces, pas le bord de la pièce sur le fond)
    }
    for (const s of A){
      const nb = Math.floor(s.lg / 6);
      for (let k = 0; k < nb; k++){
        const d = 3 + k * 6, x = s.ax + s.tx * d, y = s.ay + s.ty * d, ix = Math.floor(x), iy = Math.floor(y); if (ix < 7 || iy < 7 || ix >= fw - 7 || iy >= fh - 7) continue;
        const u = d / s.lg, wP = 1 / ((1 - u) / s.wa + u / s.wb); let zm = 0;
        for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++){ const q = autoProf(z, ix + c, iy + b); if (q > zm) zm = q; }
        if (wP > zm + 0.0015 + 0.0007 * wP) continue;      // (caché par une pièce)
        const p = {x, y, tx: s.tx, ty: s.ty, C: [], f: 0, dc: 0, sg: 0, k}; s.P.push(p); (s.fleur ? larges : tous).push(p);
      }
    }
    if (tous.length) autoBords(tous, z, 1, 3);
    if (larges.length) autoBords(larges, z, 1, 6);          // (une arête cachée par une voisine à fleur : le bord est à l'épaisseur de la voisine près - ± 5 pixels)
    let nT = 0, okT = 0;
    for (const s of A){ const lim = s.fleur ? 5 : 2;
      for (const p of s.P){ let fm = 0; for (const c of p.C) if (Math.abs(c.d) <= lim && Math.abs(c.f) > fm) fm = Math.abs(c.f);
        for (const c of p.C) if (Math.abs(c.d) <= lim && Math.abs(c.f) >= 0.4 * fm && (!p.f || Math.abs(c.d) < Math.abs(p.dc))){ p.f = Math.abs(c.f); p.dc = c.d; p.sg = c.f > 0 ? 1 : -1; }      // (le bord le plus près de l'arête, s'il n'est pas 2 fois et demie moins net que le plus net)
      }
      // UN BORD EST UNE LIGNE, PAS DU GRAIN. Sur un mur crépi, un tapis, du bois veiné, chaque point trouve « un bord » à 2 pixels : essayé, dans la
      // cuisine SANS la table, le dessus dressé contre un dossier de chaise était soutenu à 75-83 % par le crépi du mur, et un « coin » s'allumait sur la
      // chaise. Un point ne compte que s'il fait partie d'une suite d'au moins 3 points voisins le long de l'arête (18 pixels) qui trouvent le MÊME bord :
      // du même sens (clair -> foncé), à 1 pixel près l'un de l'autre. Une vraie arête en fait de longues suites ; le grain, presque jamais.
      const P = s.P;
      if (AUTO.ligne && P.length >= 3) for (let i = 0; i < P.length; ){
        let j = i; while (j + 1 < P.length && P[j].f > 0 && P[j + 1].f > 0 && P[j + 1].k === P[j].k + 1 && P[j + 1].sg === P[j].sg && Math.abs(P[j + 1].dc - P[j].dc) <= 1) j++;
        if (j - i < 2) for (let q = i; q <= j; q++) P[q].f = 0;
        i = j + 1;
      }
      s.n = P.length; s.ok = P.reduce((n, q) => n + (q.f > 0 ? 1 : 0), 0);
      if (!s.fleur){ nT += s.n; okT += s.ok; } }
    const G = [];
    for (const s of A){
      if (s.n < 5 || s.fleur) continue; let g = null;
      for (const q of G){
        const r = q[0]; if (Math.abs(s.tx * r.tx + s.ty * r.ty) < 0.992) continue;
        if (Math.abs(((s.ax + s.bx) / 2 - r.ax) * -r.ty + ((s.ay + s.by) / 2 - r.ay) * r.tx) > 16) continue;
        const t0 = (s.ax - r.ax) * r.tx + (s.ay - r.ay) * r.ty, t1 = (s.bx - r.ax) * r.tx + (s.by - r.ay) * r.ty;
        if (Math.min(Math.max(t0, t1), r.lg) - Math.max(Math.min(t0, t1), 0) > 0.6 * Math.min(s.lg, r.lg)){ g = q; break; }
      }
      if (g) g.push(s); else G.push([s]);
    }
    for (const g of G) for (const s of g) s.g = g;
    let manque = 0, faibles = 0; for (const g of G){ const b = Math.max(...g.map(s => s.ok / s.n)); if (b < AUTO.partBord) manque++; if (b < 0.3) faibles++; }
    const coins = [], decal = [], tr = RA.essai ? [] : null, non = (k, quoi) => { if (tr) tr.push(k + ":" + quoi); };      // (tr : essais seulement - ce qui est décidé pour chaque coin)
    M.forEach((c, k) => {
      const X = rot3(R, c.P), pr = autoProj([X[0] + T[0], X[1] + T[1], X[2] + T[2]]); if (!(pr[2] > 0.15)) return;
      const cx = (pr[0] - z.x) * z.sx, cy = (z.y + z.h - pr[1]) * z.sy; if (cx < 14 || cy < 14 || cx >= fw - 14 || cy >= fh - 14) return;
      const inc = [];
      for (let n = 0; n < 2; n++){ const s = A.find(x => x.e === c.e[n]); if (s && !s.coupe && s.lg >= 28) inc.push(c.b[n] ? {s, sx: -s.tx, sy: -s.ty} : {s, sx: s.tx, sy: s.ty}); }
      if (inc.length < 2) return non(k, "arêtes " + inc.length);
      const paire = Math.abs(inc[0].sx * inc[1].sy - inc[0].sy * inc[1].sx) > 0.34 ? inc : null;
      if (!paire) return non(k, "paire");
      // LES ARÊTES JUMELLES (le dessus et le dessous d'un plat : 2 traits parallèles à quelques pixels). Si le modèle en montre 2 près de ce coin et
      // que l'image n'en soutient qu'une, la pose est peut-être décalée d'un trait (le dessus du modèle sur le dessous de la vraie pièce) : on ne
      // sait pas lequel des 2 coins on voit - pas de rayon (essayé : un coin pris pour son jumeau, 21 mm plus bas, le dessus posé penché de 1,8°).
      // UNE EXCEPTION, vue sur une VRAIE image de la table de Jean-Julien : le dessous du plateau ne s'y voit pas (le tablier, du même bois, est juste
      // derrière) - le coin proche n'était jamais confirmé. Quand l'arête du coin est un PLI (ses 2 faces se voient : le dessus et le chant) et que sa
      // jumelle est le bord du chant sur le fond, la jumelle peut manquer SI l'image ne montre aucun trait de l'autre côté de l'arête, à la même
      // distance : une pose décalée d'un trait y montrerait le vrai pli. (L'inverse - le bord soutenu, le pli pas - reste refusé.)
      // Un coin confirmé grâce à cette exception (ex) n'ouvre pas une piste, et ne compte que sur une piste déjà tenue par 2 coins sûrs (voir
      // autoNoterCoins) : les 2 traits d'un plat mince, c'est aussi ce qui fait reconnaître la pièce quand la pose est encore libre.
      let exc = false;
      for (const q of paire) for (const t of q.s.g || []){
        if (t === q.s) continue;
        const nx = -q.s.ty, ny = q.s.tx; if (Math.abs((t.ax - q.s.ax) * nx + (t.ay - q.s.ay) * ny) < 3) continue;      // (à moins de 3 pixels : on ne les sépare pas)
        const pr = t.P.filter(p => Math.hypot(p.x - cx, p.y - cy) <= 60); if (pr.length < 3) continue;
        const sj = pr.filter(p => p.f > 0).length; if (sj >= 0.5 * pr.length) continue;      // (la jumelle est soutenue : c'est le bon trait)
        let passe = false, sm = -1;
        if (AUTO.exJum && q.s.pli && !t.pli){
          const F = q.s.P.filter(p => p.f > 0 && Math.hypot(p.x - cx, p.y - cy) <= 70).map(p => p.f).sort((x, y) => x - y), fm = F.length ? F[F.length >> 1] : 0;
          const mi = pr.map(p => { const dp = (p.x - q.s.ax) * nx + (p.y - q.s.ay) * ny; return {x: p.x - 2 * dp * nx, y: p.y - 2 * dp * ny, tx: q.s.tx, ty: q.s.ty, C: []}; }).filter(p => p.x >= 7 && p.y >= 7 && p.x < fw - 7 && p.y < fh - 7);
          if (mi.length >= 3 && fm > 0){ autoBords(mi, z, 1, 3); sm = mi.filter(p => p.C.some(c2 => Math.abs(c2.d) <= 2 && Math.abs(c2.f) >= 0.4 * fm)).length / mi.length; passe = sm <= 0.3; }
        }
        if (tr) tr.push(k + ":jum " + sj + "/" + pr.length + (q.s.pli ? " pli" : " bord") + (t.pli ? "-pli" : "-bord") + (sm >= 0 ? " miroir " + Math.round(sm * 100) + "%" : ""));
        if (!passe){
          // (v1.0.80) LE DÉCALAGE POSSIBLE : l'arête du coin est soutenue, sa jumelle ne l'est pas, et rien n'excuse la jumelle - le dessin est peut-être décalé
          // d'un trait (le dessous du plat dessiné sur le dessus du vrai). De combien : ce qui amène la jumelle là où est l'arête soutenue (voir autoJumelles).
          if (q.s.n >= 5 && q.s.ok >= 0.6 * q.s.n){
            const e1 = q.s.e, e2 = t.e, u = norm3([e1.b[0] - e1.a[0], e1.b[1] - e1.a[1], e1.b[2] - e1.a[2]]), w = [e1.a[0] - e2.a[0], e1.a[1] - e2.a[1], e1.a[2] - e2.a[2]], pu = w[0] * u[0] + w[1] * u[1] + w[2] * u[2];
            const d = [w[0] - pu * u[0], w[1] - pu * u[1], w[2] - pu * u[2]];
            if (Math.hypot(d[0], d[1], d[2]) > 0.002 && !decal.some(x => Math.hypot(x[0] - d[0], x[1] - d[1], x[2] - d[2]) < 0.001)) decal.push(d);
          }
          return non(k, "jumelle");
        }
        exc = true;
      }
      let net = 0; const dr = [];
      for (const q of paire){
        const pres = q.s.P.filter(p => { const d = (p.x - cx) * q.sx + (p.y - cy) * q.sy; return d >= 3 && d <= 40; }), sout = pres.filter(p => p.f > 0);
        if (pres.length < 3 || sout.length < 0.6 * pres.length) return non(k, "soutien " + sout.length + "/" + pres.length);      // (l'arête n'est pas soutenue jusqu'au coin)
        const F = sout.map(p => p.f).sort((x, y) => x - y), fm = F[F.length >> 1], apres = [];
        for (const d of [8, 13, 18, 24, 30]){
          const x = cx - q.sx * d, y = cy - q.sy * d, ix = Math.floor(x), iy = Math.floor(y); if (ix < 7 || iy < 7 || ix >= fw - 7 || iy >= fh - 7) continue;
          let libre = true; for (let b = -2; b <= 2 && libre; b += 2) for (let c2 = -2; c2 <= 2; c2 += 2) if (autoProf(z, ix + c2, iy + b) < AUTO.loin * 0.95){ libre = false; break; }
          if (libre) apres.push({x, y, tx: q.sx, ty: q.sy, C: []});
        }
        if (apres.length >= 3){
          autoBords(apres, z, 1, 3);
          const cont = apres.filter(p => p.C.some(c2 => Math.abs(c2.d) <= 1.5 && Math.abs(c2.f) >= 0.5 * fm)).length;
          if (cont >= 0.6 * apres.length) return non(k, "continue");      // (elle CONTINUE après le coin : une ligne qui passe, pas un coin)
          if (cont <= 0.34 * apres.length) net++;
        }
        const P = q.s.P.filter(p => p.f > 0 && Math.hypot(p.x - cx, p.y - cy) <= 70).map(p => [p.x - p.ty * p.dc, p.y + p.tx * p.dc]); if (P.length < 3) return non(k, "droite");
        dr.push(autoDroite(P));
      }
      if (!net) return non(k, "pas net");                   // (on n'a pu voir d'aucune des 2 arêtes qu'elle s'arrête : on ne sait pas)
      const X2 = autoCroise(dr[0], dr[1]); if (!X2 || Math.hypot(X2[0] - cx, X2[1] - cy) > (paire.some(q => q.s.fleur) ? 8 : 5)) return non(k, "à " + (X2 ? Math.hypot(X2[0] - cx, X2[1] - cy).toFixed(1) : "?") + " px");
      coins.push({k, x: X2[0], y: X2[1], ex: exc, long: Math.min(paire[0].s.ok / paire[0].s.n, paire[1].s.ok / paire[1].s.n)}); non(k, exc ? "OUI (sans sa jumelle)" : "OUI");      // (long, v1.0.80 : la part soutenue de la moins soutenue de ses 2 arêtes, sur toute leur longueur visible)
    });
    if (tr) a.ctl = {part: Math.round(100 * (nT ? okT / nT : 0)), bords: G.length, manque, faibles, coins: tr.join(" ")};
    return {ok: G.length >= 2 && nT >= 16 && okT >= 0.6 * nT && !faibles, part: nT ? okT / nT : 0, bords: G.length, manque, faibles, coins, decal};
  }
  /* 3 COINS QUI FIXENT LA PIÈCE : pas en ligne, et assez écartés (au moins 10 cm entre eux et du troisième à la ligne des 2 autres - moins
     pour une pièce étroite : 60 % de sa 2e dimension). -> [nombre de coins bien écartés (3 au plus), vrai si 3 coins fixent la pose] */
  function autoTrois(a, P){
    const m = a.dmin, garde = [];
    for (const p of P) if (garde.every(q => autoDist(p, q) >= m)) garde.push(p);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++){
      const ab = autoDist(P[i], P[j]), bc = autoDist(P[j], P[k]), ca = autoDist(P[k], P[i]); if (ab < m || bc < m || ca < m) continue;
      const n = autoVec([P[j][0] - P[i][0], P[j][1] - P[i][1], P[j][2] - P[i][2]], [P[k][0] - P[i][0], P[k][1] - P[i][1], P[k][2] - P[i][2]]);
      if (Math.hypot(n[0], n[1], n[2]) / Math.max(ab, bc, ca) >= m) return [3, true];
    }
    return [Math.min(2, garde.length), false];
  }
  /* LA PIÈCE REPÈRE SE PLACE-T-ELLE PAR SES COINS ? Il lui faut 3 coins qui la tiennent BIEN : écartés, pas en ligne, et pas serrés dans la
     largeur d'une pièce longue. On prend les 3 meilleurs coins du modèle et on regarde de combien une erreur d'un millimètre sur eux déplace
     le point de la pièce le plus loin d'eux (son éloignement, divisé par la hauteur du triangle des 3 coins) : pas plus de 4 fois. Le dessus
     d'une table : 1,5 fois. Un limon de 3,2 m, large de 19 cm : 8 fois - la piste trouvée à un bout restait à 5 ou 15 cm de la vraie place à
     l'autre bout, le coin de l'autre bout n'y était jamais confirmé, et rien ne se posait (essayé : en tournant autour d'un bout, et en
     longeant la pièce d'un bout à l'autre). Dans ce cas, comme pour une barre ronde, le placement se fait avec les points, et on le dit. */
  /* (v1.0.81) UNE PIÈCE QUI PEUT SERVIR DE REPÈRE : 4 coins nets, dont 3 qui la tiennent bien. Jean-Julien 2026-12-26 11:54 : « Je ne veux plus avoir la fonction
     de placée les points, ça ne vas pas bien ». Il n'y a plus que le placement automatique : une pièce qui n'a pas ces 3 coins (un limon, une barre ronde)
     est refusée AU MOMENT DE LA CHOISIR, sur le modèle - pas devant l'acier, la caméra ouverte. -> rien (elle va), ou le message à montrer. */
  function repereRefus(p){
    if (coinsNets(p).length < 4) return "vPasCoins";
    const v = verifCreer(p); autoPreparer(v); autoBatir(v, true); const ok = autoTientParCoins(v); verifFermer(v);
    return ok ? null : "vAutoSansCoins";
  }
  RA.repereRefus = repereRefus;
  function autoTientParCoins(v){
    const a = v.auto, M = autoCoinsModele(v), P = [];
    for (const c of M) if (P.every(q => autoDist(q, c.P) >= a.dmin)) P.push(c.P);      // (un coin par endroit)
    let mieux = 1e9;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++){
      const ab = autoDist(P[i], P[j]), bc = autoDist(P[j], P[k]), ca = autoDist(P[k], P[i]);
      const n = autoVec([P[j][0] - P[i][0], P[j][1] - P[i][1], P[j][2] - P[i][2]], [P[k][0] - P[i][0], P[k][1] - P[i][1], P[k][2] - P[i][2]]), h = Math.hypot(n[0], n[1], n[2]) / Math.max(ab, bc, ca); if (h < a.dmin) continue;
      const g = [(P[i][0] + P[j][0] + P[k][0]) / 3, (P[i][1] + P[j][1] + P[k][1]) / 3, (P[i][2] + P[j][2] + P[k][2]) / 3]; let loin = 0; for (const q of a.coinsM) loin = Math.max(loin, autoDist(q, g));
      mieux = Math.min(mieux, loin / h);
    }
    a.tenue = mieux; return mieux <= 4;
  }
  /* (5) LES COINS CONFIRMÉS D'UNE LECTURE DEVIENNENT DES RAYONS de la piste (comme des points orange posés tout seuls). Un rayon par coin et
     par endroit (tous les 8 cm le long du geste) ; 5 au plus par coin. Puis la pose de la piste se recalcule sur tous ses rayons, en partant de l'alignement de
     cette lecture : ce que les rayons ne fixent pas encore reste là où l'image l'a mis. */
  function autoNoterCoins(v, h, r, c, tm){
    const a = v.auto, M = autoCoinsModele(v), z = r.z, o = S.vue.oeil.slice(), sa = 2 * 2 / (S.vue.P[5] * S.cssH), neufs = [];
    // UN COIN CONFIRMÉ SANS SA JUMELLE (l'exception d'autoControle) NE COMPTE QUE SUR UNE PISTE DÉJÀ TENUE PAR 2 COINS SÛRS, bien écartés (confirmés sans
    // l'exception) : la pose n'a alors plus qu'un tour libre, autour de ces 2 coins, et le 3e coin ne peut être que là où le modèle le met. Essayé sans cette
    // condition, en longeant la table de près : une piste juste (1 coin sûr) partait à 20-60 cm de sa place dès qu'un coin « sans jumelle » s'y ajoutait.
    const surs = new Set(h.obs.filter(q => !q.ex).map(q => q.i)); for (const k of c.coins) if (!k.ex) surs.add(k.k);
    const deuxSurs = autoTrois(a, [...surs].map(i => M[i].P))[0] >= 2;
    for (const k of c.coins){
      if (k.ex && !deuxSurs) continue;
      const ob = {i: k.k, P: M[k.k].P, o, d: autoRayon(z, k.x, k.y), sa: M[k.k].e.some(e => e.fleur) ? 2.5 * sa : sa, tm, ex: !!k.ex};
      const memes = h.obs.filter(q => q.i === k.k), pres = memes.find(q => autoDist(q.o, o) < 0.08);
      if (pres){ if (tm - pres.tm < 10000) continue; h.obs[h.obs.indexOf(pres)] = ob; }      // (déjà un rayon de cet endroit : on le garde, sauf s'il date)
      else {
        if (memes.length >= 5){                           // (5 au plus par coin : on garde les plus ÉCARTÉS - celui qui part est le plus près d'un autre, pas le plus vieux)
          let part = null, dp = 1e9;
          for (const q of memes){ let d = autoDist(q.o, o); for (const x of memes) if (x !== q) d = Math.min(d, autoDist(q.o, x.o)); if (d < dp - 1e-9){ dp = d; part = q; } }
          h.obs.splice(h.obs.indexOf(part), 1);
        }
        h.obs.push(ob);
      }
      neufs.push(ob);
    }
    h.obs = h.obs.filter(q => tm - q.tm < 25000 || h.obs.filter(x => x.i === q.i && x.tm > q.tm).length < 2);
    const resoudre = () => { const s2 = ajuster(h.obs, r.R, r.T, 20, new Set(h.obs.map(q => q.i)).size >= 2); return s2.devant ? s2 : null; };
    let s = h.obs.length ? resoudre() : null;
    if (s && neufs.length){
      // LES RAYONS S'ACCORDENT-ILS ? Une vraie pièce : chaque coin est sur tous ses rayons, d'où qu'on le regarde. Une fausse piste (un objet de la
      // même forme vue mais pas de la même taille, pris pour la pièce plus loin ou plus près) : dès qu'on bouge, les rayons ne se croisent plus
      // sur ses coins. Un rayon à plus de 2 tolérances : la lecture compte CONTRE la piste (3 de suite : abandonnée), ses rayons ne sont pas gardés.
      const ec = q => { const X = rot3(s.R, q.P); return autoEcartR([X[0] + s.T[0], X[1] + s.T[1], X[2] + s.T[2]], {o: q.o, r: q.d, sa: q.sa}); };
      if (h.obs.some(q => ec(q) > 2)){ h.contre = (h.contre || 0) + 1; h.obs = h.obs.filter(q => !neufs.includes(q)); s = h.obs.length ? resoudre() : null; }
      else h.contre = 0;
    }
    if (s){ h.R = s.R; h.T = s.T; h.e2 = s.e2; } else { h.R = r.R; h.T = r.T; h.e2 = 0; }
    const I = [...new Set(h.obs.map(q => q.i))], seg = [];      // ce qu'on montre : les coins trouvés (des ronds verts), et le bord entre 2 coins trouvés (en millimètres du modèle)
    for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++){ const p = M[I[i]], q = M[I[j]]; if (p.e.some(e => q.e.includes(e))) seg.push(p.mm[0], p.mm[1], p.mm[2], q.mm[0], q.mm[1], q.mm[2]); }
    h.vus = I.map(i => M[i].mm); h.seg = seg;
    h.reste = M.filter((m, i) => !I.includes(i) && I.every(j => autoDist(m.P, M[j].P) >= a.dmin)).map(m => m.mm);      // (les coins qui restent à montrer : assez loin de ceux qu'on a)
    const tr = autoTrois(a, I.map(i => M[i].P)); h.trois = tr[1];
    if (tr[0] !== a.nbCoins){ if (tr[0] > a.nbCoins) vibrer(8); a.nbCoins = tr[0]; majUI(); }
    if (RA.essai) (a.hist77 = a.hist77 || []).push({l: a.lect, c: c.coins.map(k => k.k), obs: h.obs.length, contre: h.contre || 0, trois: h.trois, f: h.trois ? Math.round(autoFixe(v, h) * 1000) : null});
    h.t = tm; return c.coins.length;
  }
  /* LE BON SENS DE L'ASSEMBLAGE. Une pièce repère symétrique (un plat rectangulaire, un tube carré) se retrouve aussi bien tournée d'un
     demi-tour : la pièce est à la même place, mais le reste de l'assemblage part de l'autre côté. Ce sont LES AUTRES PIÈCES qui le
     disent : de tous les sens possibles, on garde celui où le plus de leurs arêtes tombent sur un bord de l'image. Rien d'autre à
     voir d'ici (ou à égalité) : debout comme dans le modèle. */
  function autoBonSens(v, R, T, vp){
    const a = v.auto; if (a.sym.length < 2) return {R, T};
    let best = {R, T}, nb = -1e9; a.sens2 = [];
    for (const y of a.sym){
      const Rg = mul3(R, y.g), d = rot3(R, y.t), Tg = [T[0] + d[0], T[1] + d[1], T[2] + d[2]], z = autoZone(v, Rg, Tg); if (!z) continue;
      autoLire(v, z, Rg, Tg, vp); const s = autoSoutien(v, z, Rg, Tg, Rg, Tg), note = (s.naut >= 12 ? s.aut - 0.35 * s.naut : 0) + 3 * Rg[5];
      a.sens2.push([s.aut, s.naut, Math.round(Rg[5] * 100) / 100]);
      if (note > nb + 1e-6){ nb = note; best = {R: Rg, T: Tg}; }
    }
    return best;
  }
  /* LES RAYONS FIXENT-ILS VRAIMENT LA PIÈCE ? De combien le point de la pièce le plus mal tenu peut bouger (en mètres) si chaque rayon se trompe de sa
     tolérance (2 pixels) : la même mesure que la précision affichée (autoPrecision), sur les seuls rayons de la piste. Pas plus de 2 cm pour poser
     (AUTO.fixe). 3 coins dont 2 vus de 2 endroits ne suffisent pas : essayé, debout au bout de la table sans se déplacer - les 2 coins du fond
     regardés de 2 endroits à 9 cm l'un de l'autre, à 1,7 m, et le coin proche vu une seule fois : toute la pièce glisse le long des rayons (elle
     s'éloigne et pique du nez) sans qu'aucun rayon ni l'image de ce point de vue ne le montre - posée 1 fois sur 6 à 11 cm de sa place à l'autre bout.
     Il faut s'être DÉPLACÉ : c'est ce que demandent les messages (« tournez autour », « continuez de tourner autour de la pièce »). */
  function autoFixe(v, h){
    const inv = inverse6(equations(h.obs, h.R, h.T, true).H); if (!inv) return 9;
    let pire = 0;
    for (const b of v.boite){
      const X = rot3(h.R, mdl(v, b)), J = [[0, X[2], -X[1], 1, 0, 0], [-X[2], 0, X[0], 0, 1, 0], [X[1], -X[0], 0, 0, 0, 1]]; let tr = 0;
      for (const r of J) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) tr += r[i] * inv[i * 6 + j] * r[j];
      if (tr > pire) pire = tr;
    }
    return Math.sqrt(Math.max(0, pire));
  }
  /* UNE VUE D'ENSEMBLE ? 3 coins de la pièce repère qui fixent sa pose (bien écartés, pas en ligne - autoTrois) sont à l'écran EN MÊME TEMPS, à la pose R, T.
     (Toute la pièce à l'écran serait trop demander : le téléphone tenu debout ne voit que 32° de large - une table de 74 cm vue par le bout, il faudrait
     1,3 m de recul ; vue de coin, un de ses 4 coins sort toujours de l'écran.) */
  function autoEntier(v, R, T){
    const P = [];
    for (const c of autoCoinsModele(v)){ const X = rot3(R, c.P), q = autoProj([X[0] + T[0], X[1] + T[1], X[2] + T[2]]); if (q[2] > 0.15 && q[0] >= 6 && q[1] >= 6 && q[0] <= S.cssW - 6 && q[1] <= S.cssH - 6) P.push(c.P); }
    return autoTrois(v.auto, P)[1];
  }
  /* (6) PRÊT À POSER LE DESSIN ? UNE VUE D'ENSEMBLE (3 coins de la pièce à l'écran à la fois), chacun de ses bords visibles sur l'image (voir plus bas) ; 3 coins qui fixent la pièce ; 2 de ces coins au moins vus chacun de 2 endroits écartés de 6 cm (d'un seul endroit, un
     objet de la même forme mais plus grand et plus loin ferait les mêmes rayons, et 3 rayons laissent plusieurs poses) ; LES RAYONS QUI TIENNENT LA PIÈCE À
     2 CM PRÈS (autoFixe : il faut s'être déplacé autour d'elle) ; les rayons d'accord entre eux (6 mm, ou 0,6 % de l'écart entre les coins) ; et, dans
     l'image de maintenant, la pièce qui colle (r) et passe le contrôle (c), à 3 cm au plus de la pose des rayons. Alors : accroché
     (transparent, cerné de vert) - reste à verrouiller. LA POSE POSÉE est celle qui colle à l'image de maintenant, retenue par tous les
     rayons (un dernier alignement) : c'est ce que l'œil va juger avant de verrouiller. */
  function autoPoser(v, h, r, c, vp, tm){
    const a = v.auto; if (!h.trois || !r || !r.colle || !c || !c.ok) return false;
    const bases = new Map(); for (const p of h.obs) for (const q of h.obs) if (p.i === q.i) bases.set(p.i, Math.max(bases.get(p.i) || 0, autoDist(p.o, q.o)));
    const attend = [...bases.values()].filter(b => b >= AUTO.base).length < 2 || autoFixe(v, h) > AUTO.fixe; if (attend !== a.attendBase){ a.attendBase = attend; majUI(); } if (attend) return false;
    let portee = 0; for (const p of h.obs) for (const q of h.obs) portee = Math.max(portee, autoDist(p.P, q.P));
    if (Math.sqrt((h.e2 || 0) / h.obs.length) > Math.max(AUTO.residu, 0.006 * portee) || autoBouge(v, h.R, h.T, r.R, r.T) > 0.03) return false;
    const E = equations(h.obs, h.R, h.T, true); let f = r;
    const z2 = autoZone(v, h.R, h.T);
    if (z2){ autoLire(v, z2, h.R, h.T, vp); const r2 = autoCaler(v, z2, h.R, h.T, {L: E.H, R: h.R, T: h.T}); if (r2 && r2.colle && autoBouge(v, h.R, h.T, r2.R, r2.T) <= 0.03) f = r2; }
    // LE DESSIN NE SE POSE QUE D'UNE VUE D'ENSEMBLE : 3 coins de la pièce repère à l'écran en même temps (autoEntier), et CHACUN de ses bords visibles sur
    // un bord de l'image (aucun groupe sous 70 %). De près, on ne voit qu'un bout de la pièce : une pose qui pique du nez (le bout proche sur un bord parallèle plus bas - le bas du tablier
    // d'une table) y colle aussi bien que la vraie - essayé : posée à 11 cm, puis à 67 mm de sa place à l'autre bout. Vue en entier, ses longs bords
    // s'écartent de l'image d'un bout à l'autre et le contrôle la refuse (un long bord vu en entier ne peut pas coller à moitié). C'était aussi le défaut de sa vidéo : 3 bords sur la table, le 4e dans le vide.
    const cf = f === r ? c : autoControle(v, z2, f.R, f.T, vp), vue = autoEntier(v, f.R, f.T) && !!cf && cf.ok && !cf.manque;
    if (vue === !!a.attendVue){ a.attendVue = !vue; majUI(); } if (!vue) return false;
    const H = autoInfo(f), vues = [];
    for (const p of h.obs){ const q = rot3(h.R, v.gab.acc), d = [p.o[0] - h.T[0] - q[0], p.o[1] - h.T[1] - q[1], p.o[2] - h.T[2] - q[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, c2 = {dir: [d[0] / l, d[1] / l, d[2] / l], dist: l};
      if (vues.every(q2 => autoEcart(q2, c2) > 0.17)) vues.push(c2); }
    const bs = autoBonSens(v, f.R, f.T, vp);
    if (RA.essai){ const M = autoCoinsModele(v); a.pose77 = {coins: [...bases.entries()].map(([i, b]) => ({i, base: Math.round(b * 1000), n: h.obs.filter(q => q.i === i).length, ex: h.obs.filter(q => q.i === i && q.ex).length, mm: M[i].mm, fleur: M[i].e.some(e => e.fleur)})), res: Math.sqrt((h.e2 || 0) / h.obs.length) * 1000, fixe: autoFixe(v, h) * 1000, portee, bouge: autoBouge(v, h.R, h.T, r.R, r.T) * 1000, ctl: a.ctl, hR: h.R, hT: h.T, fR: f.R, fT: f.T, bsR: bs.R, bsT: bs.T, r2: f !== r, hist: (a.hist77 || []).slice(-14)}; }      // (essais seulement : de quoi juger un placement)
    a.etat = "place"; v.R = bs.R; v.T = bs.T; verifMat(v);
    a.su = H.map((x, i) => x + E.H[i] * 0.5);             // ce qu'on sait de la pose : cette image, et les rayons des coins (comptés à moitié)
    a.vues = vues.length ? vues : [autoVue(f)];
    a.rate = 0; a.sain = true; a.cand = null; a.stab = 0; a.confirme = false; a.verrou = false; a.hyp = null;
    a.tTient = tm; a.frais = true;
    if (a.reverrou){ a.reverrou = false; a.verrou = true; v.tVerrou = tm; v.info = t("vAutoRepris"); v.infoFin = tm + 3500; }      // (v1.0.80 : il était verrouillé quand la pièce a été perdue)
    v.lis = null; v.Md = null; v.prec = autoPrecision(v); v.depuis = tm; S.veutAncre = true; vibrer(14); majUI();
    return true;
  }
  /* (v1.0.78) LA RECHERCHE N'A PAS CHANGÉ - et il ne faut pas l'assouplir. Essayé le 2026-12-24 sur SA vraie recherche (les 10 premières secondes de sa vidéo
     de 22 h 35, la table suivie par son bois, rejouées de 4 départs) : la 1.0.77 pose en 7,9 à 9,2 s à chaque fois - c'est la VUE D'ENSEMBLE (il recule à 8,5 s)
     qui décide du moment, pas la vitesse de lecture. Chaque assouplissement a fait pire :
     - lire les images qui défilent jusqu'à 1,2 rad/s, ou mesurer la vitesse sur ce qu'on voit seulement : posé en 10 à 12 s, ou pas du tout en 13 s (les
       images floues se lisent mal, les pistes se perdent) ;
     - aligner LARGE (± 48 pixels) les poses essayées et les pistes, ouvrir une piste ou noter un coin dès que 35 % des points tombent sur un bord : jamais
       posé en 13 s sur ses images, et dans la cuisine d'essai 1 placement de travers (159 mm) sur 35 - chercher large trouve toujours quelque chose ;
     - garder 2,5 s une piste qui ne colle plus : avec un téléphone qui glisse de 2 %, la piste de 3 coins ne colle plus quand la vue d'ensemble arrive (ses
       rayons ont vieilli) ; la garder retarde seulement celle qui la remplace (pas posé en 13 s, contre 11,5 s).
     Ce qui a changé en 1.0.78, c'est le suivi une fois posé (plus bas, « PLACÉ »). */
  /* UNE LECTURE EN CHERCHANT.
     Pas de piste : les coins en L de l'image, leurs rayons, les coins trouvés (vus de 3 endroits) ; puis les poses que 2 coins trouvés
     permettent, la mieux ajustée d'abord (3 au plus par lecture) : alignée sur l'image, contrôlée - la première qui passe avec un coin
     confirmé (sans l'exception des jumelles) devient la piste.
     Une piste : on la suit. L'alignement part de sa pose, retenu par ses rayons ; les coins confirmés s'ajoutent. 8 lectures de suite
     où la pièce devrait se voir et où rien ne colle, 3 lectures dont les rayons la contredisent, ou 20 s sans un coin confirmé : la piste est abandonnée (et
     pas reprise avant 7 s). Tant qu'elle n'est pas à l'écran, on continue de chercher : une autre pose qui passe la remplace. */
  function autoChercher(v, vp, tm){
    const a = v.auto; a.lect = (a.lect || 0) + 1;
    const lacher = h => { a.refus.push({R: h.R, T: h.T, t: tm + 6000}); if (a.refus.length > 12) a.refus.shift(); a.hyp = null; a.nbCoins = 0; a.attendBase = false; a.attendVue = false; majUI(); };
    let h = a.hyp;
    if (h){
      const z = autoZone(v, h.R, h.T); let r = null;
      if (z){
        autoLire(v, z, h.R, h.T, vp); autoSens(a, z, v.gab.D);
        let base = 0; for (const p of h.obs) for (const q of h.obs) base = Math.max(base, autoDist(p.o, q.o));
        const su = new Set(h.obs.map(q => q.i)).size >= 2 ? {L: equations(h.obs, h.R, h.T, true).H, R: h.R, T: h.T, libre: base < AUTO.base} : null;
        r = autoCaler(v, z, h.R, h.T, su);
      }
      if (r){
        const c = r.colle ? autoControle(v, z, r.R, r.T, vp) : null;
        if (c && c.ok){ if (c.coins.length){ autoNoterCoins(v, h, r, c, tm); h.rate = 0; } } else h.rate++;
        if (h.rate >= AUTO.pisteRate || (h.contre || 0) >= 3 || tm - h.t > 20000){ lacher(h); return false; }      // (… ou plus aucun coin confirmé depuis 20 s : elle n'avance plus)
        return autoPoser(v, h, r, c, vp, tm);
      }
      if (tm - h.t > 20000){ lacher(h); h = null; }       // (pas revue depuis 20 s)
      // d'ici, la piste ne se voit pas (hors de l'écran, ou presque) : on continue de chercher - la pièce est peut-être ailleurs
    }
    const z = autoZoneTout();
    autoLire(v, z, v.R, v.T, vp); autoSens(a, z, v.gab.D);
    if (!(a.sensOk || tm - a.debut > 2500)) return false;  // (le sens de l'image : vu, ou à défaut celui de la dernière fois)
    const L = autoSegments(z), C = autoCoinsL(L);
    autoSuivre(v, autoObsL(z, C, tm, a.lect), tm);
    a.vuSeg = L.length; a.vuL = C.length; a.vuTr = a.tr.reduce((n, t) => n + (t.ok ? 1 : 0), 0);
    const K = autoCandidats(v, tm).filter(k => !(h && autoMemePlace(v, h, k, 0.05)) && !a.refus.some(q => tm - q.t < 1500 && autoMemePlace(v, q, k, 0.02))); a.vuCand = K.length;
    for (const k of K.slice(0, AUTO.maxCand)){
      const zk = autoZone(v, k.R, k.T); if (!zk) continue;   // (cette pose met la pièce hors de l'écran : on ne peut pas la contrôler d'ici)
      autoLire(v, zk, k.R, k.T, vp);
      const r = autoCaler(v, zk, k.R, k.T, null), c = r && r.colle ? autoControle(v, zk, r.R, r.T, vp) : null;
      if (!c || !c.ok || !c.coins.some(q => !q.ex)){ a.refus.push({R: k.R, T: k.T, t: tm}); if (a.refus.length > 12) a.refus.shift(); continue; }      // (pour ouvrir une piste : un coin confirmé sans l'exception des jumelles)
      const p = {R: r.R, T: r.T, obs: [], rate: 0, contre: 0, t: tm, ne: tm, vus: [], reste: [], seg: [], trois: false, e2: 0};
      a.hyp = p; a.nbCoins = 0; autoNoterCoins(v, p, r, c, tm);
      if (!p.obs.length){ a.hyp = h; continue; }
      return autoPoser(v, p, r, c, vp, tm);
    }
    return false;
  }
  RA.autoEssai = (R, T, montre) => {                      // (essais : une pose donnée, alignée sur l'image de maintenant et contrôlée ; montre = "piste" ou "place" : l'afficher comme la recherche le ferait)
    const v = S.verif, a = v.auto, vp = {x: 0, y: 0, width: S.vpL, height: S.vpH}, tm = performance.now(), z = autoZone(v, R, T); if (!z || !S.camTex) return null;
    autoLire(v, z, R, T, vp);
    const r = autoCaler(v, z, R, T, null), c = r && r.colle ? autoControle(v, z, r.R, r.T, vp) : null;
    const out = {r: r && {R: r.R, T: r.T, colle: r.colle, nvu: r.nvu, nin: r.nin, rms: r.rms, nar: r.nar, bouge: autoBouge(v, R, T, r.R, r.T)}, c: c && {ok: c.ok, part: c.part, bords: c.bords, manque: c.manque, faibles: c.faibles, coins: c.coins}, ctl: a.ctl || null};
    if (montre && r && c && c.coins.some(q => !q.ex)){
      const h = a.hyp = {R: r.R, T: r.T, obs: [], rate: 0, t: tm, ne: tm, vus: [], reste: [], seg: [], trois: false, e2: 0}; autoNoterCoins(v, h, r, c, tm);
      if (montre === "place"){
        const bs = autoBonSens(v, h.R, h.T, vp); a.etat = "place"; v.R = bs.R; v.T = bs.T; verifMat(v); a.su = autoInfo(r); a.vues = [autoVue(r)];
        a.rate = 0; a.sain = true; a.hyp = null; a.verrou = false; a.confirme = false; v.lis = null; v.Md = null; v.prec = autoPrecision(v); v.depuis = tm; majUI();
      }
    }
    return out;
  };
  RA.int = {autoDebut, autoAligner, autoCaler, autoControle, autoInfo, autoVue, autoPrecision, verifMat, majUI, autoZone, autoLire, autoBilan, autoSaut, autoBouge, autoEtapes, autoSegments, autoCoinsL, autoCoinsModele, autoProj, autoZoneTout};      // (essais : rejouer une vraie vidéo dans le faux téléphone - rejouer.py, colle78.py, serie78.py)
  RA.autoVoir = () => {                                   // (essais : ce que la recherche voit dans l'image de maintenant)
    const v = S.verif, z = autoZoneTout(); if (!v || !v.auto || !S.camTex) return null;
    autoLire(v, z, v.R, v.T, {x: 0, y: 0, width: S.vpL, height: S.vpH});
    const L = autoSegments(z), C = autoCoinsL(L), a = v.auto;
    return {fw: z.fw, fh: z.fh, seg: L.map(s => [s.x0, s.y0, s.x1, s.y1]), coins: C.map(c => [c.x, c.y, c.d1[0], c.d1[1], c.d2[0], c.d2[1], c.net]), seuil: segT.seuil,
      tr: (a.tr || []).map(t => ({X: t.X, n: t.obs.length, base: t.base, ok: t.ok, sig: t.sig})), orph: (a.orph || []).length, cm: autoCoinsModele(v).length};
  };
  /* ================================================================ (v1.0.81) LA MÉMOIRE DE LA PIÈCE : DES POINTS DE REPÈRE SUR SA SURFACE
     Jean-Julien 2026-12-26 11:36 (2 vidéos de son essai de la 1.0.80 : « Analyse et améliore ») et 11:48 : « Comment tu vas faire pour être meilleur a
     suivre la pièce réel? Des milliers de points de référence ça marcherait pas ? Ou même des couleurs, une combinaison des plusieurs techniques p-t ? »
     CE QUE SES VIDÉOS MONTRAIENT : verrouillé, le dessin est souvent collé, mais il glisse encore le long d'un bord droit ou d'une épaisseur (2e vidéo, 0:54 et
     1:00 à 1:04). Les ARÊTES seules ne disent pas toujours où est la pièce : d'autres lignes parallèles sont à côté, le dessous d'un plat ne se voit pas.
     LA RÈGLE, pour toutes les jobs : une fois posé, l'application prend des IMAGES CLÉS (24 au plus, une par endroit d'où on regarde). Sur chacune, jusqu'à
     110 détails de la SURFACE de la pièce (noeud du bois, égratignure, marquage, soudure : des coins de gris, autoDetails), chacun avec sa place en 3D sur le
     modèle. À chaque lecture (autoMemoire), les détails des 3 images clés les plus proches sont cherchés là où ils devraient être : redressés comme on les voit
     d'ici (affine), comparés sans tenir compte de la lumière (corrélation normée). Au moins 12 d'accord, étalés : la pose vient d'eux, puis les arêtes la
     finissent à 5 pixels près (elles ne peuvent plus prendre la ligne d'à côté). Pas assez de détails (acier peint uni) : tout se passe comme avant.
     UNE MÉMOIRE FAUSSE SE CORRIGE : si la reprise large trouve mieux, un coin confirmé, à plus d'1,5 cm, la mémoire est effacée (autoMemOublier). */
  const MEM = RA.MEM = {vide: 8, gain: 0.03, cale: 0.005, pret: 6, peu: 45, vite: 0.5, poids: 8, demi: 4, max: 110, cles: 24, ncc: 0.72, fin: 10, nb: 12};
  const memTmp = new Float32Array(81);
  function memGris(px, fw, fh, pas){                       // l'image en gris : pas 1 (telle quelle) ou 4 (4 fois plus petite)
    if (pas === 1){ const g = new Uint8Array(fw * fh); for (let i = 0, j = 3; i < g.length; i++, j += 4) g[i] = px[j]; return {g, w: fw, h: fh}; }
    const w = Math.floor(fw / pas), h = Math.floor(fh / pas), g = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let s = 0; for (let b = 0; b < pas; b++){ let j = ((y * pas + b) * fw + x * pas) * 4 + 3; for (let a = 0; a < pas; a++, j += 4) s += px[j]; } g[y * w + x] = s / (pas * pas); }
    return {g, w, h};
  }
  const memRayon = (z, fx, fy) => { const vu = S.vue, Rc = vu.Rc, Pm = vu.P, cx = ((z.x + fx / z.sx) / S.cssW * 2 - 1 + Pm[8]) / Pm[0], cy = (1 - (z.y + z.h - fy / z.sy) / S.cssH * 2 + Pm[9]) / Pm[5];
    return [Rc[0] * cx + Rc[1] * cy - Rc[2], Rc[3] * cx + Rc[4] * cy - Rc[5], Rc[6] * cx + Rc[7] * cy - Rc[8]]; };      // (de profondeur 1)
  const memInv = (R, T, X) => { const d = [X[0] - T[0], X[1] - T[1], X[2] - T[2]]; return [R[0] * d[0] + R[3] * d[1] + R[6] * d[2], R[1] * d[0] + R[4] * d[1] + R[7] * d[2], R[2] * d[0] + R[5] * d[1] + R[8] * d[2]]; };
  function memProj(z, R, T, P){ const X = rot3(R, P), s = autoProj([X[0] + T[0], X[1] + T[1], X[2] + T[2]]); return [(s[0] - z.x) * z.sx, (z.y + z.h - s[1]) * z.sy, s[2]]; }
  /* les détails de la surface, dans l'image lue à la pose (R, T) : [{x, y, P, ex, ey}] - ex, ey : de combien la surface avance (m) pour un pixel */
  function autoDetails(z, R, T, G){
    const fw = z.fw, fh = z.fh, g = G.g, cases = 9, cw = fw / cases, nl = Math.ceil(fh / cw), par = new Array(cases * nl), o = S.vue.oeil, out = [];
    for (let y = 12; y < fh - 12; y += 2) for (let x = 12; x < fw - 12; x += 2){
      if (autoProf(z, x, y) > AUTO.loin * 0.95) continue;
      let a = 0, b = 0, c = 0;
      for (let j = -3; j <= 3; j += 1) for (let i = -3; i <= 3; i += 1){ const k = (y + j) * fw + x + i, dx = g[k + 1] - g[k - 1], dy = g[k + fw] - g[k - fw]; a += dx * dx; b += dx * dy; c += dy * dy; }
      const e = (a + c) / 2 - Math.sqrt((a - c) * (a - c) / 4 + b * b); if (e < 900) continue;      // (la plus petite des 2 variations : un vrai coin de gris, pas une ligne)
      const q = Math.floor(y / cw) * cases + Math.floor(x / cw), L = par[q] || (par[q] = []);
      const v = L.find(p => Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 9);
      if (v){ if (e > v.e){ v.x = x; v.y = y; v.e = e; } } else L.push({x, y, e});
    }
    for (const L of par) if (L){ L.sort((p, q) => q.e - p.e); L.length = Math.min(L.length, 4); }
    const T0 = par.filter(Boolean).flatMap(L => L.map((p, i) => [i, p])).sort((p, q) => p[0] - q[0] || q[1].e - p[1].e);
    for (const [, p] of T0){
      if (out.length >= MEM.max) break;
      const d = 7, w = autoProf(z, p.x, p.y), wa = autoProf(z, p.x - d, p.y), wb = autoProf(z, p.x + d, p.y), wc = autoProf(z, p.x, p.y - d), wd = autoProf(z, p.x, p.y + d);
      // SUR UNE FACE, PAS SUR SON BORD : l'inverse de la profondeur d'un plan varie en ligne droite dans l'image
      const i0 = 1 / w; if (Math.abs(1 / wa + 1 / wb - 2 * i0) > 0.0025 * i0 || Math.abs(1 / wc + 1 / wd - 2 * i0) > 0.0025 * i0) continue;
      if (Math.abs(wa - wb) > 0.25 * w || Math.abs(wc - wd) > 0.25 * w) continue;
      const pt = (x, y, ww) => { const r = memRayon(z, x + 0.5, y + 0.5); return memInv(R, T, [o[0] + r[0] * ww, o[1] + r[1] * ww, o[2] + r[2] * ww]); };
      const P = pt(p.x, p.y, w), A = pt(p.x - d, p.y, wa), B = pt(p.x + d, p.y, wb), C = pt(p.x, p.y - d, wc), D = pt(p.x, p.y + d, wd), k = 1 / (2 * d);
      out.push({x: p.x + 0.5, y: p.y + 0.5, P, ex: [(B[0] - A[0]) * k, (B[1] - A[1]) * k, (B[2] - A[2]) * k], ey: [(D[0] - C[0]) * k, (D[1] - C[1]) * k, (D[2] - C[2]) * k], vu: 0, ok: 0});
    }
    return out;
  }
  /* chercher les détails des images clés dans l'image G, à ± portee pixels de là où la pose (R, T) les met. -> [{P, x, y, s, w, p}] */
  function memChercher(z, R, T, G, cles, pas, portee, max){
    const out = [], D = MEM.demi, N = (2 * D + 1) * (2 * D + 1), g = G.g, W = G.w, H = G.h;
    let n = 0;
    for (const k of cles) for (const p of k.pts){
      if (n >= max) return out;
      if (p.vu >= 8 && p.ok < 0.25 * p.vu) continue;       // (jamais retrouvé : ce n'était pas sur la pièce - une bougie posée dessus, un reflet)
      const c = memProj(z, R, T, p.P); if (!(c[2] > 0.12) || c[0] < 12 || c[1] < 12 || c[0] >= z.fw - 12 || c[1] >= z.fh - 12) continue;
      const pr = autoProf(z, Math.floor(c[0]), Math.floor(c[1])); if (c[2] > pr + 0.004 + 0.004 * c[2]) continue;      // (caché par une pièce de l'assemblage)
      const a = memProj(z, R, T, [p.P[0] + 5 * p.ex[0], p.P[1] + 5 * p.ex[1], p.P[2] + 5 * p.ex[2]]), b = memProj(z, R, T, [p.P[0] + 5 * p.ey[0], p.P[1] + 5 * p.ey[1], p.P[2] + 5 * p.ey[2]]);
      const j0 = (a[0] - c[0]) / 5, j1 = (b[0] - c[0]) / 5, j2 = (a[1] - c[1]) / 5, j3 = (b[1] - c[1]) / 5, det = j0 * j3 - j1 * j2; if (!(det > 0.12 && det < 9)) continue;
      const i0 = j3 / det, i1 = -j1 / det, i2 = -j2 / det, i3 = j0 / det, K = pas === 1 ? k.G : k.G4, kx = p.x / pas - 0.5, ky = p.y / pas - 0.5;
      let m = 0, ok = true, q = 0;
      for (let y = -D; y <= D && ok; y++) for (let x = -D; x <= D; x++, q++){ const u = kx + i0 * x + i1 * y, v = ky + i2 * x + i3 * y, u0 = Math.floor(u), v0 = Math.floor(v); if (u0 < 0 || v0 < 0 || u0 >= K.w - 1 || v0 >= K.h - 1){ ok = false; break; }
        const fu = u - u0, fv = v - v0, l = v0 * K.w + u0, t = (K.g[l] * (1 - fu) + K.g[l + 1] * fu) * (1 - fv) + (K.g[l + K.w] * (1 - fu) + K.g[l + K.w + 1] * fu) * fv; memTmp[q] = t; m += t; }
      if (!ok) continue; m /= N; let s0 = 0; for (let i = 0; i < N; i++){ memTmp[i] -= m; s0 += memTmp[i] * memTmp[i]; } if (s0 < 9 * N) continue;
      n++;
      const X0 = Math.round(c[0] / pas - 0.5), Y0 = Math.round(c[1] / pas - 0.5);
      const note = (x, y) => { if (x < D || y < D || x >= W - D || y >= H - D) return -1; let a1 = 0, a2 = 0, ab = 0, i = 0; for (let v = -D; v <= D; v++){ let l = (y + v) * W + x - D; for (let u = -D; u <= D; u++, i++, l++){ const t = g[l]; a1 += t; a2 += t * t; ab += t * memTmp[i]; } } const vr = a2 - a1 * a1 / N; return vr < 4 * N ? -1 : ab / Math.sqrt(vr * s0); };
      let best = -1, bx = 0, by = 0; const saut = pas === 1 ? 2 : 1;
      for (let dy = -portee; dy <= portee; dy += saut) for (let dx = -portee; dx <= portee; dx += saut){ const s = note(X0 + dx, Y0 + dy); if (s > best){ best = s; bx = dx; by = dy; } }
      if (saut > 1 && best > 0.35){ const x0 = bx, y0 = by; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy){ const s = note(X0 + x0 + dx, Y0 + y0 + dy); if (s > best){ best = s; bx = x0 + dx; by = y0 + dy; } } }
      if (pas === 1) p.vu++;
      if (best < MEM.ncc) continue;
      const l = note(X0 + bx - 1, Y0 + by), r = note(X0 + bx + 1, Y0 + by), h = note(X0 + bx, Y0 + by - 1), f = note(X0 + bx, Y0 + by + 1), fin = (a1, b1) => { const d2 = a1 - 2 * best + b1; return a1 < 0 || b1 < 0 || d2 > -1e-6 ? 0 : Math.max(-0.5, Math.min(0.5, 0.5 * (a1 - b1) / d2)); };
      out.push({p, P: p.P, x: (X0 + bx + fin(l, r) + 0.5) * pas, y: (Y0 + by + fin(h, f) + 0.5) * pas, cx: c[0], cy: c[1], w: c[2], s: best});
    }
    return out;
  }
  function memPlans(M, z, pas){                            // chaque détail retrouvé : 2 plans du monde qui passent par l'oeil et par lui (un debout, un couché)
    const o = S.vue.oeil.slice(), sa = pas / (S.vue.P[5] * S.cssH / 2 * z.sy), L = [];
    M.forEach((m, i) => { const pl = (a, b) => { const N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(N[0], N[1], N[2]) || 1; return {N: [N[0] / l, N[1] / l, N[2] / l], f: 0}; };
      for (const C of [pl(memRayon(z, m.x, m.y - 20), memRayon(z, m.x, m.y + 20)), pl(memRayon(z, m.x - 20, m.y), memRayon(z, m.x + 20, m.y))]) L.push({P: m.P, o, C: [C], sa, ie: 1e6 + i, pd: 1, ref: 0}); });
    return L;
  }
  function memPose(z, R0, T0, M, pas, sm){               // la pose que ces détails donnent (sm : 1 sigma du déplacement attendu, m) -> {R, T, dans} ou rien
    if (M.length < 8) return null;
    // D'ABORD UN VOTE : le téléphone sait bien comment il est tourné, moins bien où il est. Chaque détail dit de combien la pièce a bougé en travers du regard.
    const f = S.vue.P[5] * S.cssH / 2 * z.sy, Rc = S.vue.Rc; let ib = -1, nb = 0;
    const V = M.map(m => [(m.x - m.cx) / f * m.w, (m.y - m.cy) / f * m.w]), tol = m => Math.max(0.006, 4 * pas / f * m.w);
    for (let i = 0; i < M.length; i++){ let n = 0; for (let j = 0; j < M.length; j++) if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1]) < tol(M[j])) n++; if (n > nb){ nb = n; ib = i; } }
    if (nb < Math.max(6, 0.25 * M.length)) return null;
    let sx = 0, sy = 0, n = 0; for (let j = 0; j < M.length; j++) if (Math.hypot(V[ib][0] - V[j][0], V[ib][1] - V[j][1]) < tol(M[j])){ sx += V[j][0]; sy += V[j][1]; n++; } sx /= n; sy /= n;
    const T1 = [T0[0] + Rc[0] * sx + Rc[1] * sy, T0[1] + Rc[3] * sx + Rc[4] * sy, T0[2] + Rc[6] * sx + Rc[7] * sy];
    const L = memPlans(M, z, pas), su = {L: new Array(36).fill(0), R: R0, T: T0, libre: true}; for (let i = 0; i < 6; i++) su.L[i * 7] = i < 3 ? 1 / (0.012 * 0.012) : 1 / (sm * sm);
    let s = autoSol(L, R0, T1, 1.5, 8, null, false, su); s = autoSol(L, s.R, s.T, 1, 8, null, true, su);
    const dans = M.filter(m => { const c = memProj(z, s.R, s.T, m.P); return Math.hypot(c[0] - m.x, c[1] - m.y) <= 2.2 * pas; });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const m of dans){ x0 = Math.min(x0, m.x); x1 = Math.max(x1, m.x); y0 = Math.min(y0, m.y); y1 = Math.max(y1, m.y); }
    if (dans.length < 8 || dans.length < 0.35 * M.length || Math.min(x1 - x0, y1 - y0) < 45) return null;      // (étalés : sinon la pose tourne autour d'eux)
    return {R: s.R, T: s.T, dans};
  }
  /* la pose d'après la mémoire, sur l'image qu'on vient de lire à (R0, T0). -> {R, T, n, su} ou rien */
  function autoMemoire(v, z, R0, T0, loin){
    const a = v.auto; if (!a.mem || !a.mem.length) return null;
    const G = memGris(pxA, z.fw, z.fh, 1), e = memInv(R0, T0, S.vue.oeil), av = S.vue.avant, d = [R0[0] * av[0] + R0[3] * av[1] + R0[6] * av[2], R0[1] * av[0] + R0[4] * av[1] + R0[7] * av[2], R0[2] * av[0] + R0[5] * av[1] + R0[8] * av[2]];
    const L = a.mem.map(k => [Math.hypot(k.e[0] - e[0], k.e[1] - e[1], k.e[2] - e[2]) + 0.8 * Math.acos(Math.max(-1, Math.min(1, k.d[0] * d[0] + k.d[1] * d[1] + k.d[2] * d[2]))), k]).sort((p, q) => p[0] - q[0]).slice(0, 3).map(q => q[1]);
    let m = null, R = R0, T = T0;
    if (!loin){ const M = memChercher(z, R, T, G, L, 1, MEM.fin, 90); a.memVu = M.length; m = memPose(z, R, T, M, 1, 0.03); if (m && m.dans.length < MEM.nb) m = null; }
    if (!m){                                              // rien tout près : d'abord sur l'image 4 fois plus petite (± 48 pixels), puis de nouveau fin
      const G4 = memGris(pxA, z.fw, z.fh, 4), c = memPose(z, R0, T0, memChercher(z, R0, T0, G4, L, 4, 12, 90), 4, 0.08); if (!c) return null;
      m = memPose(z, c.R, c.T, memChercher(z, c.R, c.T, G, L, 1, MEM.fin, 90), 1, 0.03); if (!m || m.dans.length < MEM.nb) return null;
    }
    for (const q of m.dans) q.p.ok++;
    const H = autoEq(memPlans(m.dans, z, 1), m.R, m.T, 1, true, null, true, null, null).H.map(x => x * AUTO.compte);
    for (let i = 0; i < 6; i++) H[i * 7] += i < 3 ? 1e4 : 400;
    for (let i = 0; i < 36; i++) H[i] *= MEM.poids;
    return {R: m.R, T: m.T, n: m.dans.length, su: {L: H, R: m.R, T: m.T, libre: true}, L};
  }
  /* une image clé de plus : la lecture tient (R, T), l'image est nette, et on n'a rien d'ici encore */
  function autoRetenir(v, z, R, T, vp, tm, note, peu){
    const a = v.auto; if (!a.mem) a.mem = [];
    const e = memInv(R, T, S.vue.oeil), av = S.vue.avant, d = [R[0] * av[0] + R[3] * av[1] + R[6] * av[2], R[1] * av[0] + R[4] * av[1] + R[7] * av[2], R[2] * av[0] + R[5] * av[1] + R[8] * av[2]], dist = Math.max(0.25, autoPres(v, R, T));
    let pr = null; for (const k of a.mem) if (Math.hypot(k.e[0] - e[0], k.e[1] - e[1], k.e[2] - e[2]) < (peu ? 0.07 : 0.22) * dist && k.d[0] * d[0] + k.d[1] * d[1] + k.d[2] * d[2] > (peu ? 0.99 : 0.966)) pr = k;      // (peu, il ne reste guère de détails à retrouver d'ici : la prochaine image clé n'attend pas - en approchant, tout grossit)
    if (pr && !(note > pr.note + 0.12)) return false;     // (déjà vu d'ici, et pas moins bien)
    autoLire(v, z, R, T, vp); const G = memGris(pxA, z.fw, z.fh, 1), pts2 = autoDetails(z, R, T, G); if (pts2.length < 14) return false;
    if (pr) a.mem.splice(a.mem.indexOf(pr), 1); else if (a.mem.length >= MEM.cles){ let vieux = 1; for (let i = 2; i < a.mem.length; i++) if (a.mem[i].t < a.mem[vieux].t) vieux = i; a.mem.splice(vieux, 1); }      // (la première, prise d'une vue d'ensemble, reste)
    a.mem.push({G, G4: memGris(pxA, z.fw, z.fh, 4), pts: pts2, e, d, note, t: tm}); return true;
  }
  const autoMemOublier = a => { a.mem = []; a.memDoute = 0; };
  /* à chaque image de la séance (avant de dessiner) : chercher, ou tenir le placement */
  function autoImage(v, vp, tm){
    const a = v.auto; if (!a || v.mode !== "auto") return;
    a.n++;
    if (a.etat === "cherche"){ const p = a.hyp || autoGabarit(v); v.R = p.R; v.T = p.T; verifMat(v); }      // (en cherchant, rien n'est dessiné à cette pose : elle dit seulement à quelle vitesse l'image défile)
    const app = autoDefile(v, a, tm);                     // ce qui est devant (la piste, une fois trouvée) défile vite dans l'image (rad/s) : c'est flou, on attend
    a.calme = app < 0.15;                                 // (le téléphone est tenu)
    const noter = r => { a.bilan = r && {nvu: r.nvu, nin: r.nin, rms: r.rms, nar: r.nar, flou: r.flou, bon: r.bon, aut: r.aut, autDans: r.autDans, seule: r.seule, acc: r.acc && [Math.round(r.acc.ici * 100), Math.round(r.acc.cote * 100), r.acc.sur]}; };
    if (a.etat === "cherche"){
      if (!S.camTex){                                    // pas d'image de la caméra : ce téléphone ne la donne pas (on le sait tout de suite), ou elle tarde (3 s)
        // (v1.0.81) LA CAMÉRA MET UN INSTANT À DÉMARRER : ON L'ATTEND. Jean-Julien 2026-12-26 (vidéo, à 0:06) : « Ce téléphone ne donne pas l'image de la
        // caméra » après 8 images, pendant qu'elle s'ouvrait - faux. On ne le dit qu'après 6 secondes sans image ; et si elle arrive plus tard, on cherche.
        if (!a.sansCam) a.sansCam = tm; const long = tm - a.sansCam > 6000; if (long !== !!v.sansCam){ v.sansCam = long; majUI(); }
        return;
      }
      if (a.sansCam){ a.sansCam = 0; v.sansCam = false; a.debut = tm; majUI(); }
      if (a.n % autoCadence(a, AUTO.tousCherche)) return;
      if (app > AUTO.viteCherche){ if (++a.vite === 4) majUI(); return; }      // (ça défile trop vite pour lire l'image ; au bout d'une demi-seconde, on le dit : « Moins vite »)
      if (a.vite >= 4){ a.vite = 0; majUI(); } else a.vite = 0;
      const t0 = performance.now(); autoChercher(v, vp, tm);
      a.ms = performance.now() - t0; a.msMoy = a.msMoy ? a.msMoy * 0.7 + a.ms * 0.3 : a.ms;
      return;
    }
    /* PLACÉ : tant que la pièce repère est dans l'image, le placement est tenu sur ce qu'on voit.
       (v1.0.78) LE DESSIN RESTE COLLÉ SUR LA VRAIE PIÈCE, DE LOIN COMME DE PRÈS.
       Jean-Julien 2026-12-24 22:35 (vidéo de son essai de la 1.0.77 sur sa table de cuisine) : « Analyse et corrige et améliore ».
       CE QUE SA VIDÉO MONTRAIT, mesuré image par image (le bord du dessus DESSINÉ contre le VRAI bord de la table, 27 s verrouillé) : le contour à plus de
       12 mm du vrai bord le tiers du temps, jusqu'à 35 mm - 2 à 3 cm vu de près, et il « revient » en reculant - pendant que la pastille annonce ± 10 mm.
       Rejouée dans le faux téléphone (ses vraies images à la place de la caméra, le suivi de SON téléphone), la 1.0.77 fait pareil, et on voit pourquoi :
       - L'IMAGE N'ÉTAIT PRESQUE PAS LUE : on ne lisait que si la pièce défilait à moins de 0,35 rad/s, mesuré sur son coin le plus rapide, même hors de
         l'écran (voir autoDefile) - trop rapide 78 % du temps : 32 lectures en 27 s, des trous de 3 à 4 s ;
       - SUR UNE VRAIE PIÈCE, UNE LECTURE JUSTE ÉTAIT REFUSÉE : il fallait la moitié des points de la pièce repère sur un bord de l'image (« colle ») ; le
         dessous du plateau ne se voit pas, une chaise cache un bout : 4 lectures justes sur 5 refusées.
       Or ce sont les lectures qui tiennent le dessin : entre deux, le repère du téléphone glisse (1 à 3 cm par mètre marché), et le dessin POSÉ n'est juste
       que d'où on l'a posé (sur ses images : 3 à 5 cm d'écart en hauteur à un bout, invisible de là) - les lectures suivantes le corrigent, si elles se font.
       LA RÈGLE - 2 changements, tout le reste du suivi est celui de la 1.0.77 :
       - ON LIT EN MARCHANT : 5 lectures par seconde tant que ce qu'on VOIT de la pièce défile à moins de 2,5 rad/s (AUTO.viteSuivi, autoDefile) ;
       - UNE LECTURE « TIENT » LE DESSIN dès que 35 % des points de la pièce repère qu'on devrait voir tombent sur un bord (AUTO.partSuivi ; 20 points au
         moins, sur 2 arêtes, à 1 pixel près). La reprise LARGE, après 4 lectures manquées, n'a pas changé : il faut que la lecture colle (la moitié des
         points) et déplace le dessin de moins de 6 cm, ou qu'elle tienne la pose à elle seule.
       Et la précision affichée compte ce que le téléphone a marché depuis la dernière lecture qui a tenu le dessin (autoPrecision, a.sv.chemin).
       MESURÉ : sa vidéo verrouillée rejouée - l'écart au vrai bord passe de 8 à 2 mm en médiane ; à 5 mm ou moins : de 31 % à 75 % des mesures ; à plus de
       12 mm : de 34 % à 10 % (il reste 2 passages d'une à deux secondes à 2 cm, pastille grisée) ; le défaut de pose se corrige en 1 à 2 secondes (3 à 5 cm
       -> 1 cm) ; dans la
       cuisine d'essai, le tour de près avec un téléphone qui glisse de 2 % (6 essais) : 3,5 à 6,3 mm d'écart à l'écran en médiane, 5 % des images à plus
       de 12 mm, 28 mm au pire, jamais décroché (la 1.0.77, 3 essais : 4 à 6,7 mm, 9 % des images à plus de 12 mm, 50 mm au pire).
       ESSAYÉ ET REJETÉ, pour ne pas le refaire :
       - chercher LARGE (± 48 pixels) à chaque lecture : parfait sur ses images verrouillées (2 mm), mais dans la cuisine d'essai (dessous du plateau visible,
         tablier en retrait : des bords jumeaux) avec un téléphone qui glisse, 15 mm d'écart en médiane et jusqu'à 5 cm ; et sur ses images juste après avoir
         posé, 2 lectures larges d'accord ont emmené le dessin à 16 cm, sur une chaise. Chercher large trouve toujours quelque chose ;
       - relâcher ce qu'on sait de la pose de ce que le téléphone a pu glisser (4 mm, plus 4 % du chemin marché), tenir le basculement raide, plafonner les
         lectures larges : 2 mm aussi sur ses images, mais dans la cuisine d'essai le dessin décroche 1 fois sur 3 (27 mm en médiane, 63 % des images à plus
         de 12 mm) - le long d'un bord droit vu de près, rien dans l'image ne dit où est le dessin LE LONG du bord : l'acquis relâché le laisse glisser, et
         au coin l'écart (6 à 7 cm) n'est plus rattrapé. L'acquis de la 1.0.77, non relâché, tient ;
       - tenir le basculement raide tout le temps : le défaut de pose (3 à 5 cm) ne se corrige plus. */
    const sv = a.sv || (a.sv = {chemin: 0, oeil: null, aff: 0});
    /* (v1.0.80) LA PASTILLE SE GRISE DÈS QUE L'IMAGE NE CONFIRME PLUS LE DESSIN. Jean-Julien 2026-12-25 (vidéo de son essai de la 1.0.79) : la pastille
       annonçait « ± 10 mm » et « ± 20 mm », bien allumée, pendant que le dessin était à 2 puis à 5-8 cm de sa table. Elle ne se grisait qu'après 2 lectures
       RATÉES - pas quand on ne lisait pas (image qui défile, pièce repère hors de l'écran). Maintenant : « frais » = une lecture a tenu le dessin dans les
       700 dernières millisecondes ; sinon la pastille est grise, quelle qu'en soit la raison. */
    if (a.tTient === undefined) a.tTient = tm;
    { const frais = tm - a.tTient <= AUTO.fraisMs; if (frais !== a.frais){ a.frais = frais; majUI(); } }
    { const oe = S.vue.oeil; if (sv.oeil) sv.chemin += Math.hypot(oe[0] - sv.oeil[0], oe[1] - sv.oeil[1], oe[2] - sv.oeil[2]); sv.oeil = oe.slice(); }
    if (a.n % 15 === 0 && sv.chemin - sv.aff > 0.04 && v.prec !== null){ sv.aff = sv.chemin; const pr = autoPrecision(v); if (Math.abs(pr - v.prec) > 0.5){ v.prec = pr; verifUI(); } }
    if (!S.camTex || a.n % autoCadence(a, AUTO.tousPlace) || pts.size || app > AUTO.viteSuivi) return;
    const t0 = performance.now(), perdu = a.rate >= AUTO.ratesLarge; a.tImg = tm; if (RA.essai) a.jetsDbg = null;
    // ce qu'on sait déjà retient la pose : au plus comme 6 vues contre celle-ci. Moins (essayé : 3), une seule image prise de biais -
    // la pièce repère vue presque par le bout - emmène tout l'assemblage : 2 mm d'écart devenaient 24 puis 42 mm en 2 lectures ;
    // à 6, l'écart reste sous 12 mm tout le tour. Pas plus : le suivi du téléphone glisse un peu, il faut pouvoir le suivre.
    // 4 images de suite qui ne collent plus : le suivi a glissé pour de bon. On cherche alors plus large, et ce qu'on savait ne
    // retient presque plus (il a pu bouger de 4 cm et de 1° dans tous les sens : voir autoSaut) : juste assez pour tenir ce que l'image
    // ne dit pas (le long d'une pièce longue) ; et la profondeur se reprend à la taille de la pièce à l'écran, comme au premier accrochage.
    let acquis = perdu ? autoSaut(a.su) : a.su; const Rl = v.R, Tl = v.T;
    const su = {L: acquis.map(x => x * Math.min(1, AUTO.retenu / a.vues.length) / AUTO.compte), R: v.R, T: v.T, libre: perdu};
    if (!perdu && AUTO.qT > 0) su.L = autoRelache(su.L);      // (v1.0.80 : voir autoRelache)
    // (v1.0.81) D'ABORD LA MÉMOIRE DE LA PIÈCE : les détails de sa surface, retrouvés dans cette image, disent où elle est ; puis ses arêtes finissent, serré.
    const tientDe = q => q.nin >= 20 && q.nin >= AUTO.partSuivi * q.nvu && q.rms <= 1.15 && q.nar >= 2;
    let me = null, r = null, bords = true;
    { const zm = a.mem && a.mem.length ? autoZone(v, v.R, v.T) : null;
      if (zm){ autoLire(v, zm, v.R, v.T, vp); me = autoMemoire(v, zm, v.R, v.T, perdu); }
      if (me){
        r = autoAligner(v, me.R, me.T, vp, "serre", me.su); bords = !!r && r.nvu >= 20 && tientDe(r) && autoBouge(v, me.R, me.T, r.R, r.T) < 0.02;
        if (!r) r = {z: zm, dans: [], nvu: 0, nin: 0, rms: 9, nar: 0};
        if (!bords){ r.R = me.R; r.T = me.T; }            // (les arêtes ne se lisent pas ici : la pose des détails, telle quelle)
        r.nvu = Math.max(20, r.nvu);
      } }
    // LA MÉMOIRE SE CORRIGE AVEC LES ARÊTES, PETIT À PETIT : les premières images clés ont pu être prises sur un dessin un peu à côté. À chaque lecture où les
    // arêtes tiennent, les détails retrouvés avancent d'une petite part (MEM.gain) vers la place que les arêtes leur donnent : une lecture fausse ne les
    // emmène pas, cent lectures d'accord les corrigent.
    if (me && bords && MEM.gain > 0) for (const k of me.L) for (const p of k.pts){
      const X = rot3(me.R, p.P), Q = memInv(r.R, r.T, [X[0] + me.T[0], X[1] + me.T[1], X[2] + me.T[2]]); p.P = [p.P[0] + MEM.gain * (Q[0] - p.P[0]), p.P[1] + MEM.gain * (Q[1] - p.P[1]), p.P[2] + MEM.gain * (Q[2] - p.P[2])];
    }
    if (RA.essai) a.memDbg = [a.mem ? a.mem.length : 0, a.memVu || 0, me ? me.n : 0, bords ? 1 : 0, me ? Math.round(autoBouge(v, me.R, me.T, r.R, r.T) * 1000) : null];
    if (!r) r = autoAligner(v, v.R, v.T, vp, perdu, su);
    a.ms = performance.now() - t0; a.msMoy = a.msMoy ? a.msMoy * 0.7 + a.ms * 0.3 : a.ms; noter(r);
    if (!r || r.nvu < 20) return;                          // (la pièce repère n'est pas dans l'image : le suivi du téléphone tient le placement)
    // repris après un glissement : si ce qu'on voit tient la pose à lui seul (bon), ou si elle a peu bougé (6 cm : ce que l'image ne dit
    // pas est resté à peu près juste). Sinon on attend.
    const tient = !!me || tientDe(r);
    // (v1.0.80) LA REPRISE LARGE est acceptée si ce qu'on voit tient la pose à lui seul (bon) ; ou si la lecture colle et déplace peu le dessin (6 cm) ; ou -
    // nouveau - si elle colle et qu'un COIN de la pièce repère s'y confirme (autoControle) : de près le suivi du téléphone glisse de plus de 6 cm, et un coin
    // confirmé ne trompe pas. Elle est toujours CONTRÔLÉE (le bon trait : autoJumelles ; strict si elle déplace le dessin de 2 cm ou plus).
    // En suivant, le bon trait est contrôlé toutes les 0,8 s (AUTO.jumMs).
    let ok = tient, repris = perdu && !me;
    { const bouge = autoBouge(v, v.R, v.T, r.R, r.T);
      // LE BON TRAIT SE CONTRÔLE AUSSI QUAND LA MÉMOIRE TIENT : un placement décalé d'une épaisseur (le dessous d'un plat pris pour son dessus) serait retenu
      // tel quel. Décalé : on prend le bon trait, et on oublie ce qu'on avait retenu.
      if (me && bords && tm - (a.tJum || 0) >= AUTO.jumMs){
        a.tJum = tm; const j = autoJumelles(v, r, vp, false); if (j){ r = j; me = null; repris = perdu; autoMemOublier(a); a.memPret = 0; } else if (j === false) a.memPret = 0;
      } else if (!me && ok && (perdu || tm - (a.tJum || 0) >= AUTO.jumMs)){
        a.tJum = tm; const j = autoJumelles(v, r, vp, perdu && bouge >= 0.02);
        if (j === false) ok = false; else if (j) r = j;
        if (ok && perdu) ok = r.bon || (r.colle && bouge < 0.06) || (a.ctlCoins > 0 && a.ctlLong >= 0.6);      // (un coin confirmé, ses 2 arêtes soutenues sur 60 % de leur longueur visible : 35 % des points suffisent - le dessous d'un plat ne se voit souvent pas)
        if (!ok && perdu) a.jetTour = (a.jetTour || 0) + 1;
      } else if (perdu && !me) a.jetTour = (a.jetTour || 0) + 1; }
    // (v1.0.80) UNE ARÊTE DANS LE VIDE (r.vide, voir autoVide) : la lecture tient, mais le dessin glisse peut-être le long de ce qui le tient. 2 lectures de
    // suite : on tente la reprise large SUR CETTE IMAGE (au plus toutes les 0,4 s : AUTO.largeMs). Elle n'est prise que si elle fait MIEUX : elle colle, plus
    // aucune arête dans le vide, plus de points sur un bord, et contrôlée comme toute reprise large. Sinon la lecture fine reste (et la pastille se grise
    // à la 3e : on ne sait plus où est le dessin le long de ce bord).
    if (!perdu){
      a.vide = ok && r.vide ? (a.vide || 0) + 1 : 0;
      { const vd = a.vide >= 3; if (vd !== !!a.videDit){ a.videDit = vd; majUI(); } }
      if (me && a.vide >= MEM.vide){ autoMemOublier(a); a.memPret = 0; }      // (près d'une seconde qu'un bout de la pièce est dessiné dans le vide : la mémoire tient le dessin au mauvais endroit)
      if (a.vide >= 2 && tm - (a.tLarge || 0) >= AUTO.largeMs){
        a.tLarge = tm;
        const acq = autoSaut(a.su), w = autoAligner(v, v.R, v.T, vp, true, {L: acq.map(x => x * Math.min(1, AUTO.retenu / a.vues.length) / AUTO.compte), R: v.R, T: v.T, libre: true});
        if (RA.essai) a.videEssai = w ? [w.nvu, w.nin, w.colle ? 1 : 0, w.vide ? 1 : 0, Math.round(autoBouge(v, v.R, v.T, w.R, w.T) * 1000)] : null;
        if (w && w.nvu >= 20 && w.nin >= 20 && w.nin >= AUTO.partSuivi * w.nvu && w.rms <= 1.15 && w.nar >= 2 && !w.vide && w.nin > r.nin){
          const bw = autoBouge(v, v.R, v.T, w.R, w.T), j = autoJumelles(v, w, vp, bw >= 0.02);
          if (j !== false && (w.bon || (w.colle && bw < 0.06) || (a.ctlCoins > 0 && a.ctlLong >= 0.6))){r = j || w; if (bw > 0.006) autoMemOublier(a); repris = true; acquis = acq; a.vide = 0; if (a.videDit){ a.videDit = false; majUI(); } }
        }
        if (!repris) a.jetTour = (a.jetTour || 0) + 1;
      }
    }
    if (RA.essai) a.suivi78 = [ok ? (perdu ? "repris" : repris ? "repris (vide)" : "tenu") : "ne tient pas", Math.round(autoBouge(v, v.R, v.T, r.R, r.T) * 1000), a.vide || 0, a.videEssai || null, a.ctlCoins || 0];
    /* (v1.0.76) ON NE REPART PLUS AU CONTOUR BLANC POUR 4 LECTURES MANQUÉES. Jean-Julien 2026-12-24 (vidéo) : accroché sur sa table, le
       dessin est reparti chercher à 7 s et à 64 s, pendant qu'il bougeait. Accroché ou verrouillé, on fait pareil : d'abord reprendre
       plus large (à la 4e), griser la précision, le dire (à la 8e). Le contour blanc ne revient qu'après 16 lectures de suite qui ne
       collent pas une fois verrouillé (on le dit : « visez de nouveau ») - 10 avant de verrouiller, où rien n'est encore promis.
       (v1.0.77) Il n'y a plus de contour blanc : « repartir », c'est recommencer à chercher les coins de la pièce repère (autoChercher). */
    if (!ok){
      a.rate++; if (a.rate === 2) majUI();                // (2 lectures de suite qui ne collent plus : la précision affichée se grise - on ne l'annonce plus pour sûre)
      // (v1.0.80) EN TEMPS, PLUS EN NOMBRE DE LECTURES (on lit 2 fois plus souvent) - et verrouillé, ON RESTE VERROUILLÉ : voir « PIÈCE PERDUE » plus haut.
      const sans = tm - a.tTient;
      if (a.sain && a.rate >= 4 && sans > AUTO.douteMs){ a.sain = false; majUI(); }
      if (a.verrou ? (a.rate >= 16 && sans > AUTO.perduMs) : (a.rate >= 10 && sans > 2500)){
        const dit = a.verrou; a.reparti = (a.reparti || 0) + 1; const n = a.reparti; autoDebut(v); v.auto.reparti = n; v.auto.reverrou = dit;
        if (dit){ v.info = t("vAutoReparti"); v.infoFin = tm + 5000; vibrer(30); }
      }
      return;
    }
    sv.chemin = 0; sv.aff = 0; a.tTient = tm; a.jetTour = 0;
    v.R = r.R; v.T = r.T; verifMat(v); verifGlisser(v, Rl, Tl);
    { const P = new Map(); for (const o of r.dans) if (o.ref && o.C[0]){ let q = P.get(o.ie); if (!q) P.set(o.ie, q = [0, 0]); q[0]++; q[1] += o.C[0].f > 0 ? 1 : -1; }      // (v1.0.80 : le sens des bords - voir autoPol)
      if (!a.pol) a.pol = new Map(); for (const [ie, q] of P) if (q[0] >= 4 && Math.abs(q[1]) >= 0.75 * q[0]) a.pol.set(ie, {s: q[1] > 0 ? 1 : -1, t: tm}); }
    const c = autoVue(r);
    if (repris){ const H = autoInfo(r); a.su = acquis.map((x, i) => x + H[i]); a.angleAcquis = Math.max(a.angleAcquis || 0, a.angle || 0); a.vues = [c]; a.glisse = (a.glisse || 0) + 1; }
    else if (bords && a.vues.every(q => autoEcart(q, c) > 0.17 || Math.abs(q.dist - c.dist) > 0.3 * c.dist)){      // un nouvel endroit
      const tourne = a.vues.every(q => autoEcart(q, c) > 0.17);      // (vu d'un autre CÔTÉ, pas seulement de plus près)
      // CE QU'ON VOIT D'ICI EST-IL D'ACCORD AVEC CE QU'ON SAVAIT ? On aligne une fois de plus, librement (sans l'acquis). Si la pièce
      // repère s'en va de plus d'un pixel et demi, les 2 endroits se contredisent : le premier se croyait sûr de ce qu'il ne voyait
      // pas (une pièce mince vue de côté peut pencher vers soi sans que rien ne bouge à l'écran - essayé : un poteau « confirmé »
      // à 145 mm de sa place). Alors on ne garde de l'acquis que ce qu'il tenait ferme (autoFerme), on ne compte pas cet endroit :
      // la lecture suivante laisse l'image d'ici décider du reste, et on repose la question.
      // (Seulement tant que 2 côtés ne sont pas d'accord, et « serré » - à 5 pixels : cherché plus large, l'alignement libre part
      // lui-même vers un bord voisin et crie à la contradiction ; essayé pendant tout le tour : l'acquis fondait, 4 mm d'écart devenaient 45.)
      // (v1.0.76) Ça se fait maintenant EN SILENCE, verrouillé ou non : c'est ce qui corrige la profondeur d'un verrouillage fait d'un seul endroit.
      const lib = tourne && !a.confirme ? autoEtapes(v, r.z, r.R, r.T, Rl, Tl, ETAPES_SERREES) : null, des = lib ? autoDesaccord(v, r, lib) : 0;
      a.des = des;
      if (des > AUTO.desaccord){
        a.su = autoFerme(v, a.su); a.conflit = (a.conflit || 0) + 1;
        if (!a.confirme && !a.verrou && a.conflit >= 10){ autoDebut(v); return; }      // (jamais d'accord, et rien de verrouillé : ce n'était pas ça, on cherche de nouveau)
      } else {
        const H = autoInfo(r); for (let i = 0; i < 36; i++) a.su[i] += H[i];
        a.vues.push(c);
        if (tourne && !a.confirme){ a.confirme = true; garder("camSens", S.camSens ? "1" : "0"); majUI(); }      // (vu de 2 côtés, et les 2 sont d'accord)
      }
    }
    const doute = a.rate >= 2; a.rate = 0; if (!a.sain || doute){ a.sain = true; majUI(); }
    const un0 = v.unEndroit, pr = autoPrecision(v); if (Math.abs(pr - v.prec) > 0.5 || un0 !== v.unEndroit){ v.prec = pr; verifUI(); }
    // UNE IMAGE CLÉ DE PLUS (voir « la mémoire de la pièce ») : les arêtes tiennent, rien dans le vide, le téléphone ne va pas vite
    { const b = autoBouge(v, Rl, Tl, v.R, v.T); a.memPret = bords && !r.vide && b < MEM.cale ? (a.memPret || 0) + 1 : 0; }      // (la PREMIÈRE attend que les arêtes aient calé le dessin : prise tout de suite, elle garderait l'erreur du placement - essayé, 12 mm au lieu de 4)
    if (bords && !r.vide && !a.jum && (a.mem.length || a.memPret >= MEM.pret) && app < MEM.vite && tm - (a.tCle || 0) >= 200){ a.tCle = tm; autoRetenir(v, r.z, v.R, v.T, vp, tm, r.nin / r.nvu, me && me.n < MEM.peu); }
  }
  RA.autoMesure = (R, T) => {                             // (essais : les bords trouvés autour d'une pose donnée, point par point)
    const v = S.verif, z = autoZone(v, R, T); if (!z || !S.camTex) return null;
    autoLire(v, z, R, T, {x: 0, y: 0, width: S.vpL, height: S.vpH});
    const E = autoPoints(v, z, R, T, R, T, 14, AUTO.autres); autoBords(E, z, 1, 5); autoUnique(E);
    return {z, px: Array.from(pxA.slice(0, z.fw * z.fh * 4)), E: E.map(s => ({x: s.x, y: s.y, nx: -s.ty, ny: s.tx, ie: s.ie, ref: s.ref, C: s.C.map(c => [c.d, c.f])}))};
  };
  RA.autoValleeOu = (Rv, Tv) => {                         // (essais : où est la vraie pose, dans les directions de la pièce repère, vue de la pose en cours ?)
    const v = S.verif, z = autoZone(v, v.R, v.T); if (!z) return null;
    autoLire(v, z, v.R, v.T, {x: 0, y: 0, width: S.vpL, height: S.vpH});
    const r = autoEtapes(v, z, v.R, v.T, v.R, v.T, ETAPES_FINES); if (!r) return null;
    const b = autoBilan(r.L, r.R, r.T), dansRef = b.dans.filter(o => o.ref), F = autoFaibles(v, dansRef, r.R, r.T);
    let bras = 0.3; for (const q of v.boite){ const X = mdl(v, q); bras = Math.max(bras, Math.hypot(X[0], X[1], X[2])); }
    const D = mul3(Rv, [r.R[0], r.R[3], r.R[6], r.R[1], r.R[4], r.R[7], r.R[2], r.R[5], r.R[8]]), an = Math.acos(Math.max(-1, Math.min(1, (D[0] + D[4] + D[8] - 1) / 2))), k = an < 1e-9 ? 0.5 : an / (2 * Math.sin(an));
    const y = [(D[7] - D[5]) * k * bras, (D[2] - D[6]) * k * bras, (D[3] - D[1]) * k * bras, Tv[0] - r.T[0], Tv[1] - r.T[1], Tv[2] - r.T[2]];
    return {bras, n: dansRef.length, acc: autoAccord(v, z, r.R, r.T, v.R, v.T, b), dirs: F.map(f => ({sens: Math.round(f.sens), pas: Math.round(Math.min(AUTO.valleePas, 1.5 / Math.max(f.sens, 1e-9)) * 1000),
      vrai: Math.round((f.w[0] * bras * y[0] + f.w[1] * bras * y[1] + f.w[2] * bras * y[2] + f.d[0] * y[3] + f.d[1] * y[4] + f.d[2] * y[5]) * 1000)}))};
  };
  RA.autoBassin = (poses, large) => {                          // (essais : d'où l'alignement retombe-t-il sur la vraie place ?)
    const v = S.verif, vp = {x: 0, y: 0, width: S.vpL, height: S.vpH}, a = v.auto, etat = a.etat; a.etat = "essai";
    const out = poses.map(p => { const r = autoAligner(v, p.R, p.T, vp, large !== false, null); return r ? {err: autoBouge(v, r.R, r.T, RA.vrai.R, RA.vrai.T), dep: autoBouge(v, p.R, p.T, RA.vrai.R, RA.vrai.T), bon: r.bon, colle: r.colle, nin: r.nin, nvu: r.nvu, autDans: r.autDans, aut: r.aut, flou: r.flou, gros: r.gros} : null; });
    a.etat = etat; return out;
  };
  function autoPreparer(v){
    const V = regard(oeil(CAM), CAM.T, [0, 0, 1]);        // le gabarit est tourné comme on regardait la pièce dans le modèle
    const Pm = v.p.coins.map(q => mdl(v, q)), cm = centre(Pm), r = Math.max(...Pm.map(q => Math.hypot(q[0] - cm[0], q[1] - cm[1], q[2] - cm[2])));
    v.mode = "auto"; v.sansCam = false; v.auto = null; v.lotRepF = null;
    const long = r > 0.44;                                // (au-delà de 88 cm, la pièce ne tient plus en travers de l'écran à 1,8 m : on vise un de ses bouts)
    v.gab = {R: [V[0], V[4], V[8], V[1], V[5], V[9], V[2], V[6], V[10]], D: 0, x: 0, y: 0, long, rayon: r, acc: long ? v.acc : cm};
  }
  function verifUI(){
    const v = S.verif, place = !!v && v.prec !== null, bas = $("raBas"), auto = !!v && v.mode === "auto";
    // (v1.0.76) ACCROCHÉ, PAS ENCORE VERROUILLÉ (placement automatique) : on voit au travers, un seul geste à faire - « Verrouiller ».
    // La transparence, le contour, la précision et le verdict viennent une fois verrouillé.
    const libre = auto && place && !(v.auto && v.auto.verrou);
    for (const id of ["raContour", "raOk", "raKo", "raDeverrou"]) $(id).hidden = !v;
    $("raVerrouL").hidden = !libre;
    $("raTransp").hidden = !place || libre;
    $("raReposerT").textContent = t(v ? "vRecommencer" : "raReposer");
    if (!v){ puce.hidden = true; $("raPas").hidden = true; ptsBoite.textContent = ""; }
    else {
      const sur = place && !libre;
      $("raReposer").hidden = !libre; $("raDeverrou").hidden = !(auto && sur); $("raContour").hidden = !sur; $("raOk").hidden = $("raKo").hidden = !sur;
      $("raContour").classList.toggle("on", v.contour);
      if (+$("raTranspR").value !== v.transp) $("raTranspR").value = v.transp;
      $("raTranspV").textContent = v.transp + " %";
      const pas = $("raPas"), nc = (v.auto && v.auto.nbCoins) || 0; pas.hidden = place || !S.camVue;      // l'avancement (v1.0.77) : 3 coins
      pas.querySelectorAll("i").forEach((e, i) => { e.classList.toggle("on", i < nc); e.classList.toggle("suivant", i === nc); });
      puce.hidden = !sur;
      if (sur){
        // (v1.0.76) VERROUILLÉ D'UN SEUL ENDROIT : PAS DE CHIFFRE. Ce qu'une seule vue ne dit pas (la profondeur, un basculement vers
        // soi) peut valoir 10 à 30 cm à l'autre bout d'un grand assemblage : l'afficher (« ± 330 mm ») sur un dessin qu'on vient
        // de voir bien aligné ne dit rien d'utile. On dit ce qui manque - « vu d'un seul côté » - et le chiffre vient dès qu'on a bougé (17°).
        const un = auto && v.unEndroit, mm = v.prec < 10 ? Math.round(v.prec) : Math.round(v.prec / 5) * 5;
        $("raEcartT").textContent = un ? t("vUnCote") : "± " + mm + " mm";
        puce.className = "raEcart" + (un ? "" : v.prec <= 6 ? " bon" : v.prec <= 20 ? " moyen" : " faible") + (auto && v.auto && (v.auto.rate >= 2 || v.auto.frais === false || v.auto.videDit) ? " doute" : "");
      }
    }
    bas.hidden = ![...bas.children].some(b => !b.hidden); $("raVerdict").hidden = !place || libre;
    // les boutons se tiennent au-dessus du message de Chrome pendant les 9 premières secondes (voir « ouvrir »). Ils ne redescendent
    // JAMAIS sous un doigt : tout de suite si on vise encore (rien à toucher), sinon au prochain changement d'état (accroché, verrouillé).
    const etatPied = !v ? "" : libre ? "B" : place ? "C" : "A";
    if (S.debutFini && pied.classList.contains("debut") && (etatPied === "A" || etatPied !== S.etatPied)) pied.classList.remove("debut");
    S.etatPied = etatPied;
  }
  function verifMessage(){
    const v = S.verif;
    if (v.info && performance.now() < v.infoFin) return dire(null, v.info);
    if (v.mode === "auto"){
      const a = v.auto;
      if (v.prec === null){
        const dt = a ? performance.now() - a.debut : 0, nc = a ? a.nbCoins || 0 : 0;
        if (a && a.vite >= 4) return dire("vAutoVite");
        if (nc >= 3) return dire(a.attendBase ? "vAutoBouge" : a.attendVue ? "vAutoRecule" : "vAuto");
        if (nc > 0) return dire(null, t("vAutoCoins")(nc));
        return dire(dt > 25000 ? "vAutoLong" : dt > 9000 ? "vAutoBord" : "vAuto");
      }
      return dire(a && !a.sain ? "vAutoPerdu" : a && !a.verrou ? "vAutoPas" : v.unEndroit || (v.prec > 30 && !(a && a.angle >= 0.7)) ? "vAutoPlace" : "vAutoPlace2");      // (« Faites le tour » tant que ça peut encore s'améliorer : moins de 3 cm, ou 40° de tour déjà faits)
    }
  }
  /* gestes : toucher une pièce, une fois l'assemblage placé, dit son numéro */
  function verifBas(e){
    if (S.verif.prec === null || !S.vue || pts.size) return;
    try { geste.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
    pts.set(e.pointerId, {x0: e.clientX, y0: e.clientY, bouge: false});
  }
  function verifBouge(e){ const d = pts.get(e.pointerId); if (d && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 9) d.bouge = true; }
  function verifLeve(e, annule){ const d = pts.get(e.pointerId); pts.delete(e.pointerId); if (d && d.x0 !== undefined && !d.bouge && !annule) verifToucher(d.x0, d.y0); }
  function verifToucher(x, y){                           // une pièce touchée : son numéro
    const v = S.verif; let best = null;
    for (const p of piecesL){
      const P = []; let w = 0, ok = true;
      for (const c of p.coins){ const s = ecran(monde(v, c)); if (!s){ ok = false; break; } P.push(s); w += s[2]; }
      if (!ok || P.length < 3) continue;
      P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);                              // enveloppe convexe (chaîne monotone)
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), bas = [], haut = [];
      for (const q of P){ while (bas.length >= 2 && cr(bas[bas.length - 2], bas[bas.length - 1], q) <= 0) bas.pop(); bas.push(q); }
      for (let i = P.length - 1; i >= 0; i--){ const q = P[i]; while (haut.length >= 2 && cr(haut[haut.length - 2], haut[haut.length - 1], q) <= 0) haut.pop(); haut.push(q); }
      const env = bas.slice(0, -1).concat(haut.slice(0, -1));
      let dedans = env.length >= 3;
      for (let i = 0; i < env.length && dedans; i++) if (cr(env[i], env[(i + 1) % env.length], [x, y]) < 0) dedans = false;
      if (dedans && (!best || w / P.length < best.w)) best = {p, w: w / P.length};
    }
    if (v.lotSel){ libererLots([v.lotSel]); v.lotSel = null; }
    if (!best){ v.info = null; return; }
    const f = best.p.J.F[best.p.it[0]];
    v.lotSel = Object.assign(lot({p: [], n: [], e: traitsDe([best.p])}, [1, 1, 1], 1), {lignes: true, al: 1});
    v.info = [f[4], nomPiece(f[6]), best.p.J.P[f[5]]].filter(Boolean).join(" · "); v.infoFin = performance.now() + 5000;
  }
  /* dessin : l'assemblage en transparence cuivrée (traits nets), la pièce repère en blanc, ses coins en points */
  function traitsEpais(M, L, larg, haut, gras){          // des traits épais à l'écran : dessinés plusieurs fois, décalés d'un pixel
    for (const [ox, oy] of gras ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0], [1, 0], [0, 1]]){
      const D = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ox * 2 / larg, oy * 2 / haut, 0, 1];
      passe(mul(D, M), L, [0, 0, 1], true);
    }
  }
  /* (v1.0.76) LE CONTOUR DE LA PIÈCE REPÈRE, GROS ET LISIBLE SUR N'IMPORTE QUEL FOND. Jean-Julien 2026-12-24 (vidéo) : le contour blanc,
     large d'un pixel, se perdait sur le bois verni et le mur pâle. Le téléphone ne trace que des traits d'un pixel : on fabrique
     donc à chaque image un RUBAN par arête (2 triangles, et un petit disque à chaque bout pour les coins), en pixels d'écran -
     un liseré foncé plus large d'abord, le trait par-dessus. Sa profondeur est celle de l'arête, avancée de 12 mm vers l'œil :
     une arête cachée par la pièce reste cachée, et le ruban d'une arête visible ne s'enfonce pas dans la face d'à côté.
     (v1.0.77) Le contour blanc de la visée n'existe plus : ces rubans font le cerne VERT de la pièce posée, et le trait vert entre 2 coins trouvés. */
  const UN4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  let grasT = null, grasF = new Float32Array(0);
  function traitsGras(PVM, seg, larg, haut, rayon, col, alpha){
    if (!seg || !seg.length || !(alpha > 0.004)) return;
    const ns = Math.floor(seg.length / 6), N = ns > 1500 ? 0 : ns > 500 ? 4 : 8, cs = [];
    if (grasF.length < ns * (18 + N * 18)) grasF = new Float32Array(ns * (18 + N * 18));      // (le même tableau d'une image à l'autre : rien à ramasser)
    const out = grasF;
    for (let i = 0; i < N; i++){ const an = i / N * 2 * Math.PI; cs.push(Math.cos(an), Math.sin(an)); }
    const kx = 2 * rayon / larg, ky = 2 * rayon / haut, Pz = 0.012 * (S.vue ? -S.vue.P[14] : 0.2), pr = 0.05, A = [0, 0, 0, 0], B = [0, 0, 0, 0]; let n = 0;
    const X = (x, y, z, q) => { q[0] = PVM[0] * x + PVM[4] * y + PVM[8] * z + PVM[12]; q[1] = PVM[1] * x + PVM[5] * y + PVM[9] * z + PVM[13]; q[2] = PVM[2] * x + PVM[6] * y + PVM[10] * z + PVM[14]; q[3] = PVM[3] * x + PVM[7] * y + PVM[11] * z + PVM[15]; };
    for (let i = 0; i + 5 < seg.length; i += 6){
      X(seg[i], seg[i + 1], seg[i + 2], A); X(seg[i + 3], seg[i + 4], seg[i + 5], B);
      if (A[3] < pr && B[3] < pr) continue;                // (derrière l'œil)
      if (A[3] < pr || B[3] < pr){ const k = (pr - A[3]) / (B[3] - A[3]), q = A[3] < pr ? A : B, c0 = A[0] + (B[0] - A[0]) * k, c1 = A[1] + (B[1] - A[1]) * k, c2 = A[2] + (B[2] - A[2]) * k; q[0] = c0; q[1] = c1; q[2] = c2; q[3] = pr; }
      const ax = A[0] / A[3], ay = A[1] / A[3], az = A[2] / A[3] - Pz / (A[3] * A[3]), bx = B[0] / B[3], by = B[1] / B[3], bz = B[2] / B[3] - Pz / (B[3] * B[3]);
      let dx = (bx - ax) * larg, dy = (by - ay) * haut; const l = Math.hypot(dx, dy); if (l < 1e-6){ dx = 1; dy = 0; } else { dx /= l; dy /= l; }
      const nx = -dy * kx, ny = dx * ky;
      out[n++] = ax + nx; out[n++] = ay + ny; out[n++] = az; out[n++] = ax - nx; out[n++] = ay - ny; out[n++] = az; out[n++] = bx - nx; out[n++] = by - ny; out[n++] = bz;
      out[n++] = ax + nx; out[n++] = ay + ny; out[n++] = az; out[n++] = bx - nx; out[n++] = by - ny; out[n++] = bz; out[n++] = bx + nx; out[n++] = by + ny; out[n++] = bz;
      for (let e = 0; e < 2; e++){
        const x = e ? bx : ax, y = e ? by : ay, z = e ? bz : az;
        for (let j = 0; j < N; j++){ const j2 = (j + 1) % N; out[n++] = x; out[n++] = y; out[n++] = z; out[n++] = x + cs[2 * j] * kx; out[n++] = y + cs[2 * j + 1] * ky; out[n++] = z; out[n++] = x + cs[2 * j2] * kx; out[n++] = y + cs[2 * j2 + 1] * ky; out[n++] = z; }
      }
    }
    if (!n) return;
    if (!grasT) grasT = gl.createBuffer();
    gl.useProgram(PG.ligne);
    gl.uniformMatrix4fv(gl.getUniformLocation(PG.ligne, "M"), false, UN4);
    gl.bindBuffer(gl.ARRAY_BUFFER, grasT); gl.bufferData(gl.ARRAY_BUFFER, out.subarray(0, n), gl.DYNAMIC_DRAW);
    attrib(PG.ligne, "p", grasT);
    gl.uniform3fv(gl.getUniformLocation(PG.ligne, "col"), col); gl.uniform1f(gl.getUniformLocation(PG.ligne, "a"), alpha);
    gl.drawArrays(gl.TRIANGLES, 0, n / 3);
  }
  const VERT_REPERE = [0.37, 0.82, 0.54], LISERE = [0.03, 0.04, 0.05];
  function dessinerVerif(PV, oeilMonde, sansPoints, larg, haut){
    const v = S.verif, tm = performance.now(); if (!sansPoints) verifLisser(v, tm);
    const M = mul(PV, v.Md || v.M), L = [0.3, -0.5, 0.8], place = v.prec !== null, auto = v.mode === "auto", a = auto ? v.auto : null;
    /* (v1.0.80) LE DESSIN S'ESTOMPE DÈS QU'IL EST PERDU (la pièce repère est à l'écran, et plus rien ne colle depuis 1,2 s) : on ne montre plus pour sûr un
       dessin qui est peut-être à côté. Il revient en un quart de seconde dès qu'une lecture le tient. */
    { const cible = auto && place && a && a.sain === false ? 0.3 : 1, dtE = Math.min(200, tm - (v.tEst || tm)); v.tEst = tm; v.est = v.est === undefined ? cible : v.est + (cible - v.est) * Math.min(1, dtE / 160); }
    const fondu = Math.min(1, (tm - (v.depuis || 0)) / 380) * v.est;
    /* (v1.0.76) ACCROCHÉ, PAS ENCORE VERROUILLÉ : L'ASSEMBLAGE EST TRANSPARENT, quelle que soit la glissière, et la pièce repère est cernée
       de vert. Jean-Julien 2026-12-24 (vidéo) : à 0 % de transparence le dessus bleu cachait la table - impossible de voir si c'est
       aligné, donc de verrouiller. « mix » : 0 = accroché, 1 = verrouillé (0,3 s de l'un à l'autre) ; la glissière sert après. */
    const kv = Math.min(1, (tm - (v.tVerrou || 0)) / 300), mix = !a || !place ? 1 : a.verrou ? kv : 1 - kv;
    const opaV = 1 - v.transp / 100, opaL = Math.min(opaV, 0.18);
    const opa = (opaL + (opaV - opaL) * mix) * fondu, contour = v.contour || mix < 1 || opa < 0.08;       // (tout transparent : le contour reste, sinon on ne voit plus rien)
    const faces = v.lotsC.map(o => o.face), traits = v.lotsC.map(o => o.trait);
    for (const o of faces) o.a = opa;
    for (const o of traits) o.al = fondu;
    larg = larg || S.vpL || 1000; haut = haut || S.vpH || 2000;
    const dpr = larg / (S.cssW || larg), seg = v.segRep;
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); melange(false);
    /* (v1.0.76) PLUS DE CLIGNOTEMENT. Jean-Julien 2026-12-24 (vidéo) : le dessus de sa table disparaissait le temps d'une image, 38 fois
       en 69 secondes. On dessine en 2 passes : la profondeur d'abord (les faces et les traits cachés restent cachés), la couleur
       ensuite, là où la profondeur est LA MÊME. Les deux passes avaient le même décalage : au moindre écart entre elles (le
       téléphone coupe parfois le dessin en deux et relit la profondeur un échantillon sur quatre), les grandes faces en pente
       rataient la comparaison et n'étaient pas peintes. La couleur se dessine maintenant SANS décalage : elle passe devant la
       profondeur écrite, avec une marge (le décalage de la 1re passe), au lieu de devoir lui être égale au bit près. */
    if (place){                                          // l'assemblage : une fois placé (avant, la pièce repère seule)
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
      gl.colorMask(false, false, false, false); passe(M, faces, L, false); gl.colorMask(true, true, true, true);   // la profondeur d'abord : les faces et les traits cachés restent cachés
      gl.disable(gl.POLYGON_OFFSET_FILL);
      melange(true); gl.depthMask(false);
      if (opa > 0.02) passe(M, faces, L, false);           // chaque pièce dans sa couleur, plus ou moins transparente
      if (contour) traitsEpais(M, traits, larg, haut, false);
      gl.depthMask(true);
    }
    if (auto && !place){                                 // (v1.0.77) ON CHERCHE : rien à l'écran que les coins trouvés, et le bord entre 2 coins trouvés - en vert
      const hy = a && a.hyp;
      if (hy && hy.seg && hy.seg.length){                 // (les coins eux-mêmes : des ronds lisses par-dessus l'image - voir plus bas)
        const Mh = mul(PV, autoMat(v, hy.R, hy.T));
        melange(true); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
        traitsGras(Mh, hy.seg, larg, haut, 2.4 * dpr, LISERE, 0.45); traitsGras(Mh, hy.seg, larg, haut, 1.2 * dpr, VERT_REPERE, 1);
        gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
      }
      gl.depthFunc(gl.LESS); melange(false);
    } else {
      melange(true);
      if (a && place && mix < 1){                        // ACCROCHÉ : la pièce repère cernée de vert, gros (cachée là où l'assemblage la cache)
        gl.depthMask(false);
        traitsGras(M, seg, larg, haut, 2.4 * dpr, LISERE, 0.45 * (1 - mix) * fondu); traitsGras(M, seg, larg, haut, 1.2 * dpr, VERT_REPERE, (1 - mix) * fondu);
        gl.depthMask(true);
      }
      const Lr = [];                                     // (le trait blanc fin de la pièce repère : en montrant des points, et une fois verrouillé)
      if (!(a && place) || mix > 0){ if (auto) v.lotRep.col = [1, 1, 1]; v.lotRep.al = a && place ? Math.max(0.02, mix) * v.est : 1; Lr.push(v.lotRep); }
      if (v.lotSel) Lr.push(v.lotSel);
      if (Lr.length){ gl.disable(gl.DEPTH_TEST); traitsEpais(M, Lr, larg, haut, !place || !!v.lotSel); gl.enable(gl.DEPTH_TEST); }
      gl.depthFunc(gl.LESS); melange(false);
    }
    if (sansPoints) return;
    if (v.mode === "auto"){                               // (pas de points orange : c'est l'image qui place) ; (v1.0.77) en cherchant, les coins trouvés sont des ronds verts
      // (v1.0.78) une piste ne montre ses ronds qu'après 3 dixièmes de seconde : celle qui est abandonnée tout de suite ne fait plus clignoter un rond vert
      const hy = !place && a && a.hyp && performance.now() - (a.hyp.ne || 0) >= 300 ? a.hyp : null, I = hy && hy.vus ? hy.vus : [], Rr = hy && hy.reste ? hy.reste : [], montres = [];
      v.pts.forEach((e, k) => {                           // d'abord les coins trouvés (verts), puis ceux qui restent à montrer (des ronds blancs, là où la piste les met)
        const q = k < I.length ? I[k] : k - I.length < Rr.length ? Rr[k - I.length] : null, s = q ? ecran(monde(v, q)) : null, cl = k < I.length ? "raPt trouve" : "raPt reste";
        if (!s || montres.some(m => Math.hypot(m[0] - s[0], m[1] - s[1]) < (k < I.length ? 12 : 26))){ e.hidden = true; return; }      // (2 coins l'un sur l'autre à l'écran - le dessus et le dessous d'un plat : un seul rond)
        montres.push(s); if (e.className !== cl) e.className = cl;
        e.hidden = false; e.style.transform = "translate(" + s[0].toFixed(1) + "px," + s[1].toFixed(1) + "px)";
      });
      return;
    }
  }
  let quad = null;
  function dessinerCamera(Mq){                           // l'image de la caméra, plein cadre (matrice de zoom Mq)
    if (!PG.cam) PG.cam = prog(`attribute vec3 p;uniform mat4 M;uniform float f;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,mix(p.y*.5+.5,.5-p.y*.5,f));gl_Position=M*vec4(p.xy,0.,1.);}`,
                               `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D T;varying vec2 uv;void main(){gl_FragColor=vec4(texture2D(T,uv).rgb,1.);}`);
    if (!quad) quad = tampon([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]);
    gl.useProgram(PG.cam); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.uniformMatrix4fv(gl.getUniformLocation(PG.cam, "M"), false, Mq); gl.uniform1f(gl.getUniformLocation(PG.cam, "f"), S.camSens ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.camTex); gl.uniform1i(gl.getUniformLocation(PG.cam, "T"), 0);
    attrib(PG.cam, "p", quad); gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.enable(gl.DEPTH_TEST);
  }
  /* la photo du verdict : l'image de la caméra + l'assemblage par-dessus, lue une fois (elle ne quitte pas le téléphone) */
  function verifPhoto(PV, vp){
    const v = S.verif; if (!v.capture) return;
    const verdict = v.capture; v.capture = null; v.verdict = verdict;
    try {
      if (S.camTex){
        const k = Math.min(1, 1280 / Math.max(vp.width, vp.height)), w = Math.round(vp.width * k), h = Math.round(vp.height * k);
        assurerFbo(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f); gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        dessinerCamera([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
        dessinerVerif(PV, S.vue.oeil, true, w, h);
        const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        v.photo = {w, h, px};
      }
    } catch (err) { v.photo = null; }
    S.fini = {verdict, photo: v.photo, nom: v.nom, prec: v.prec, un: v.mode === "auto" && !!v.unEndroit};      // (un : verrouillé d'un seul endroit - pas de chiffre de précision)
    if (RA.session) RA.session.end().catch(() => {});
  }
  function verifFermer(v){
    libererLots([v.lotRep]); if (v.lotSel) libererLots([v.lotSel]); if (v.lotRepF) libererLots([v.lotRepF]);
    libererLots(v.lotsC.map(o => o.face)); libererLots(v.lotsC.map(o => o.trait));
    ptsBoite.textContent = ""; puce.hidden = true;
  }
  /* le résultat : « Conforme » ou « À corriger », gardé sur le téléphone, avec la photo à envoyer au bureau */
  function verifResultat(f){
    const J = JOB || VUE || {}, quand = new Date(), ok = f.verdict === "ok", nomJob = ($("titreVue") && $("titreVue").textContent) || "";
    try { const d = JSON.parse(localStorage.getItem("smj3d.verif") || "{}"); d[(J.code || nomJob) + ":" + f.nom] = {e: f.verdict, d: quand.toISOString()}; localStorage.setItem("smj3d.verif", JSON.stringify(d)); } catch (err) { /* rien */ }
    const E = $("verifFin"), titre = t("assemblage") + " " + f.nom, etatTxt = t(ok ? "vConforme" : "vACorriger");
    $("vfTitre").textContent = [titre, nomJob].filter(Boolean).join(" · "); $("vfEtat").textContent = etatTxt; $("vfEtat").className = "vfEtat " + (ok ? "ok" : "ko"); $("vfSigne").className = "vfSigne " + (ok ? "ok" : "ko");
    $("vfQuand").textContent = quand.toLocaleDateString(LANGUE === "en" ? "en-CA" : "fr-CA", {year: "numeric", month: "long", day: "numeric"}) + " · " + quand.toLocaleTimeString(LANGUE === "en" ? "en-CA" : "fr-CA", {hour: "2-digit", minute: "2-digit"})
      + (f.un ? " · " + t("vUnCote") : f.prec !== null ? " · ± " + Math.round(f.prec) + " mm" : "");
    const cv2 = $("vfPhoto"); let fichier = null;
    cv2.hidden = !f.photo;
    if (f.photo){
      const {w, h, px} = f.photo, bande = Math.round(w * 0.2); cv2.width = w; cv2.height = h + bande;
      const g = cv2.getContext("2d"), im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);      // (lue de bas en haut)
      g.putImageData(im, 0, 0);
      g.fillStyle = ok ? "#1f7a45" : "#b3362b"; g.fillRect(0, h, w, bande);
      g.fillStyle = "#fff"; g.textBaseline = "middle"; g.font = "700 " + Math.round(w * 0.058) + "px system-ui, sans-serif";
      g.fillText(titre + " — " + etatTxt, Math.round(w * 0.04), h + bande * 0.34, w * 0.92);
      g.font = "400 " + Math.round(w * 0.04) + "px system-ui, sans-serif";
      g.fillText([nomJob, quand.toLocaleDateString("fr-CA"), f.un ? t("vUnCote") : f.prec !== null ? "± " + Math.round(f.prec) + " mm" : ""].filter(Boolean).join("  ·  "), Math.round(w * 0.04), h + bande * 0.72, w * 0.92);
    }
    const nomFichier = ("SMJ_" + (nomJob || "job") + "_" + f.nom + "_" + (ok ? "conforme" : "a_corriger")).replace(/[^\w.-]+/g, "_") + ".jpg";
    const texte = titre + " : " + etatTxt + (nomJob ? " (" + nomJob + ")" : "");
    $("vfEnvoyer").hidden = !(navigator.share);
    $("vfEnvoyer").onclick = () => {
      const partir = fl => { const d = {title: titre, text: texte}; if (fl && navigator.canShare && navigator.canShare({files: [fl]})) d.files = [fl]; navigator.share(d).catch(() => {}); };
      if (f.photo && cv2.toBlob) cv2.toBlob(b => partir(b ? new File([b], nomFichier, {type: "image/jpeg"}) : null), "image/jpeg", 0.9); else partir(null);
    };
    $("vfFermer").onclick = () => { E.hidden = true; };
    E.hidden = false;
  }
  $("raContour").onclick = () => { const v = S.verif; if (!v) return; v.contour = !v.contour; garder("vContour", v.contour ? "1" : "0"); majUI(); };
  $("raTranspR").oninput = e => { const v = S.verif; if (!v) return; v.transp = Math.max(0, Math.min(100, +e.target.value || 0)); garder("vTransp", String(v.transp)); $("raTranspV").textContent = v.transp + " %"; };
  $("raOk").onclick = () => { if (S.verif) S.verif.capture = "ok"; };
  $("raKo").onclick = () => { if (S.verif) S.verif.capture = "ko"; };
  /* (v1.0.76) VERROUILLER. Jean-Julien 2026-12-24 : « Une fois la pièce bien alignée avec l'existant, je veux simplement cliquer sur un
     bouton lock, pas me déplacer d'un pas. » Le pas de côté servait à confirmer que l'accrochage était le bon ; c'est maintenant celui
     qui regarde qui le dit, d'un bouton : l'assemblage prend ses couleurs (la transparence de la glissière), la précision et le verdict
     apparaissent. Verrouillé, le dessin continue de se tenir sur la vraie pièce (petites corrections, en douceur) et le contour
     blanc ne revient plus pour quelques lectures manquées. « Déverrouiller » : on revient à l'accroché (transparent), pour reprendre. */
  $("raVerrou").onclick = () => {
    const v = S.verif, a = v && v.auto; if (!a || v.mode !== "auto" || v.prec === null || a.verrou) return;
    a.verrou = true; v.tVerrou = performance.now(); S.veutAncre = true; garder("camSens", S.camSens ? "1" : "0"); vibrer([16, 60, 22]); majUI();
  };
  $("raDeverrou").onclick = () => {
    const v = S.verif, a = v && v.auto; if (!a || v.mode !== "auto" || !a.verrou) return;
    a.verrou = false; v.tVerrou = performance.now(); v.info = null; vibrer(10); majUI();
  };
  /* le bouton « Vérifier » : on choisit la pièce repère sur le modèle (une pièce à coins nets), puis la caméra s'ouvre */
  const bV = $("bVerif"), bande = $("choixBande");
  if (bV){
    bV.hidden = false;
    const finChoix = () => { RA.choix = null; $("ecranVue").classList.remove("choixRepere"); bande.hidden = true; clearTimeout(bande._t); };
    const bandeDire = (cle, refus) => {
      $("choixTxt").textContent = t(cle); bande.classList.toggle("refus", !!refus); bande.hidden = false; clearTimeout(bande._t);
      if (refus) bande._t = setTimeout(() => { if (RA.choix) bandeDire("vChoisir"); }, 5000);
    };
    const partir = p => {
      const refus = repereRefus(p); if (refus){ choisir(); bandeDire(refus, true); vibrer(30); return; }      // (on reste en choix : il suffit de toucher une autre pièce)
      finChoix();
      // UN assemblage à la fois : celui de la pièce repère, et un seul exemplaire (les copies des autres étages sont écartées).
      // Rien à isoler avant : l'application le fait ici, comme « Isoler l'assemblage ».
      const it = p.it, its = new Set(piecesL.filter(q => q.nom === p.nom && q.grp === p.grp).flatMap(q => q.its || [q.it]));
      if (piecesL.some(q => !its.has(q.it))){
        isoler(its, true);
        p = piecesL.find(q => q.it === it || (q.its || []).includes(it)) || p;
      }
      ouvrir(p);
    };
    $("choixAnnuler").onclick = finChoix;
    bV.onclick = () => {
      if (RA.session) return;
      if (RA.choix){ finChoix(); return; }               // (2e appui : on annule)
      if (!RA.ok || !navigator.xr){ toast(t(APPLE ? "vPasApple" : "raPas"), 7000); return; }
      const dejà = etat.sel && etat.cible === "p" ? piecesL.find(q => q.it === etat.sel || (q.its || []).includes(etat.sel)) : null;
      if (dejà){ partir(dejà); return; }
      choisir(); bandeDire("vChoisir");
    };
    function choisir(){
      if (RA.choix) return;
      etat.sel = null; construireSel(); carte(null); dessiner();
      RA.choix = partir; $("ecranVue").classList.add("choixRepere"); $("toast").hidden = true;
    };
  }
  RA.etat = S; RA.coinsNets = coinsNets;                // (pour les essais)
})();

/* ================================================================ démarrage */
async function demarrer(){
  traduire();
  if (!gl) toast("WebGL ?", 8000);
  try { await menage(); } catch (e) { /* rien */ }
  montrer("ecranJobs");
  ouverture.apres(majAnnoncer);                           // (« Mise à jour faite » : après l'animation d'ouverture, pas dessous)
  // un code dans l'adresse (…#SMJ1.xxx) ou un fichier partagé vers l'application (« Partager » > SMJ 3D)
  const h = decodeURIComponent(location.hash || "");
  if (/SMJ1\.|[#&]j=/.test(h)){ history.replaceState(null, "", location.pathname); await ouvrirTexte(h); return; }
  if (/partage=1/.test(location.search)){
    history.replaceState(null, "", location.pathname);
    try {
      const c = await caches.open("smj3d-partage"), r = await c.match("fichier");
      if (r){ await c.delete("fichier"); await ouvrirTexte(await r.text()); }
    } catch (e) { toast(t("pasCode")); }
  }
}
/* LA MISE À JOUR (suite de `majVoir` / `majAppliquer`, en haut) : on redemande s'il y a du neuf à l'ouverture (le navigateur le fait),
   puis toutes les 2 minutes et chaque fois que l'application revient devant - un téléphone qui la garde ouverte des jours ne le
   demandait jamais. Une seule ouverture suffit : pas besoin de fermer, de rouvrir ni d'effacer quoi que ce soit. */
if ("serviceWorker" in navigator) try {                   // (try : dans la page d'un lien 3D, rien ici ne doit jamais empêcher l'application de démarrer)
  for (const ev of ["pointerdown", "pointermove", "keydown", "scroll"]) addEventListener(ev, () => { majDoigt = Date.now(); }, {capture: true, passive: true});
  navigator.serviceWorker.addEventListener("message", e => {          // le service worker répond son numéro : pas celui de cette page = une nouvelle version est arrivée
    const v = e.data && e.data.smj3d;
    if (typeof v === "string" && /^\d+\.\d+\.\d+$/.test(v) && v !== VERSION_APP){ majPrete = v; majAppliquer(); }
  });
  navigator.serviceWorker.addEventListener("controllerchange", majVoir);
  navigator.serviceWorker.register("sw.js").then(reg => {
    const neuf = () => { if (!document.hidden){ reg.update().catch(() => {}); majVoir(); } };
    setInterval(neuf, 120000); document.addEventListener("visibilitychange", neuf);
    navigator.serviceWorker.ready.then(majVoir).catch(() => {});
  }).catch(() => {});
} catch (e) { /* rien */ }
demarrer();
