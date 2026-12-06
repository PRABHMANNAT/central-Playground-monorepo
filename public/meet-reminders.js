self.addEventListener('push', (event) => {
  if (!event.data) return;
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification('Playground Meet', {
      body: data.timed ? 'You have an upcoming meeting.' : 'Open your schedule to see the update.',
      tag: 'meet-' + data.id,
      icon: '/brand/icon.png',
      data: { path: '/schedule/invitations' },
    }),
  );
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.path || '/schedule'));
});
