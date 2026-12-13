// Universal Native & Firebase Cloud Messaging Service Worker
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('push', function(event) {
  console.log('[Service Worker] Push Received.');
  
  let payload = {
    title: 'Traitors USA Pool',
    body: 'New update from the Round Table!',
    icon: '/d2d65e2c-0d10-4217-8642-d600fa9be1c2.png'
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      console.log('[Service Worker] Parsed JSON data:', parsed);
      
      // Handle both standard web push and Firebase format
      payload.title = parsed.notification?.title || parsed.title || payload.title;
      payload.body = parsed.notification?.body || parsed.body || parsed.message || payload.body;
      if (parsed.notification?.icon) {
        payload.icon = parsed.notification.icon;
      }
    } catch (e) {
      const text = event.data.text();
      console.log('[Service Worker] Plain text data:', text);
      payload.body = text;
    }
  }

  const options = {
    body: payload.body,
    icon: payload.icon,
    badge: '/d2d65e2c-0d10-4217-8642-d600fa9be1c2.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    }
  };

  event.waitUntil(
    self.registration.showNotification(payload.title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  console.log('[Service Worker] Notification click Received.');
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      // If there's an existing window open, focus it
      if (clientList.length > 0) {
        let client = clientList[0];
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i];
          }
        }
        return client.focus();
      }
      // Otherwise open a new window
      return clients.openWindow('/');
    })
  );
});
