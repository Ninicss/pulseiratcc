const C = 'pulseira-v3';
const ARQ = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(ARQ))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Rede primeiro; se estiver offline, usa o cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone(); caches.open(C).then(c => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});
// Recebe notificações push
self.addEventListener('push', event => {
  let dados = {
    title: 'Alerta de saúde',
    body: 'Uma alteração nos sinais vitais foi detectada.'
  };

  if (event.data) {
    try {
      dados = { ...dados, ...event.data.json() };
    } catch (erro) {
      dados.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(dados.title, {
      body: dados.body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: './' }
    })
  );
});

// Abre o aplicativo ao tocar na notificação
self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(janelas => {
        for (const janela of janelas) {
          if ('focus' in janela) return janela.focus();
        }
        return clients.openWindow('./');
      })
  );
});
