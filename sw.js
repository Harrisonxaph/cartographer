const cache = "cartographer-011-v1";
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
  "case-store.js",
  "similarity.html",
  "similarity.css",
  "similarity.js",
  "cosine.js",
  "similarity_reference.json",
  "scaling.html",
  "scaling.css",
  "scaling.js",
  "scalers.js",
  "scaling_reference.json",
  "catalog.js",
  "lab.html",
  "lab.css",
  "lab.js",
  "labs/math.js",
  "labs/chart.js",
  "labs/6.js",
  "labs/6.json",
  "labs/7.js",
  "labs/7.json",
  "labs/8.js",
  "labs/8.json",
  "labs/9.js",
  "labs/9.json",
  "labs/10.js",
  "labs/10.json",
  "labs/11.js",
  "labs/11.json",
  "labs/projections.json",
];
self.oninstall = (e) =>
  e.waitUntil(caches.open(cache).then((c) => c.addAll(files)));
self.onfetch = (e) => {
  if (e.request.method === "GET")
    e.respondWith(
      caches
        .open(cache)
        .then(async (c) => (await c.match(e.request, {ignoreSearch: new URL(e.request.url).pathname.endsWith("/lab.html")})) || fetch(e.request)),
    );
};
