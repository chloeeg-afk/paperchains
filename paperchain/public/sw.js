// Shows notifications when the app is closed, and opens the app when one is tapped.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'Paperchain', {body:d.body || '', tag:d.tag, icon:'icon-192.png', data:{view:d.view || 'today'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./#' + e.notification.data.view, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(async l => {
    if (l[0]) { try { await l[0].navigate(url); } catch {} return l[0].focus(); }
    return self.clients.openWindow(url);
  }));
});
