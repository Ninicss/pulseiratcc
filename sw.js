importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js');

// Cache do aplicativo
const C = 'pulseira-v4';

const ARQ = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalação
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(C).then(cache => cache.addAll(ARQ))
  );
  self.skipWaiting();
});

// Ativação
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== C)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Cache e funcionamento offline
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copia = response.clone();
        caches.open(C).then(cache => cache.put(event.request, copia));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Configuração do Firebase
firebase.initializeApp({
  apiKey: "AIzaSyD_1AtIXBKEMLKENJ-uB0V9DD_WLz7DtFY"",
  authDomain: "monitoramento-sinais-vitais.firebaseapp.com",
  projectId: "monitoramento-sinais-vitais",
  storageBucket: "monitoramento-sinais-vitais.firebasestorage.app",
  messagingSenderId: "64240673692",
  appId: "1:64240673692:web:4c595853e7162c63541e59"
});

const messaging = firebase.messaging();

// Recebimento de notificações em segundo plano
messaging.onBackgroundMessage(payload => {
  const titulo =
    payload.notification?.title ||
    payload.data?.title ||
    'Alerta de saúde';

  const corpo =
    payload.notification?.body ||
    payload.data?.body ||
    'Uma alteração nos sinais vitais foi detectada.';

  return self.registration.showNotification(titulo, {
    body: corpo,
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: './' }
  });
});

// Clique na notificação
self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(janelas => {
      for (const janela of janelas) {
        if ('focus' in janela) {
          return janela.focus();
        }
      }

      return clients.openWindow('./');
    })
  );
});
