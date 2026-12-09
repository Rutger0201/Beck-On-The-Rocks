// Toegang tot de offerte- en factuurmaker alleen na het adminwachtwoord.
// Open als de admin in dit tabblad is ontgrendeld (sessionStorage, ook in het frame in de admin) of als de
// adminsleutel op dit apparaat is onthouden ("Onthouden op dit apparaat", IndexedDB, zie admin/marketing.js).
// Anders door naar /admin/ en na het inloggen terug naar precies deze pagina (ook met #aanvraag=… of ?controleer=…).
// Let op: de website staat openbaar op GitHub Pages. Dit houdt bezoekers buiten, maar de code zelf is niet geheim;
// je offertes en facturen staan alleen in je eigen browser en komen nooit op de website.
(() => {
  const html = document.documentElement;
  html.style.visibility = 'hidden';
  const toon = () => { html.style.visibility = ''; };
  const naarAdmin = () => {
    const terug = location.pathname + location.search + location.hash;
    location.replace('/admin/?naar=' + encodeURIComponent(terug));
  };
  let sessie = false;
  try { sessie = sessionStorage.getItem('beck-admin-open') === '1'; } catch (e) {}
  if (sessie) return toon();
  try {
    const v = indexedDB.open('beck-admin', 1);
    v.onupgradeneeded = () => v.result.createObjectStore('sleutels');
    v.onerror = naarAdmin;
    v.onsuccess = () => {
      try {
        const t = v.result.transaction('sleutels', 'readonly'), r = t.objectStore('sleutels').get('geheim');
        r.onsuccess = () => { v.result.close(); r.result ? toon() : naarAdmin(); };
        r.onerror = () => { v.result.close(); naarAdmin(); };
      } catch (e) { v.result.close(); naarAdmin(); }
    };
  } catch (e) { naarAdmin(); }
})();
