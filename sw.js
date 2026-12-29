// Service worker: la carcasa se sirve de red primero (siempre fresca) y
// la caché solo es la red de seguridad sin conexión. La API nunca se cachea.
// A7: la página avisa «hay una mejora» y el usuario actualiza con
// un toque (mensaje SKIP_WAITING). V224: además el SW se activa
// solo al instalarse (skipWaiting en install) para que la primera
// entrada ya traiga la versión nueva. Subir CACHE en cada despliegue.
// V257 (Mamut, 27-dic): este fichero solo sube la CACHE; el arreglo
// de la actualización va en index.html (la autocura de versión se
// repite también cuando la app vuelve a primer plano, no solo al
// arrancar la página).
// V261 (Mamut, 27-dic): la entrada queda limpia como en la v226 —
// fuera la tarjeta de aparato (#dev107-card) de la portada y fuera
// la franja de logos de la tarjeta negra de las 2 puertas; el
// interior (menú con su franja incluido) no se toca.
// V262 (Mamut, 27-dic, correccion pedida por Marxswell): la
// cabecera del menu vuelve a enseñar la FOTO del usuario; fuera
// la franja de los dos logos + redondo que la V255 puso ahi y
// que escondia la foto. Solo ese arreglo; nada mas se toca.
// V263 (Mamut, 27-dic, correccion de Marxswell): la franja de los
// dos logos + redondo VUELVE a la tarjeta de entrada (la pagina
// de «¿Quién eres?»), como estaba antes; la V261 la quito por
// una confusion de pedidos. En el menu manda la foto (V262).
// V266 (Mamut, 28-dic, correccion de Marxswell): solo la primera
// pantalla (splash): un unico logo suelto centrado sobre el negro;
// fuera la imagen de arranque a pantalla completa (splash-bg248).
// Nada mas se toca. (La v265 de las placas se revertio el mismo dia
// y su numero no se reutiliza.)
// V267 (Mamut, 28-dic, orden de Marxswell): el diploma del alumno se
// compone sobre sus plantillas reales de Canva (la amarillenta de
// faixa preta y las blancas de niños) y el alumno lo baja en PDF
// desde su vista. Solo eso; nada mas se toca.
// V268 (29-dic): solo splash — startup-*.png regeneradas con el logo
// al 80% y centro exacto, igual que el splash web (antes 72% nativo
// contra 80vw web: ese salto era el fantasma), y el splash se queda
// un segundo mas (minimo 2 s en hideSplash102). Nada mas se toca.
// V273 idiomas integrados sobre v272 viva: só CACHE/referências; lógica SW intacta.
const CACHE = 'pitbull-v274';
const SHELL = ['/', '/index.html', '/styles.css?v=274', '/app.js?v=274', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png',
  // V146: las letras autoalojadas y las fotos de las baldosas, dentro
  // de la carcasa: la app se ve igual también sin conexión.
  '/fonts/barlow-condensed-600-latin.woff2', '/fonts/barlow-condensed-600-latin-ext.woff2', '/fonts/barlow-condensed-700-latin.woff2', '/fonts/barlow-condensed-700-latin-ext.woff2',
  '/fonts/inter-var-latin.woff2', '/fonts/inter-var-latin-ext.woff2', '/fonts/inter-var-cyrillic.woff2',
  '/fonts/oswald-var-latin.woff2', '/fonts/oswald-var-latin-ext.woff2', '/fonts/oswald-var-cyrillic.woff2',
  '/img/tiles/reserva.webp', '/img/tiles/horario.webp', '/img/tiles/misreservas.webp', '/img/tiles/saludo.webp', '/img/tiles/alumnos.webp',
  '/img/tiles/profesores.webp', '/img/tiles/grados.webp', '/img/tiles/metodologia.webp', '/img/tiles/rutina.webp', '/img/tiles/entreno.webp',
  '/img/tiles/examen.webp', '/img/tiles/sistema.webp', '/img/tiles/podios.webp', '/img/tiles/logros.webp', '/img/tiles/panel.webp',
  // V147: las fotos stock de las baldosas que en la v146 no tenían
  // foto (y las nuevas de Tienda, El gimnasio y el Reto).
  '/img/tiles/tienda.webp', '/img/tiles/gimnasio.webp', '/img/tiles/reto.webp', '/img/tiles/manual.webp', '/img/tiles/ficha.webp',
  '/img/tiles/progreso.webp', '/img/tiles/pagos.webp', '/img/tiles/mensajes.webp', '/img/tiles/precios.webp', '/img/tiles/diploma.webp',
  '/img/tiles/firmas.webp', '/img/tiles/radar.webp', '/img/tiles/seguro.webp', '/img/tiles/informes.webp', '/img/tiles/marcador.webp',
  '/img/tiles/configuracion.webp', '/img/tiles/temporizador.webp',
  '/img/logo-pitbull-ancho.png', '/img/logo-pitbull-negro-rojo.png', '/img/logo-perro-blanco.png', '/v227-entrada-orden.js', '/v227-entrada-orden.css', '/v228-reserva-crono.css', '/img/startup-1179x2556.png',
  // V267: las plantillas de Canva del diploma (si alguna aún no está
  // subida, la instalación no se rompe: cada pieza entra solo si
  // responde bien, como desde la v196).
  '/img/diplomas/diploma-faixa-preta.png', '/img/diplomas/diploma-kids-gris.png', '/img/diplomas/diploma-kids-gris-blanco.png', '/img/diplomas/diploma-kids-gris-negro.png',
  '/img/diplomas/diploma-kids-amarillo.png', '/img/diplomas/diploma-kids-amarillo-blanco.png', '/img/diplomas/diploma-kids-amarillo-negro.png',
  '/img/diplomas/diploma-kids-naranja.png', '/img/diplomas/diploma-kids-naranja-blanco.png', '/img/diplomas/diploma-kids-naranja-negro.png',
  '/img/diplomas/diploma-kids-verde.png', '/img/diplomas/diploma-kids-verde-blanco.png', '/img/diplomas/diploma-kids-verde-negro.png'];

self.addEventListener('install', (e) => {
  // v196: antes addAll era atómico — un solo 404 de la carcasa
  // (manifest/iconos/fuentes/fotos que no viajan en el zip del
  // lote) tumbaba TODA la instalación del SW. Ahora cada pieza
  // entra si responde bien y la que falte no arrastra a las demás.
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(
    SHELL.map((u) => fetch(u).then((r) => { if (r && r.ok) return c.put(u, r); }).catch(() => {}))
  )).then(() => self.skipWaiting()));
  // V224 (orden de Marxswell, 26-dic): la versión nueva SÍ se
  // activa sola al instalarse. Antes esperaba al toque en el
  // cartel de «mejora» y los móviles se quedaban con la carcasa
  // vieja en la primera entrada (el «cruce»: entrada vieja al
  // abrir, entrada nueva tras salir y volver a entrar). Con
  // skipWaiting + el claim de activate, la primera entrada ya
  // sale con la versión nueva. V227: el skipWaiting va DENTRO
  // del waitUntil, tras el precache (ver arriba).
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/api/')) return; // datos siempre frescos
  if (e.request.method !== 'GET') return;
  // Red primero: si hay conexión se sirve lo último y se refresca la caché;
  // si no hay red, se sirve la última copia guardada.
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r && r.ok) { // v196: un 404 no se guarda como si valiera
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

// V178: avisos push al móvil. El servidor manda título, cuerpo y
// destino; al tocar el aviso se abre la app en esa pantalla.
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = { body: e.data && e.data.text() }; }
  const title = data.title || 'Pitbull Brothers';
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: data.tag || 'pitbull',
    data: { url: data.url || '/' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  let url = (e.notification.data && e.notification.data.url) || '/';
  try { const u196 = new URL(url, self.location.origin); url = u196.origin === self.location.origin ? (u196.pathname + u196.search + u196.hash) : '/'; } catch { url = '/'; } // v196: el push solo abre rutas de la propia app
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
    for (const w of wins) { if ('focus' in w) { w.navigate(url); return w.focus(); } }
    return clients.openWindow(url);
  }));
});
