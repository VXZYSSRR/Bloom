/* receives files shared into the installed Bloom app */
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'POST' || !url.pathname.endsWith('/share-target')) return;
  e.respondWith((async function () {
    var form = await e.request.formData();
    var files = form.getAll('files');
    var text = [form.get('text'), form.get('url')].filter(Boolean).join(' ');
    if (!files.length && text) files = [new File([text], 'shared.txt', { type: 'text/plain' })];
    var cache = await caches.open('bloom-share');
    await Promise.all(files.map(function (f, i) {
      return cache.put('./shared-' + i, new Response(f, { headers: { 'content-type': f.type, 'x-name': encodeURIComponent(f.name) } }));
    }));
    return Response.redirect('./?shared=1', 303);
  })());
});
