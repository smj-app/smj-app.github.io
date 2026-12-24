/* SMJ 3D : l'application fonctionne sans Internet (tout est gardé sur le téléphone). */
const CACHE = "smj3d-v1.0.76";
const VERSION = CACHE.slice(7);                           // (le même numéro que dans app.js, index.html et style.css : l'installation le vérifie)
const FICHIERS = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest", "confidentialite.html",
  "pdfjs/pdf.min.js", "pdfjs/pdf.worker.min.js", "icones/icone-192.png", "icones/icone-512.png", "icones/masquable-192.png", "icones/masquable-512.png"];
const avant = (a, b) => {                                 // la version a est-elle plus vieille que b ?
  const A = a.split(".").map(Number), B = b.split(".").map(Number);
  for (let i = 0; i < 3; i++){ const x = A[i] || 0, y = B[i] || 0; if (x !== y) return x < y; }
  return false;
};
/* UNE NOUVELLE VERSION S'INSTALLE EN ENTIER OU PAS DU TOUT, ET ON VÉRIFIE QUE C'EST LA BONNE (v1.0.75).
   Jean-Julien 2026-12-24 : « la version SMJ 3D n'est pas à jour en ligne » - le site servait la 1.0.74, son téléphone restait à la
   1.0.71 malgré tous les rechargements (il a dû effacer les données du site). Juste après une publication, le téléphone et le réseau
   de GitHub gardent les anciens fichiers une dizaine de minutes : un téléphone qui se mettait à jour à ce moment-là rangeait les
   VIEUX fichiers sous le NOUVEAU numéro et ne les redemandait plus jamais. Donc :
   (1) chaque fichier est redemandé FRAIS (rien de la mémoire du navigateur ; une adresse au numéro de la version) ;
   (2) on vérifie que app.js, index.html et style.css portent bien CE numéro ;
   (3) au moindre doute rien n'est installé : l'ancienne version reste, entière, et on réessaie plus tard (app.js redemande toutes
       les 2 minutes) ; (4) on ne recule jamais vers une version plus vieille que celle du téléphone. */
self.addEventListener("install", e => { e.waitUntil((async () => {
  const boites = (await caches.keys()).filter(k => k.startsWith("smj3d-v"));
  if (boites.some(k => avant(VERSION, k.slice(7)))) throw new Error("SMJ 3D : ce téléphone a déjà une version plus récente que la " + VERSION);
  const noms = FICHIERS.filter(f => f !== "./");            // (« ./ » est la même page que index.html : un seul envoi, rangé sous les deux noms)
  const reps = await Promise.all(noms.map(f => fetch(f + "?v=" + VERSION, {cache: "no-store"})));
  if (reps.some(r => !r.ok)) throw new Error("SMJ 3D : un fichier de la version " + VERSION + " manque en ligne");
  const corps = await Promise.all(reps.map(r => r.blob()));
  const [app, page, style] = await Promise.all(["app.js", "index.html", "style.css"].map(f => corps[noms.indexOf(f)].text()));
  if (!app.includes('VERSION_APP = "' + VERSION + '"') || !page.includes('id="version">Version ' + VERSION + "<") || !style.includes("SMJ 3D " + VERSION + " */"))
    throw new Error("SMJ 3D : la version " + VERSION + " n'est pas encore complète en ligne");
  const c = await caches.open(CACHE);
  const ranger = (cle, i) => c.put(cle, new Response(corps[i], {headers: {"Content-Type": reps[i].headers.get("Content-Type") || "application/octet-stream"}}));
  await Promise.all(noms.map(ranger).concat([ranger("./", noms.indexOf("index.html"))]));
  await self.skipWaiting();
})()); });
self.addEventListener("activate", e => { e.waitUntil((async () => {
  const vieilles = (await caches.keys()).filter(k => k.startsWith("smj3d-v") && k !== CACHE);
  await Promise.all(vieilles.map(k => caches.delete(k)));
  await self.clients.claim();
  /* À partir de la 1.0.75 la page se recharge elle-même, au bon moment (app.js, « LA MISE À JOUR »). Les pages ouvertes par une
     version plus vieille ne savent pas le faire : on les recharge d'ici, une fois, pour que la nouvelle version s'affiche. */
  if (vieilles.some(k => avant(k.slice(7), "1.0.75"))){
    const P = await self.clients.matchAll({type: "window"});
    // (SANS ATTENDRE la fin du rechargement : la page ne peut se recharger qu'une fois cette activation finie - sinon tout reste bloqué)
    for (const p of P){ const u = new URL(p.url); u.hash = ""; p.navigate(u.href).catch(() => {}); }
  }
})()); });
/* la page demande le numéro de la version qui la sert : si ce n'est plus le sien, elle se recharge (app.js, « LA MISE À JOUR ») */
self.addEventListener("message", e => { if (e.data && e.data.smj3d === "version" && e.source) e.source.postMessage({smj3d: VERSION}); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  // « Partager » un fichier .smj3d vers SMJ 3D (Android) : on le garde, puis on ouvre l'application
  if (e.request.method === "POST" && u.pathname.endsWith("/partage")){
    e.respondWith((async () => {
      try {
        const f = (await e.request.formData()).get("f");
        if (f){ const c = await caches.open("smj3d-partage"); await c.put("fichier", new Response(await f.text())); }
      } catch (err) { /* rien */ }
      return Response.redirect("./?partage=1", 303);
    })());
    return;
  }
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/j/") || u.pathname.includes("/p/")) return;   // jobs et plans par lien : toujours la version en ligne (l'application les garde ensuite elle-même)
  if (u.pathname.endsWith("/sw.js")) return;                              // (ce fichier-ci : toujours celui qui est en ligne)
  // l'application : les fichiers de CETTE version seulement (jamais ceux d'une autre boîte), sinon le réseau
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(rep => {
    if (rep.ok){ const cp = rep.clone(); c.put(e.request, cp); }
    return rep;
  }).catch(() => c.match("index.html")))));
});
