
const CACHE_NAME = "western-bill-v4";
const APP_SHELL = "/western-bill/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.add(APP_SHELL))
      .catch((error) => console.error("Cache install:", error))
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// PUSH NOTIFICATIONS
self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || "Western Bill",
      {
        body: data.body || "You have a new notification.",
        icon: "/western-bill/western-bill-icon-192.png",
        badge: "/western-bill/western-bill-icon-192.png",
        data: {
          url: data.url || "/western-bill/"
        }
      }
    )
  );
});

// OPEN APP FROM NOTIFICATION
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/western-bill/",
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin)) {
          return client.navigate(targetUrl)
            .then(() => client.focus());
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});

// FAST APP CACHE AND AUTOMATIC CONTENT REFRESH
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Load the latest app page from the network.
  // Use the saved page if the device is offline.
  if (
    request.mode === "navigate" &&
    url.pathname.startsWith("/western-bill/")
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();

            event.waitUntil(
              caches.open(CACHE_NAME)
                .then((cache) => cache.put(APP_SHELL, copy))
            );
          }

          return response;
        })
        .catch(async () => {
          return (
            await caches.match(APP_SHELL)
          ) || Response.error();
        })
    );

    return;
  }

  // Reuse versioned app files for faster loading.
  if (
    url.pathname.startsWith("/western-bill/assets/")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;

        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();

            event.waitUntil(
              caches.open(CACHE_NAME)
                .then((cache) => cache.put(request, copy))
            );
          }

          return response;
        });
      })
    );
  }
});
