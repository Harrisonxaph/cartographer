const cache = "cartographer-003-v1";
const files = [
  "./",
  "index.html",
  "app.js",
  "style.css",
  "lessons.js",
  "plot.js",
  "reference.json",
  "distance.html",
  "distance.css",
  "distance.js",
  "routes.js",
  "distance_reference.json",
  "workshop.js",
  "vector.html",
  "vector.css",
  "vector.js",
  "vectors.js",
  "camera.js",
  "vector_reference.json",
];
self.oninstall = (e) =>
  e.waitUntil(caches.open(cache).then((c) => c.addAll(files)));
self.onfetch = (e) => {
  if (e.request.method === "GET")
    e.respondWith(
      caches
        .open(cache)
        .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
    );
};
