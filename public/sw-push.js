// Push notification & notification click handler imported into Workbox SW
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Hello Sachee — Study Time!',
    body: "Time for today's Grade 8 daily target. Let's keep your streak alive!",
    url: self.registration.scope,
  };
  try {
    if (event.data) {
      const data = event.data.json();
      payload = { ...payload, ...data };
    }
  } catch {
    if (event.data) {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: new URL('pwa-192x192.png', self.registration.scope).href,
      badge: new URL('pwa-192x192.png', self.registration.scope).href,
      tag: 'hello-sachee-reminder',
      renotify: true,
      data: { url: payload.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
