// Beck on the Rocks: interactie voor de homepage, de Engelse versie, de landingspagina's en het visitekaartje.
// Elk onderdeel draait alleen als de bijbehorende HTML op de pagina staat.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Taal: en/index.html heeft lang="en", de rest van de site is Nederlands
  const EN = document.documentElement.lang === 'en';
  const t = (nl, en) => EN ? en : nl;

  // De homepage had vroeger 'pagina's' achter een # (/#cocktails, /#boeken). Die staan nu op een eigen adres.
  const VERHUISD = EN
    ? { cocktails: 'cocktails/', over: 'about/', reviews: 'reviews/', boeken: 'quote/', prijzen: 'prices/', calculator: 'prices/#calculator', boodschappen: 'prices/#boodschappen', faq: 'faq/' }
    : { cocktails: 'cocktails/', over: 'over-mij/', reviews: 'ervaringen/', boeken: 'offerte/', prijzen: 'tarieven/', calculator: 'tarieven/#calculator', faq: 'faq/' };
  if (/^\/(en\/)?(index\.html)?$/.test(location.pathname)) {
    let oudId = '';
    try { oudId = decodeURIComponent(location.hash.slice(1)); } catch { /* ongeldige tekens */ }
    if (Object.hasOwn(VERHUISD, oudId)) {
      const [pad, anker] = VERHUISD[oudId].split('#');
      location.replace((EN ? '/en/' : '/') + pad + location.search + (anker ? '#' + anker : ''));
      return;
    }
  }
  const LOCALE = t('nl-NL', 'en-GB');

  /* ================= Gegevens (hier pas je de inhoud aan) ================= */

  // c1 = kleur van de stip op de menukaart
  // De klassiekers uit de EBS-opleiding (European Bartender School), mocktails en cocktail op maat.
  const COCKTAILS = [
    { naam: 'Old Fashioned', cat: 'klassiek', c1: '#c77a2a',
      tekst: 'Bourbon, suiker en bitters, langzaam geroerd en afgemaakt met een sinaasappelzeste.',
      ing: ['Bourbon', 'Suiker', 'Angostura', 'Sinaasappel'] },
    { naam: 'Negroni', cat: 'klassiek', c1: '#c4362e',
      tekst: 'Gin, Campari en zoete vermout in perfecte balans. Bitter, krachtig en tijdloos.',
      ing: ['Gin', 'Campari', 'Vermout'] },
    { naam: 'Espresso Martini', cat: 'klassiek', c1: '#6b4126',
      tekst: 'Vodka, vers gezette espresso en koffielikeur met een romige kraag.',
      ing: ['Vodka', 'Espresso', 'Koffielikeur'] },
    { naam: 'Whiskey Sour', cat: 'klassiek', c1: '#e3b25c',
      tekst: 'Bourbon, citroen en suiker, opgeschud tot een zijdezachte schuimkraag.',
      ing: ['Bourbon', 'Citroen', 'Suiker'] },
    { naam: 'Daiquiri', cat: 'klassiek', c1: '#e8e2a0',
      tekst: 'Witte rum, limoen en suiker. Simpel, fris en precies in balans.',
      ing: ['Witte rum', 'Limoen', 'Suiker'] },
    { naam: 'Cosmopolitan', cat: 'klassiek', c1: '#d0587a',
      tekst: 'Citroenvodka, triple sec, cranberry en limoen. Een stijlvolle klassieker.',
      ing: ['Vodka', 'Triple sec', 'Cranberry', 'Limoen'] },
    { naam: 'Mojito', cat: 'fris', c1: '#8cc06b',
      tekst: 'Witte rum, verse munt, limoen en suiker, aangevuld met soda.',
      ing: ['Witte rum', 'Munt', 'Limoen', 'Soda'] },
    { naam: 'Caipirinha', cat: 'fris', c1: '#b9d36a',
      tekst: 'Cachaça met gekneusde limoen en rietsuiker. Braziliaanse zomer.',
      ing: ['Cachaça', 'Limoen', 'Rietsuiker'] },
    { naam: 'Margarita', cat: 'fris', c1: '#e6d77a',
      tekst: 'Tequila, triple sec en limoen met een zoutrandje.',
      ing: ['Tequila', 'Triple sec', 'Limoen', 'Zout'] },
    { naam: 'Pornstar Martini', cat: 'fris', c1: '#f2a33a',
      tekst: 'Vanillevodka en passievrucht met een shot bubbels ernaast. Altijd een hit.',
      ing: ['Vanillevodka', 'Passievrucht', 'Prosecco'] },
    { naam: 'Moscow Mule', cat: 'fris', c1: '#d9c08a',
      tekst: 'Vodka, limoen en pittige ginger beer. Fris met een kick.',
      ing: ['Vodka', 'Limoen', 'Ginger beer'] },
    { naam: 'Piña Colada', cat: 'fris', c1: '#f3e2b0',
      tekst: 'Rum, ananas en kokos, romig opgeschud. Vakantie in een glas.',
      ing: ['Rum', 'Ananas', 'Kokos'] },
    { naam: 'Virgin Mojito', cat: 'mocktail', c1: '#9ccf8a',
      tekst: 'Verse munt, limoen en suiker met soda. Alle frisheid, zonder alcohol.',
      ing: ['Munt', 'Limoen', 'Soda'] },
    { naam: 'Virgin Colada', cat: 'mocktail', c1: '#f0dca8',
      tekst: 'Ananas en kokos, romig en tropisch, zonder alcohol.',
      ing: ['Ananas', 'Kokos', 'Limoen'] },
    { naam: 'Virgin Mule', cat: 'mocktail', c1: '#d6b77a',
      tekst: 'Ginger beer, limoen en een vleugje bitter. Kruidig en verfrissend.',
      ing: ['Ginger beer', 'Limoen', 'Munt'] },
    { naam: 'Jouw cocktail', cat: 'creatie', c1: '#c9a45c',
      tekst: 'Een eigen cocktail voor jullie feest, met een naam en smaak die bij jullie past. Ook alcoholvrij. Prijs in overleg.',
      ing: ['Op maat', 'Eigen naam', 'Getest'] }
  ];

  // Engelse teksten voor de Engelse site (en/index.html), op naam van de cocktail
  const COCKTAILS_EN = {
    'Old Fashioned': ['Bourbon, sugar and bitters, stirred slowly and finished with an orange zest.', ['Bourbon', 'Sugar', 'Angostura', 'Orange']],
    'Negroni': ['Gin, Campari and sweet vermouth in perfect balance. Bitter, bold and timeless.', ['Gin', 'Campari', 'Vermouth']],
    'Espresso Martini': ['Vodka, freshly brewed espresso and coffee liqueur with a creamy crema.', ['Vodka', 'Espresso', 'Coffee liqueur']],
    'Whiskey Sour': ['Bourbon, lemon and sugar, shaken to a silky foam.', ['Bourbon', 'Lemon', 'Sugar']],
    'Daiquiri': ['White rum, lime and sugar. Simple, fresh and perfectly balanced.', ['White rum', 'Lime', 'Sugar']],
    'Cosmopolitan': ['Citrus vodka, triple sec, cranberry and lime. A stylish classic.', ['Vodka', 'Triple sec', 'Cranberry', 'Lime']],
    'Mojito': ['White rum, fresh mint, lime and sugar, topped with soda.', ['White rum', 'Mint', 'Lime', 'Soda']],
    'Caipirinha': ['Cachaça with muddled lime and cane sugar. A Brazilian summer.', ['Cachaça', 'Lime', 'Cane sugar']],
    'Margarita': ['Tequila, triple sec and lime with a salt rim.', ['Tequila', 'Triple sec', 'Lime', 'Salt']],
    'Pornstar Martini': ['Vanilla vodka and passion fruit with a shot of bubbles on the side. Always a hit.', ['Vanilla vodka', 'Passion fruit', 'Prosecco']],
    'Moscow Mule': ['Vodka, lime and spicy ginger beer. Fresh with a kick.', ['Vodka', 'Lime', 'Ginger beer']],
    'Piña Colada': ['Rum, pineapple and coconut, shaken until creamy. A holiday in a glass.', ['Rum', 'Pineapple', 'Coconut']],
    'Virgin Mojito': ['Fresh mint, lime and sugar with soda. All the freshness, no alcohol.', ['Mint', 'Lime', 'Soda']],
    'Virgin Colada': ['Pineapple and coconut, creamy and tropical, without alcohol.', ['Pineapple', 'Coconut', 'Lime']],
    'Virgin Mule': ['Ginger beer, lime and a dash of bitters. Spicy and refreshing.', ['Ginger beer', 'Lime', 'Mint']],
    'Jouw cocktail': ['A signature cocktail for your party, with a name and taste that suit you. Alcohol-free is possible too. Price on request.', ['Bespoke', 'Your own name', 'Tested'], 'Your cocktail']
  };
  if (EN) COCKTAILS.forEach(c => { const e = COCKTAILS_EN[c.naam]; if (e) { c.tekst = e[0]; c.ing = e[1]; c.titel = e[2]; } });

  const LABELS = EN
    ? { klassiek: 'Classic', fris: 'Fresh & fruity', mocktail: 'Alcohol-free', creatie: 'Bespoke' }
    : { klassiek: 'Klassieker', fris: 'Fris & fruitig', mocktail: 'Alcoholvrij', creatie: 'Op maat' };
  // Soort feest blijft in het Nederlands opgeslagen (mail, generator, reviews); dit is alleen de weergave
  const SOORT_EN = {
    Verjaardag: 'Birthday', Tuinfeest: 'Garden party', Bruiloft: 'Wedding', Jubileum: 'Anniversary', 'Privéfeest': 'Private party', Diner: 'Dinner',
    Bedrijfsborrel: 'Company drinks', Personeelsfeest: 'Staff party', 'Netwerkevenement of receptie': 'Networking event or reception',
    Bedrijfsfeest: 'Corporate event', 'Horeca-inval': 'Bar cover', Anders: 'Other'
  };
  const soortTekst = s => EN ? (SOORT_EN[s] || s) : s;

  // Tarieven komen uit tarieven.json (via assets/js/tarieven.js); de getallen hier zijn alleen een terugval
  const T = window.BECK_TARIEVEN || {};
  const TARIEF = {
    uur: T.uur ?? 45,                                   // per uur achter de bar
    voorbereiding: T.voorbereidingUren ?? 1,            // altijd voorbereiding
    menu: T.menu ?? 75,                                 // cocktailmenu & gebruik materialen (vanaf)
    fruitpers: (T.fruitpersProcent ?? 20) / 100,        // uurtarief + dit percentage met fruitpers
    menuFruitpers: T.menuFruitpers ?? 99,               // cocktailmenu met fruitpers (vanaf)
    spoed: (T.spoedProcent ?? 25) / 100                 // toeslag bij boeken binnen 1 maand
  };

  // Web3Forms (web3forms.com): boekingen en reviews gaan direct naar je mail.
  // Zonder sleutel opent het formulier het mailprogramma van de bezoeker.
  const CONFIG = window.BECK_CONFIG || {};
  const WEB3FORMS_SLEUTEL = CONFIG.web3forms || '';  // staat in assets/js/config.js

  // Goedgekeurde reviews staan als losse .json-bestanden in deze map van de repository
  const REVIEWS_REPO = 'Rutger0201/Beck-On-The-Rocks';
  const REVIEWS_MAP = 'reviews';

  // Google reviews: plak hier je links zodra je Google Bedrijfsprofiel er is
  const GOOGLE_REVIEW_SCHRIJVEN = (CONFIG.google || {}).review || '';  // in config.js
  const GOOGLE_REVIEWS_BEKIJKEN = (CONFIG.google || {}).profiel || '';

  const MAIL = CONFIG.mail || 'info@beckontherocks.nl';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const vandaagIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const overgang = Date.parse(CONFIG.korVanaf || '2027-01-01T00:00:00+01:00');
  const onderKor = (tijd = Date.now()) => tijd >= overgang;
  const euro = n => '€ ' + n.toLocaleString(LOCALE, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  // De tarieven zijn eindprijzen. Alleen de btw-vermelding verandert bij de KOR.
  const dienst = euro;
  let herbereken = () => {};
  const maandNa = iso => {
    const [y, m, d] = iso.split('-').map(Number);
    const eind = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(d, eind))).toISOString().slice(0, 10);
  };
  const isSpoed = datum => {
    const nu = vandaagIso();
    return !!datum && datum >= nu && datum < maandNa(nu);
  };

  const params = new URLSearchParams(location.search);
  const OFFERTE = EN ? '/en/quote/' : '/offerte/';
  // Opslag voor dit tabblad: waar kwam de bezoeker binnen, en wat gaat er mee naar het offerteformulier
  const opslag = {
    lees(k, terug) { try { const v = sessionStorage.getItem(k); return v === null ? terug : JSON.parse(v); } catch { return terug; } },
    zet(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* opslag geblokkeerd */ } },
    weg(k) { try { sessionStorage.removeItem(k); } catch { /* opslag geblokkeerd */ } }
  };
  // Herkomst: een landingspagina zet data-herkomst op <main>; oude links met ?via= tellen ook nog
  {
    const via = params.get('via'), hier = document.querySelector('main[data-herkomst]');
    const code = /^[a-z0-9-]{1,40}$/i.test(via || '') ? via : hier && hier.dataset.herkomst;
    if (code && code !== 'calculator') opslag.zet('beck-herkomst', code);
  }
  // Gegevens voor het formulier meegeven en naar de offertepagina gaan
  const naarOfferte = gegevens => { opslag.zet('beck-overname', gegevens); location.href = OFFERTE; };

  /* ================= Statistieken (GoatCounter, zonder cookies) ================= */
  // Zet je GoatCounter-code in assets/js/config.js (goatcounter: 'beckontherocks'). Leeg = uit.
  // ?ref=nfc of ?ref=qr in een link telt als bron, zo zie je hoeveel mensen via je NFC-tag of QR-code komen.
  const gcCode = (CONFIG.goatcounter || '').trim();
  const gcWacht = [];
  const uitgesteld = new Set();
  const klikSleutel = 'beck-pending-clicks';
  const klikNamen = new Set(['gooi-offerte','gooi-prijs','hero-prijs','hero-lijst','lijst-offerte','prijs-offerte']);
  let bron = params.get('ref') || '';
  // De campagnecode (bijv. ?ref=li-kerstborrel-26) blijft dit bezoek bewaard, zodat een aanvraag aan de post gekoppeld wordt.
  const campagne = (() => {
    const r = /^[a-z0-9-]{1,40}$/i.test(bron) ? bron.toLowerCase() : '';
    try { if (r) sessionStorage.setItem('beck-bron', r); return r || sessionStorage.getItem('beck-bron') || ''; }
    catch (e) { return r; }
  })();
  function telBezoek(pad, titel, event = false) {
    if (!gcCode || location.hostname === 'localhost') return;
    const data = { path: pad, title: titel, event };
    if (bron && !event) { data.referrer = bron; bron = ''; }
    const stuur = () => {
      if (event && klikNamen.has(pad) && !uitgesteld.delete(data)) return;
      window.goatcounter.count(data);
    };
    if (event && klikNamen.has(pad)) uitgesteld.add(data);
    if (window.goatcounter && window.goatcounter.count) stuur(); else gcWacht.push(stuur);
  }
  const meet = naam => {
    try { telBezoek(naam, naam, true); } catch { /* meting mag de aanvraag niet blokkeren */ }
  };
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-meet]');
    if (link) meet(link.dataset.meet);
  });
  const offerte = $('#boek-form');
  if (offerte) {
    let gestart = false;
    offerte.addEventListener('input', e => {
      if (gestart || !e.isTrusted) return;
      gestart = true;
      meet('aanvraag-start');
    });
    offerte.addEventListener('reset', () => { gestart = false; });
  }
  if ($('main[data-herkomst="gooi"]')) $$('a[href="/offerte/"]').forEach(a => a.dataset.meet = 'gooi-offerte');
  if (gcCode && location.hostname !== 'localhost') {
    // Bewaar uitsluitend nog niet verstuurde kliknamen tot de volgende pagina in dit tabblad.
    addEventListener('pagehide', () => {
      if (!uitgesteld.size) return;
      try {
        sessionStorage.setItem(klikSleutel, JSON.stringify({
          tijd: Date.now(), namen: Array.from(uitgesteld, d => d.path)
        }));
        uitgesteld.clear();
      } catch { /* opslag geblokkeerd */ }
    });
    try {
      const vorig = JSON.parse(sessionStorage.getItem(klikSleutel) || 'null');
      sessionStorage.removeItem(klikSleutel);
      if (vorig && Date.now() - vorig.tijd < 60000 && Array.isArray(vorig.namen))
        vorig.namen.filter(naam => klikNamen.has(naam)).forEach(meet);
    } catch { /* geen toegang tot tijdelijke opslag */ }
    window.goatcounter = { no_onload: true };
    const sc = document.createElement('script');
    sc.async = true; sc.src = '/assets/vendor/goatcounter/count.js';  // zelf gehost: geen script van derden op de site
    sc.dataset.goatcounter = `https://${encodeURIComponent(gcCode)}.goatcounter.com/count`;
    sc.onload = () => gcWacht.splice(0).forEach(f => f());
    document.head.append(sc);
  }

  /* ================= Menu ================= */
  const nav = $('.nav'), toggle = $('.nav__toggle'), menu = $('#menu'), fab = $('.fab');
  // Het menu groeit als een cirkel open vanuit het midden van de menuknop en krimpt er ook naar terug (zie site.css)
  function zetMenuOorsprong() {
    const r = toggle.getBoundingClientRect();
    menu.style.setProperty('--mx', `${r.left + r.width / 2}px`);
    menu.style.setProperty('--my', `${r.top + r.height / 2}px`);
  }
  function sluitMenu() {
    if (!toggle) return;
    zetMenuOorsprong();
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', t('Menu openen', 'Open menu'));
    menu.classList.remove('is-open');
    document.documentElement.classList.remove('menu-open');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      zetMenuOorsprong();
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? t('Menu sluiten', 'Close menu') : t('Menu openen', 'Open menu'));
      menu.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('menu-open', open);
      if (open) $('a', menu).focus();
    });
    $$('a', menu).forEach(a => a.addEventListener('click', sluitMenu));
    addEventListener('keydown', e => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { sluitMenu(); toggle.focus(); return; }
      // Tab blijft binnen het open menu en de sluitknop
      if (e.key !== 'Tab') return;
      const focusbaar = [...$$('a, button', menu), toggle];
      const eerste = focusbaar[0], laatste = focusbaar[focusbaar.length - 1];
      if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); laatste.focus(); }
      else if (!e.shiftKey && document.activeElement === laatste) { e.preventDefault(); eerste.focus(); }
    });
  }
  // Thema: donker is de standaard, de keuze bewaren we in localStorage 'thema'.
  // Het script bovenin de <head> zet data-thema al voordat de pagina getekend wordt.
  const themaKleur = { donker: '#1a1714', licht: '#f1ebe1' };
  function zetThemaKnoppen() {
    const donker = document.documentElement.dataset.thema !== 'licht';
    $$('.thema-knop').forEach(k => {
      k.setAttribute('aria-label', donker ? t('Wissel naar licht thema', 'Switch to light theme') : t('Wissel naar donker thema', 'Switch to dark theme'));
      const tekst = $('.thema-knop__tekst', k);
      if (tekst) tekst.textContent = donker ? t('Licht', 'Light') : t('Donker', 'Dark');
    });
  }
  $$('.thema-knop').forEach(k => k.addEventListener('click', () => {
    const nieuw = document.documentElement.dataset.thema === 'licht' ? 'donker' : 'licht';
    document.documentElement.dataset.thema = nieuw;
    try { localStorage.setItem('thema', nieuw); } catch { /* privémodus */ }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = themaKleur[nieuw];
    zetThemaKnoppen();
    // Knop veert even in (CSS zet dit uit bij 'minder beweging')
    k.classList.remove('veert'); void k.offsetWidth; k.classList.add('veert');
  }));
  $$('.thema-knop').forEach(k => k.addEventListener('animationend', e => { if (e.target === k) k.classList.remove('veert'); }));
  zetThemaKnoppen();
  // "Naar de inhoud": focus op de inhoud zonder de #pagina te wisselen
  $$('.skiplink').forEach(a => a.addEventListener('click', e => {
    const doel = $('main'); if (!doel) return;
    e.preventDefault(); doel.tabIndex = -1; doel.focus();
  }));
  // Afdrukken: dichte uitklapblokken (FAQ, formulier) gaan open en daarna weer dicht
  addEventListener('beforeprint', () => $$('details:not([open])').forEach(d => { d.open = true; d.dataset.printOpen = ''; }));
  addEventListener('afterprint', () => $$('details[data-print-open]').forEach(d => { d.open = false; delete d.dataset.printOpen; }));
  // Zwevende offerteknop (mobiel): alleen als er geen andere offerteknop (ook die onder de calculator) of het formulier in beeld is
  const fabRedenen = new Set();
  const zetFab = () => { if (fab) fab.classList.toggle('is-hidden', fabRedenen.size > 0); };
  if (fab && 'IntersectionObserver' in window) {
    const fabIo = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) fabRedenen.add(e.target); else fabRedenen.delete(e.target); });
      zetFab();
    });
    $$('.hero__cta, .cta-band, .calc__result, #boek-form, .footer').forEach(el => fabIo.observe(el));
  }
  if (nav) addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 40), { passive: true });
  // Bovenaan een pagina staat de kop: daar geen zwevende knop overheen
  const fabBoven = () => { if (scrollY < 480) fabRedenen.add('boven'); else fabRedenen.delete('boven'); zetFab(); };
  addEventListener('scroll', fabBoven, { passive: true });
  fabBoven();

  /* ================= Menu: huidige pagina markeren ================= */
  $$('#menu a').forEach(a => { const u = new URL(a.href); if (!u.hash && u.pathname === location.pathname) a.setAttribute('aria-current', 'page'); });
  telBezoek(location.pathname, document.title);
  if ($('#boek-form')) { fabRedenen.add('boeken'); zetFab(); }

  /* ================= Scroll-animaties ================= */
  // Zonder JavaScript of met "minder beweging" is alles meteen zichtbaar (zie .js .reveal in site.css)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 80}ms`; io.observe(el); });
  } else $$('.reveal').forEach(el => el.classList.add('is-visible'));

  /* ================= Filmpjes (eerste scherm en filmband) ================= */
  // Laden pas na de pagina, alleen in beeld, en niet bij "minder beweging" of databesparing: dan blijft de foto staan.
  (() => {
    const films = $$('video.film');
    if (!films.length) return;
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
    if (rustig || !('IntersectionObserver' in window)) return;
    const pauzeTekst = document.documentElement.lang === 'en' ? ['Pause video', 'Play video'] : ['Pauzeer video', 'Speel video af'];
    const start = () => {
      const io = new IntersectionObserver(entries => entries.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) {
          if (!v.src) {
            const groot = v.parentElement.clientWidth * (window.devicePixelRatio || 1) > 900;
            v.src = groot ? v.dataset.groot : v.dataset.klein;
            v.addEventListener('playing', () => v.classList.add('is-spelend'), { once: true });
            const knop = v.closest('section').querySelector('[data-film-knop]');
            if (knop) {
              knop.hidden = false;
              knop.setAttribute('aria-pressed', 'false');
              knop.addEventListener('click', () => {
                const pauze = !v.paused;
                v.dataset.gepauzeerd = pauze ? '1' : '';
                if (pauze) v.pause(); else v.play().catch(() => {});
                knop.setAttribute('aria-pressed', String(pauze));
                knop.setAttribute('aria-label', pauzeTekst[pauze ? 1 : 0]);
              });
            }
          }
          if (!v.dataset.gepauzeerd) v.play().catch(() => {});
        } else if (v.src) v.pause();
      }), { rootMargin: '200px 0px' });
      films.forEach(v => io.observe(v));
    };
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  })();

  /* ================= Cocktailkaart (menukaart per categorie) ================= */
  const grid = $('#cocktail-grid');
  if (grid) {
    const GROEP = {
      klassiek: t('Klassiekers', 'Classics'), fris: t('Fris & fruitig', 'Fresh & fruity'),
      mocktail: t('Alcoholvrij', 'Alcohol-free'), creatie: t('Op maat', 'Bespoke')
    };
    grid.innerHTML = Object.keys(GROEP).map(cat => `
      <section class="menu-groep menu-groep--${cat}" data-cat="${cat}" aria-labelledby="groep-${cat}">
        <h3 class="menu-groep__titel" id="groep-${cat}">${GROEP[cat]}</h3>
        <ul class="menu-lijst">${COCKTAILS.filter(c => c.cat === cat).map(c => `
          <li class="menu-item menu-item--klap" data-c="${c.c1}"><details>
            <summary><h4>${c.titel || c.naam}</h4><span class="menu-item__op" hidden>✓ ${t('Op je kaart', 'On your menu')}</span></summary>
            <div class="menu-item__meer">
              <p>${c.tekst}</p>
              <p class="menu-item__ing">${c.ing.join(' · ')}</p>
              <button type="button" class="kaart-knop" data-naam="${c.naam}" aria-pressed="false">${t('+ Zet op mijn kaart', '+ Add to my menu')}</button>
            </div>
          </details></li>`).join('')}
        </ul>
      </section>`).join('');
    // Kleur van de stip via CSSOM: de CSP staat geen style-attributen toe
    $$('.menu-item', grid).forEach(li => li.style.setProperty('--c', li.dataset.c));
    $$('.filter').forEach(btn => btn.addEventListener('click', () => {
      $$('.filter').forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn); });
      const f = btn.dataset.filter;
      $$('.menu-groep', grid).forEach(g => { g.hidden = f !== 'alle' && g.dataset.cat !== f; });
    }));
  }

  /* ================= Formulieren: controle met duidelijke meldingen ================= */
  // Elk verplicht veld krijgt bij een fout een melding eronder (data-fout bepaalt de tekst).
  // Ingevulde gegevens blijven altijd staan.
  function zetFout(el, tekst) {
    if (!el.id) el.id = `${el.form ? el.form.id : 'veld'}-${el.name}`;
    let melding = document.getElementById(el.id + '-fout');
    if (tekst && !melding) {
      melding = document.createElement('span');
      melding.className = 'veldfout'; melding.id = el.id + '-fout';
      const groep = el.dataset.foutBij && document.getElementById(el.dataset.foutBij);
      if (groep) groep.append(melding);
      else (el.type === 'checkbox' ? el.closest('label') : el).insertAdjacentElement(el.type === 'checkbox' ? 'beforeend' : 'afterend', melding);
      el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), melding.id].filter(Boolean).join(' '));
    }
    if (melding) melding.textContent = tekst;
    el.classList.toggle('is-invalid', !!tekst);
    if (tekst) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  const isGeldig = el => el.type === 'checkbox' ? el.checked : el.checkValidity() && (!el.required || el.value.trim() !== '');
  const foutTekst = el => el.dataset.fout || t('Dit veld is verplicht.', 'This field is required.');
  function valideer(form) {
    let eerste = null;
    // Verplichte velden, plus optionele velden die wel zijn ingevuld (bijv. gasten 0 of 40 uur)
    $$('input, select, textarea', form).filter(el => el.required || (el.type !== 'checkbox' && el.type !== 'radio' && el.type !== 'hidden' && (el.value.trim() || el.validity.badInput))).forEach(el => {
      const ok = isGeldig(el);
      zetFout(el, ok ? '' : foutTekst(el));
      if (!ok && el.closest('details')) el.closest('details').open = true; // fout in 'Meer details': blok openklappen
      if (!ok && !eerste) eerste = el;
    });
    // Verborgen veld achter keuzeknoppen: focus op de eerste knop van die groep
    if (eerste) (eerste.closest('[hidden]') && eerste.dataset.foutBij ? $(`#${eerste.dataset.foutBij} input`) || eerste : eerste).focus();
    return !eerste;
  }
  function liveControle(form) {
    const check = e => { const el = e.target; if (el.classList && el.classList.contains('is-invalid')) zetFout(el, isGeldig(el) ? '' : foutTekst(el)); };
    form.addEventListener('input', check);
    form.addEventListener('change', check);
  }
  // Spambescherming naast de honeypot (botcheck). Let op: wie de Web3Forms-sleutel direct misbruikt,
  // houd je alleen tegen via de instellingen van Web3Forms zelf.
  const paginaGeladen = Date.now();
  const LOG = 'beck-verzonden';
  // Binnen 3 seconden na het laden verstuurd (een bot, maar ook iemand met autofill vanuit de calculator):
  // dan wachten we de rest van die 3 seconden en versturen daarna gewoon, zodat er geen echte aanvraag verloren gaat.
  const wachtMinimaal = () => new Promise(r => setTimeout(r, Math.max(0, 3000 - (Date.now() - paginaGeladen))));
  function spamCheck(tekst) {
    if ((String(tekst || '').match(/https?:\/\/|www\./gi) || []).length > 2)
      return t('Je bericht bevat te veel links. Haal ze weg, of mail me je bericht.', 'Your message contains too many links. Please remove them, or email me instead.');
    try {
      const log = JSON.parse(localStorage.getItem(LOG) || '[]').filter(x => Date.now() - x < 10 * 60e3);
      if (log.length >= 3) return t('Je hebt net al een paar berichten verstuurd. Probeer het over tien minuten nog eens, of mail me.', 'You have just sent a few messages. Please try again in ten minutes, or email me.');
    } catch { /* geen opslag: geen limiet */ }
    return '';
  }
  function telVerzonden() {
    try {
      const log = JSON.parse(localStorage.getItem(LOG) || '[]').filter(x => Date.now() - x < 10 * 60e3);
      localStorage.setItem(LOG, JSON.stringify([...log, Date.now()]));
    } catch { /* geen opslag */ }
  }
  // Bevestigingsmail aan de klant via EmailJS (alleen als config.js is ingevuld).
  // De tekst staat volledig vast in de template bij EmailJS; we sturen alleen het adres mee. Zo kan niemand
  // met de openbare sleutel eigen tekst laten versturen.
  const EJS = CONFIG.emailjs || {};
  const bevestigingAan = !!(EJS.service && EJS.template && EJS.publicKey);
  function stuurBevestiging(d) {
    if (!bevestigingAan) return Promise.resolve(false);
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EJS.service, template_id: (EN && EJS.templateEn) || EJS.template, user_id: EJS.publicKey,
        template_params: { to_email: d.email.trim() }
      }),
      // Na 8 seconden opgeven; oudere browsers kennen AbortSignal.timeout niet en wachten gewoon
      ...(typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(8000) } : {})
    }).then(r => r.ok).catch(() => false);
  }
  async function verstuur(json) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: WEB3FORMS_SLEUTEL, botcheck: false, ...json })
    });
    const antwoord = await res.json().catch(() => ({}));
    if (!res.ok || antwoord.success !== true) throw new Error(antwoord.message || 'Versturen mislukt');
  }

  /* ================= Prijscalculator ================= */
  const boekForm = $('#boek-form');
  // Na overname uit de calculator: bovenin het formulier melden wat er al staat (uren staat bovenaan, cocktails in 'Meer details')
  const formKop = boekForm && $('.form__note--links', boekForm), formKopHtml = formKop ? formKop.innerHTML : '';
  let cocktailsZelf = false; // het aantal cocktails is zelf gekozen (in het formulier of via de calculator)
  const meldOvername = metDatum => {
    if (formKop) formKop.textContent = metDatum
      ? t('Je uren, cocktails en datum uit de calculator staan al ingevuld. Vul nog je naam, e-mail, de begintijd en het type feest aan.', 'Your hours, cocktails and date from the calculator are already filled in. Just add your name, email, the start time and the type of event.')
      : t('Je uren en cocktails uit de calculator staan al ingevuld. Vul nog je naam, e-mail, de datum, de begintijd en het type feest aan.', 'Your hours and cocktails from the calculator are already filled in. Just add your name, email, the date, the start time and the type of event.');
  };
  const producten = [
    ['Beefeater London Dry 70 cl', 2199, 'https://www.gall.nl/beefeater-london-dry-70cl-770299.html'],
    ['AH Tonic regular 1 l', 99, 'https://www.ah.nl/producten/product/wi454527/ah-tonic-regular'],
    ['Royal Club Ginger beer 1 l', 259, 'https://www.ah.nl/producten/product/wi476566/royal-club-ginger-beer'],
    [t('AH limoen','AH lime'), 69, 'https://www.ah.nl/producten/product/wi231211/ah-limoen'],
    [t('AH ijsblokjes 1 kg','AH ice cubes 1 kg'), 79, 'https://www.ah.nl/producten/product/wi212118/ijsblokjes']
  ];
  function rekenLijst([g,a,b,z], uren) {
    if (![g,a,b,z].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 99999)
      || !g || !(a+b+z) || !Number.isInteger(uren) || uren < 1 || uren > 12) return null;
    const totaal = a+b+z, soorten = [a,b,z].filter(Boolean).length;
    const pak = [Math.ceil((a+b)*50/700), Math.ceil(a*150/1000),
      Math.ceil((b*150+z*200)/1000), Math.ceil((a+4*b+4*z)/8), Math.ceil(totaal/5)];
    const cent = pak.reduce((som,n,i) => som + n * producten[i][1], 0);
    const perUur = Math.ceil(totaal/uren);
    const tekst = [
      t(g+' gasten, '+uren+' uur',g+' guests, '+uren+' hours'),
      'Gin & tonic × '+a+', Gin mule × '+b+', 0.0 × '+z,
      t(totaal+' drankjes, gemiddeld circa '+perUur+' per uur.',
        totaal+' drinks, about '+perUur+' per hour.'),
      t('Glazen zonder afwassen', 'Glasses without washing up')+' × '+totaal,
      ...pak.map((n,i) => n ? n+' × '+producten[i][0] : '').filter(Boolean),
      t('Boodschappen circa ', 'Shopping estimate ')+euro(cent/100)
    ].join('\n');
    return { g, soorten, uren, pak, cent, tekst };
  }
  const inkoopVelden = $$('[data-t="inkoop"]');
  if (inkoopVelden.length) {
    const toonPrijs = prijs => {
      if (Number.isFinite(prijs) && prijs >= 0)
        inkoopVelden.forEach(el => { el.textContent = euro(prijs); });
    };
    toonPrijs(T.inkoop);
    fetch('/tarieven.json').then(r => r.ok ? r.json() : {})
      .then(tarieven => toonPrijs(tarieven.inkoop)).catch(() => {});
  }
  let gekozenLijst = null;
  function toonLijstBijFormulier(lijst) {
    if (!boekForm) return;
    gekozenLijst = lijst;
    const info = $('#lijst-samenvatting'), los = $('#lijst-los');
    info.hidden = los.hidden = !lijst;
    info.textContent = lijst ? t('Met voorbeeldlijst bij de offerte.','Include a sample list with the quote.')+'\n'+lijst.tekst : '';
    if (!lijst) return;
    const f = boekForm.elements;
    f.gasten.value = lijst.g;
    f.uren.value = lijst.uren; f.uren.dispatchEvent(new Event('input')); // oude foutmelding weghalen
    f.cocktails.value = lijst.soorten;
    cocktailsZelf = true;
    const meer = $('.form__meer', boekForm);
    if (meer) meer.open = true;
    meldOvername(!!f.datum.value && f.datum.checkValidity());
  }
  if (boekForm && $('#lijst-los')) {
    $('#lijst-los').addEventListener('click', () => toonLijstBijFormulier(null));
    boekForm.addEventListener('reset', () => toonLijstBijFormulier(null));
    boekForm.addEventListener('input', e => {
      if (gekozenLijst && ['gasten','uren','cocktails'].includes(e.target.name)) {
        toonLijstBijFormulier(null);
        formKop.textContent = t('Je feest is gewijzigd. De voorbeeldlijst is weggehaald.',
          'You changed your event details. The sample list has been removed.');
      }
    });
  }
  const cU = $('#c-uren');
  if (cU) {
    const cD = $('#c-datum'), cC = $('#c-cocktails'), cF = $('#c-fruitpers');
    cD.min = vandaagIso();
    // Enter in een veld mag de pagina niet herladen (stond eerst als onsubmit in de HTML; dat laat de CSP niet toe)
    cU.form.addEventListener('submit', e => e.preventDefault());
    const bereken = () => {
      const uren = +cU.value, spoed = isSpoed(cD.value), fp = cF.checked;
      const uurprijs = TARIEF.uur * (fp ? 1 + TARIEF.fruitpers : 1);
      $('#c-uren-out').textContent = uren;
      const regels = [
        [t(`${uren} uur achter de bar × ${dienst(uurprijs)}`, `${uren} ${uren === 1 ? 'hour' : 'hours'} behind the bar × ${dienst(uurprijs)}`), uren * uurprijs],
        [t(`Voorbereiding (${TARIEF.voorbereiding} uur, altijd)`, `Preparation (${TARIEF.voorbereiding} hour, always)`), TARIEF.voorbereiding * uurprijs],
        [t(`Cocktailmenu (${cC.value} ${+cC.value === 1 ? 'cocktail' : 'cocktails'}) & materialen, vanaf`,
          `Cocktail menu (${cC.value} ${+cC.value === 1 ? 'cocktail' : 'cocktails'}) & equipment, from`), fp ? TARIEF.menuFruitpers : TARIEF.menu]
      ];
      const basis = regels.reduce((s, r) => s + r[1], 0);
      if (spoed) regels.push([t(`Spoedtoeslag (+${TARIEF.spoed * 100}%)`, `Short-notice surcharge (+${TARIEF.spoed * 100}%)`), basis * TARIEF.spoed, true]);
      const totaal = regels.reduce((s, r) => s + r[1], 0);
      $('#c-lines').innerHTML = regels.map(([l, b, isSpoedRegel]) => `<li${isSpoedRegel ? ' class="is-spoed"' : ''}><span>${l}</span><b>${dienst(b)}</b></li>`).join('');
      $('#c-totaal').textContent = dienst(totaal);
      const verleden = cD.value && cD.value < vandaagIso();
      $('#c-detail').textContent = (spoed
        ? t('Spoedboeking: je feest is binnen een maand.', 'Short-notice booking: your party is within a month.')
        : verleden ? t('Deze datum ligt in het verleden.', 'This date is in the past.')
        : cD.value ? t('Normaal tarief vanaf één maand vooruit.', 'Standard rate for bookings at least one month ahead.')
          : t('Vul een datum in om te zien of er spoedtoeslag geldt.', 'Enter a date to see whether a short-notice surcharge applies.'))
        + t(' Reiskosten komen er nog bij.', ' Travel costs are added on top.');
    };
    [cU, cD, cC, cF].forEach(el => { el.addEventListener('input', bereken); el.addEventListener('change', bereken); });
    herbereken = bereken;
    bereken();

    // "Vraag een offerte aan": neem de berekening mee naar het aanvraagformulier
    $('#c-cta').addEventListener('click', e => {
      if (!cD.reportValidity()) { e.preventDefault(); return; }
      if (boekForm) toonLijstBijFormulier(null);
      meet('prijs-offerte');
      if (!boekForm) {
        // Formulier staat op de offertepagina: gegevens via de opslag meegeven
        e.preventDefault();
        naarOfferte({ uren: cU.value, cocktails: cC.value, fruitpers: cF.checked, datum: cD.value || '' });
        return;
      }
      const f = boekForm.elements;
      f.uren.value = cU.value; f.uren.dispatchEvent(new Event('input')); // oude foutmelding weghalen
      f.cocktails.value = cC.value; cocktailsZelf = true;
      f.fruitpers.checked = cF.checked;
      if (cD.value) f.datum.value = cD.value;
      f.datum.dispatchEvent(new Event('input'));
      const meer = $('.form__meer', boekForm); if (meer) meer.open = true;
      meldOvername(!!cD.value);
    });
    const sectie = $('#lijst-tool');
    if (sectie) {
      sectie.hidden = false;
      const invoer = $$('.bood-velden input', sectie);
      invoer.forEach(el => el.max = '99999');
      const aantallen = () => invoer.map(el => el.valueAsNumber);
      const lijst = () => rekenLijst(aantallen(), +cU.value);
      let gestart = false, zelfVerdeeld = false;
      function teken() {
        const l = lijst(), ul = $('#lijst-items');
        ul.replaceChildren();
        $('#kopie-tekst').hidden = true;
        $('#kopie-melding').textContent = '';
        $('#kopie').disabled = !l;
        $('#lijst-cta').hidden = !l;
        $('#lijst-info').textContent = l ? l.tekst.split('\n').slice(2,4).join(' ') + ' ' + l.tekst.split('\n').pop()
          : t('Vul gasten en minstens één drankje in. Gebruik hele aantallen van 0 tot 99999.',
              'Enter guests and at least one drink. Use whole numbers from 0 to 99999.');
        if (!l) return;
        l.pak.forEach((n,i) => {
          if (!n) return;
          const [naam,cent,url] = producten[i];
          const li = document.createElement('li'), a = document.createElement('a');
          a.href = url; a.rel = 'noopener noreferrer'; a.target = '_blank';
          a.className = 'tekstlink'; a.dataset.meet = 'lijst-winkel';
          a.textContent = n+' × '+naam+' · '+euro(n*cent/100);
          li.append(a); ul.append(li);
        });
      }
      sectie.addEventListener('input', e => {
        if (!invoer.includes(e.target)) return;
        if (e.target !== invoer[0]) zelfVerdeeld = true;
        if (e.target === invoer[0] && !zelfVerdeeld && e.target.checkValidity()) {
          const n = e.target.valueAsNumber * 2;
          invoer.slice(1).forEach((el,i) => el.value = Math.floor(n/3) + Number(i < n%3));
        }
        if (!gestart) { meet('lijst-start'); gestart = true; }
        const l = lijst();
        if (l) { cC.value = l.soorten; bereken(); }
        teken();
      });
      cU.addEventListener('input', teken);
      teken();
      $('#kopie').addEventListener('click', async () => {
        const l = lijst(); if (!l) return;
        try {
          await navigator.clipboard.writeText(l.tekst);
          $('#kopie-melding').textContent = t('Lijst gekopieerd.', 'List copied.');
          meet('lijst-kopie');
        } catch {
          const veld = $('#kopie-tekst');
          veld.value = l.tekst; veld.hidden = false; veld.focus(); veld.select();
          $('#kopie-melding').textContent = t('Kopieer de geselecteerde tekst.', 'Copy the selected text.');
        }
      });
      $('#lijst-cta').addEventListener('click', e => {
        e.preventDefault();
        const l = lijst(); if (!l || !cD.reportValidity()) return;
        meet('lijst-offerte');
        if (!boekForm) {
          naarOfferte({ uren: cU.value, cocktails: String(l.soorten), fruitpers: cF.checked, datum: cD.value || '', lijst: aantallen().join('-') });
          return;
        }
        const f = boekForm.elements;
        f.fruitpers.checked = cF.checked;
        if (cD.value) f.datum.value = cD.value;
        f.datum.dispatchEvent(new Event('input'));
        toonLijstBijFormulier(l);
        location.hash = 'boeken';
      });
    }
  }

  /* ================= Reviews ================= */
  // Volledige lijst op de reviewpagina; op home en de landingspagina's één uitgelichte review (#review-teaser)
  const reviewLijst = $('#reviews-lijst'), teaser = $('#review-teaser'), zegel = $('#review-zegel');
  if (reviewLijst || teaser || zegel) {
    const zetLink = (id, url) => { const a = $(id); if (a && url) { a.href = url; a.hidden = false; } };
    zetLink('#google-review', GOOGLE_REVIEW_SCHRIJVEN);
    zetLink('#google-profiel', GOOGLE_REVIEWS_BEKIJKEN);
    const sterren = n => '★'.repeat(n) + '☆'.repeat(5 - n);
    const maandJaar = d => { const x = new Date(d + 'T00:00'); return isNaN(x) ? '' : x.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' }); };

    // Goedgekeurde reviews: eerst het ene bestand dat de Action "Reviews bijwerken" maakt (tools/reviews_index.py);
    // ontbreekt dat, dan via de GitHub API: 1 verzoek voor de map, daarna de bestanden zelf
    const laadEigen = async () => {
      try {
        const res = await fetch('/assets/data/reviews.json');
        const lijst = res.ok ? await res.json() : null;
        if (Array.isArray(lijst)) return lijst.filter(r => r && r.tekst && r.naam);
      } catch { /* bestand ontbreekt of is kapot: terugvallen op de API */ }
      try { const c = JSON.parse(localStorage.getItem('beck-reviews')); if (c && Date.now() - c.t < 6 * 3600e3) return c.r; } catch { /* geen cache */ }
      const res = await fetch(`https://api.github.com/repos/${REVIEWS_REPO}/contents/${REVIEWS_MAP}?ref=main`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return [];
      const bestanden = (await res.json()).filter(f => f.type === 'file' && f.name.endsWith('.json'));
      const reviews = (await Promise.all(bestanden.map(f => fetch(f.download_url).then(r => r.ok ? r.json() : null).catch(() => null))))
        .filter(r => r && r.tekst && r.naam);
      try { localStorage.setItem('beck-reviews', JSON.stringify({ t: Date.now(), r: reviews })); } catch { /* privémodus */ }
      return reviews;
    };
    // Google-reviews: elke ochtend opgehaald door tools/google_reviews.py, staan op onze eigen site
    const laadGoogle = () => fetch('/assets/data/google-reviews.json').then(r => r.ok ? r.json() : null).catch(() => null);
    const laadReviews = async () => {
      const [eigen, google] = await Promise.all([laadEigen().catch(() => []), laadGoogle()]);
      toonReviews(eigen, google || {});
    };
    const veilig = u => /^https:\/\//.test(u || '') ? u : '';
    const toonReviews = (eigen, google) => {
      // Staat dezelfde review op beide plekken, dan tonen en tellen we hem één keer
      const norm = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 60);
      const eigenTekst = new Set(eigen.map(r => norm(r.tekst)));
      const gAlle = (google.reviews || []).filter(r => r && r.tekst);
      const dubbel = gAlle.filter(r => eigenTekst.has(norm(r.tekst)));
      const gReviews = gAlle.filter(r => !eigenTekst.has(norm(r.tekst))).map(r => ({ ...r, bron: 'google' }));
      const gAantal = Math.max(0, (+google.aantal || 0) - dubbel.length);
      const gSom = Math.max(0, (+google.score || 0) * (+google.aantal || 0) - dubbel.reduce((s, r) => s + (+r.sterren || 5), 0));
      const reviews = [...eigen, ...gReviews];
      const aantal = eigen.length + gAantal;
      if (!aantal && !reviews.length) return;
      reviews.sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
      const bronTekst = r => r.bron === 'google' ? 'Google' : soortTekst(r.soort || '');
      if (teaser && reviews.length) {
        // Best beoordeelde eerst; wisselt elke 10 seconden. Vegen bladert: de review volgt de vinger en glijdt bij loslaten weg;
        // een tijdlijntje laat zien wanneer de volgende komt, streepjes hoeveel reviews er zijn
        const lijst = reviews.slice().sort((a, b) => (+b.sterren || 0) - (+a.sterren || 0));
        // data-eerst="Naam" op het blok: die review staat vooraan (dezelfde die al vast in de HTML staat)
        const eerst = teaser.dataset.eerst;
        if (eerst) lijst.sort((a, b) => (b.naam === eerst) - (a.naam === eerst));
        const link = `<a href="${t('/ervaringen/', '/en/reviews/')}" class="tekstlink">${t('Alle reviews', 'All reviews')}</a>`;
        teaser.innerHTML = `<div class="teaser__baan">${lijst.map((r, i) => {
          const bron = bronTekst(r);
          return `<div class="teaser__item${i ? '' : ' is-actief'}"${i ? ' inert' : ''}><p>“${esc(r.tekst)}”</p><footer>${esc(r.naam)}${bron ? ' · ' + esc(bron) : ''} · ${link}</footer></div>`;
        }).join('')}</div>${lijst.length > 1 ? `<div class="teaser__tijd" aria-hidden="true"><i></i></div><div class="teaser__stippen" aria-hidden="true">${lijst.map(() => '<b></b>').join('')}</div>` : ''}`;
        teaser.hidden = false;
        if (lijst.length > 1) {
          const items = [...teaser.querySelectorAll('.teaser__item')], stippen = [...teaser.querySelectorAll('.teaser__stippen b')];
          const tijd = teaser.querySelector('.teaser__tijd i'), baan = teaser.querySelector('.teaser__baan');
          // Hoogte volgt de getoonde review (soepel), zodat er onder een korte review geen lege ruimte staat
          const zetHoogte = () => { baan.style.height = `${items[nr].offsetHeight}px`; };
          const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
          let nr = 0, tTimer = null, tx0 = null, tdx = 0;
          const herstel = el => { el.classList.remove('is-sleep'); el.style.removeProperty('transform'); el.style.removeProperty('opacity'); };
          const toonTeaser = (i, richting = 1) => {
            const oud = items[nr];
            nr = (i + items.length) % items.length;
            const nieuw = items[nr];
            teaser.style.setProperty('--richting', richting);
            herstel(oud);
            oud.classList.remove('is-actief', 'is-wacht'); oud.classList.add('is-weg'); oud.inert = true;
            // Nieuwe review eerst zonder overgang aan de kant waar hij vandaan komt, daarna inglijden
            nieuw.classList.remove('is-weg'); nieuw.classList.add('is-wacht');
            void nieuw.offsetWidth;
            nieuw.classList.remove('is-wacht'); nieuw.classList.add('is-actief'); nieuw.inert = false;
            stippen.forEach((s, j) => s.classList.toggle('is-aan', j === nr));
            zetHoogte();
          };
          const startTijd = () => { tijd.classList.remove('is-bezig'); void tijd.offsetWidth; if (!rustig) tijd.classList.add('is-bezig'); };
          const tAuto = () => {
            clearInterval(tTimer);
            if (rustig) return;
            tTimer = setInterval(() => { toonTeaser(nr + 1); startTijd(); }, 10000);
            startTijd();
          };
          // Alleen vinger en pen; met de muis blijft tekst selecteerbaar. Verticaal scrollen geeft pointercancel.
          teaser.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; tx0 = e.clientX; tdx = 0; clearInterval(tTimer); tijd.classList.remove('is-bezig'); });
          teaser.addEventListener('pointermove', e => {
            if (tx0 === null) return;
            tdx = e.clientX - tx0;
            if (rustig) return;
            const el = items[nr];
            el.classList.add('is-sleep');
            el.style.transform = `translateX(${tdx * .45}px)`;
            el.style.opacity = String(Math.max(.25, 1 - Math.abs(tdx) / 400));
          });
          const los = () => {
            if (tx0 === null) return;
            if (Math.abs(tdx) > 40) toonTeaser(nr + (tdx < 0 ? 1 : -1), tdx < 0 ? 1 : -1);
            else herstel(items[nr]);
            tx0 = null; tdx = 0; tAuto();
          };
          teaser.addEventListener('pointerup', los);
          teaser.addEventListener('pointercancel', los);
          stippen[0].classList.add('is-aan');
          zetHoogte();
          addEventListener('resize', zetHoogte);
          if (document.fonts) document.fonts.ready.then(zetHoogte);
          // Geladen terwijl home verborgen was (bijv. binnengekomen op /#cocktails): opnieuw meten zodra de pagina zichtbaar is
          document.addEventListener('beck:pagina', zetHoogte);
          // Pauze zolang de muis erboven hangt of de focus erin staat (zoals de grote carrousel); anders valt de focus weg met de oude review
          const pauze = () => { clearInterval(tTimer); tijd.classList.remove('is-bezig'); };
          teaser.addEventListener('mouseenter', pauze);
          teaser.addEventListener('mouseleave', () => { if (!teaser.contains(document.activeElement)) tAuto(); });
          teaser.addEventListener('focusin', pauze);
          teaser.addEventListener('focusout', e => { if (!teaser.contains(e.relatedTarget) && !teaser.matches(':hover')) tAuto(); });
          tAuto();
        }
      }
      const gem = (eigen.reduce((s, r) => s + (Math.min(5, Math.max(1, +r.sterren || 5))), 0) + gSom) / aantal;
      const gemTekst = gem.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      // Vertrouwenszegel onder de offerteknop bovenaan de homepage
      if (zegel) {
        // Voorgelezen naam = zichtbare tekst plus "van 5 sterren" (WCAG 2.5.3: spraakbediening zegt wat ze ziet)
        zegel.innerHTML = `<span class="stars" aria-hidden="true">${sterren(Math.round(gem))}</span><strong>${gemTekst}</strong><span class="sr-only">${t(' van 5 sterren,', ' out of 5 stars,')}</span><span>${aantal} ${aantal === 1 ? 'review' : 'reviews'}</span>`;
        zegel.hidden = false;
      }
      if (!reviewLijst) return;
      const gLogo = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
      // Eén review tegelijk, groot; bladeren met pijltjes of vegen, schuift vanzelf door
      reviewLijst.innerHTML = `<div class="reviews-lijst__baan" aria-live="polite">${reviews.map((r, i) => {
        const n = Math.min(5, Math.max(1, Math.round(+r.sterren) || 5));
        const datum = r.datum ? ' · ' + esc(maandJaar(r.datum)) : '';
        const bron = r.bron === 'google'
          ? (veilig(r.link) ? `<a href="${esc(r.link)}" target="_blank" rel="noopener">${gLogo.replace('<svg', '<svg class="review__g"')}Google</a>` : 'Google')
          : esc(soortTekst(r.soort || ''));
        return `<blockquote class="review${r.tekst.length > 220 ? ' review--lang' : ''}${i ? '' : ' is-actief'}" aria-roledescription="${t('review', 'review')}" aria-label="${i + 1} / ${reviews.length}"${i ? ' aria-hidden="true"' : ''}>
          <p>${esc(r.tekst)}</p>
          <footer><strong>${esc(r.naam)}</strong><div class="stars" role="img" aria-label="${t(`${n} van 5 sterren`, `${n} out of 5 stars`)}">${sterren(n)}</div><span>${bron}${datum}</span></footer>
        </blockquote>`;
      }).join('')}</div>${reviews.length > 1 ? `<div class="reviews-lijst__nav">
        <button type="button" data-stap="-1" aria-label="${t('Vorige review', 'Previous review')}">←</button>
        <button type="button" data-stap="1" aria-label="${t('Volgende review', 'Next review')}">→</button>
        <button type="button" data-pauze aria-pressed="false" aria-label="${t('Automatisch doorschuiven pauzeren', 'Pause auto-advance')}">❚❚</button>
        <span class="reviews-lijst__teller">01 / ${String(reviews.length).padStart(2, '0')}</span>
        <span class="reviews-lijst__balk" aria-hidden="true"><i></i></span>
      </div>` : ''}`;
      reviewLijst.setAttribute('role', 'region');
      reviewLijst.setAttribute('aria-roledescription', t('carrousel', 'carousel'));
      reviewLijst.setAttribute('aria-label', t('Reviews van gasten', 'Guest reviews'));
      reviewLijst.hidden = !reviews.length;
      const slides = [...reviewLijst.querySelectorAll('.review')];
      let huidig = 0, timer = null, gepauzeerd = false;
      const baan = reviewLijst.querySelector('.reviews-lijst__baan'), pauzeKnop = reviewLijst.querySelector('[data-pauze]');
      const toon = i => {
        huidig = (i + slides.length) % slides.length;
        slides.forEach((el, j) => { el.classList.toggle('is-actief', j === huidig); el.toggleAttribute('aria-hidden', j !== huidig); });
        const teller = reviewLijst.querySelector('.reviews-lijst__teller');
        if (teller) teller.textContent = `${String(huidig + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        const balk = reviewLijst.querySelector('.reviews-lijst__balk i');
        if (balk) balk.style.width = `${(huidig + 1) / slides.length * 100}%`;
      };
      // Schuift vanzelf door; voorlezen (aria-live) alleen als de bezoeker zelf bladert, niet bij elke automatische wissel
      const stop = () => { clearInterval(timer); timer = null; baan.setAttribute('aria-live', 'polite'); };
      const auto = () => {
        stop();
        if (gepauzeerd || slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        timer = setInterval(() => { baan.setAttribute('aria-live', 'off'); toon(huidig + 1); }, 8000);
      };
      reviewLijst.querySelectorAll('[data-stap]').forEach(k => k.addEventListener('click', () => { stop(); toon(huidig + +k.dataset.stap); auto(); }));
      if (pauzeKnop) pauzeKnop.addEventListener('click', () => {
        gepauzeerd = !gepauzeerd;
        pauzeKnop.setAttribute('aria-pressed', gepauzeerd);
        pauzeKnop.textContent = gepauzeerd ? '▶' : '❚❚';
        auto();
      });
      reviewLijst.addEventListener('mouseenter', stop);
      reviewLijst.addEventListener('mouseleave', auto);
      reviewLijst.addEventListener('focusin', stop);
      let x0 = null;
      reviewLijst.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
      reviewLijst.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - (x0 ?? 0);
        if (x0 !== null && Math.abs(dx) > 40) toon(huidig + (dx < 0 ? 1 : -1));
        x0 = null; auto();
      });
      toon(0); auto();
      const gLink = veilig(google.url)
        ? `<a href="${esc(google.url)}" target="_blank" rel="noopener">${t('Bekijk op Google', 'See on Google')}</a>` : 'Google';
      const score = $('#review-score');
      const eigenSterren = eigen.map(r => +r.sterren).filter(n => n >= 1 && n <= 5);
      const n = eigenSterren.length, gemEigen = n && eigenSterren.reduce((a,b) => a+b,0)/n;
      // bijgewerkt is de laatste wijziging, geen controle- of vervaldatum.
      const geldig = Number.isInteger(google.aantal)
        && google.aantal > 0 && google.score >= 1 && google.score <= 5;
      const fmt = x => Number(x).toLocaleString(LOCALE,{minimumFractionDigits:1, maximumFractionDigits:1});
      score.innerHTML = n ? '<span class="review-score__label">'+t('Op mijn site','On my site')+
        '</span><strong>'+fmt(gemEigen)+'/5</strong><span>'+n+(n===1?' review':' reviews')+'</span>' : '';
      if (geldig) score.innerHTML += '<span class="review-score__g">'+gLogo+
        'Google '+fmt(google.score)+'/5 ('+google.aantal+') · '+gLink+'</span>';
      score.hidden = !n && !geldig;
      $('#review-intro').textContent = t('Ik hoor graag hoe jij het vond. Je review helpt anderen kiezen.', 'I would love to hear what you thought. Your review helps others choose.');
    };
    // Pas laden als iemand de reviews opent: scheelt verzoeken aan GitHub (max. 60 per uur per IP-adres)
    let geladen = false;
    const start = () => { if (geladen) return; geladen = true; laadReviews().catch(() => { /* geen verbinding met GitHub: alleen de oproep tonen */ }); };
    const pagina = reviewLijst && reviewLijst.closest('.page');
    if (reviewLijst && (!pagina || !pagina.hidden)) start();
    document.addEventListener('beck:pagina', e => { if (e.detail === 'reviews') start(); });
    // Het zegel staat bovenaan: laden zodra de browser even niets te doen heeft
    if (zegel) (window.requestIdleCallback || (f => setTimeout(f, 1500)))(start);
    // De uitgelichte review laadt pas als het blok eromheen in beeld komt
    if (teaser && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { start(); io.disconnect(); } }, { rootMargin: '300px' });
      io.observe(teaser.parentElement);
    }
  }

  /* ================= Mijn kaart: cocktails kiezen en meenemen naar de aanvraag ================= */
  const kaart = opslag.lees('beck-kaart', []).filter(n => COCKTAILS.some(c => c.naam === n)).slice(0, 5);
  const kaartBalk = $('#mijn-kaart');
  let kaartZin = ''; // wat de kaart zelf in het bericht heeft gezet
  let kaartAantal = 0; // aantal cocktails dat de kaart het laatst in het formulier zette
  let voorKaart = null; // aantal cocktails (en of dat zelf gekozen was) vóór de eerste keuze op de kaart
  const naamVan = naam => { const c = COCKTAILS.find(x => x.naam === naam); return c ? c.titel || c.naam : naam; };
  // veranderd === true alleen als de kaart zelf wijzigt; bij een paginawissel alleen de weergave bijwerken
  function toonKaart(veranderd) {
    const n = kaart.length, namen = kaart.map(naamVan).join(', ');
    // Knoppen bij de cocktails en bij de quiz-uitslag
    $$('button[data-naam]').forEach(b => {
      const op = kaart.includes(b.dataset.naam);
      b.setAttribute('aria-pressed', op);
      b.disabled = !op && n >= 5;
      b.textContent = op ? t('✓ Op mijn kaart', '✓ On my menu') : b.disabled ? t('Kaart is vol (max. 5)', 'Menu is full (max. 5)') : t('+ Zet op mijn kaart', '+ Add to my menu');
      const label = b.closest('details') && $('.menu-item__op', b.closest('details'));
      if (label) label.hidden = !op;
    });
    if (kaartBalk) {
      kaartBalk.hidden = !n;
      $('#mk-namen').textContent = n ? `${namen} (${n}${n >= 5 ? t(', maximaal', ', maximum') : ''})` : '';
    }
    if (kaartBalk) { if (n) fabRedenen.add('kaart'); else fabRedenen.delete('kaart'); zetFab(); }
    if (!boekForm) return;
    const f = boekForm.elements, info = $('#kaart-samenvatting');
    if (info) { info.hidden = !n; $('span', info).textContent = n ? t(`Op je kaart: ${namen}.`, `On your menu: ${namen}.`) : ''; }
    // Aantal cocktails volgt de kaart. Kaart weer leeg: terug naar wat er vóór de kaart stond,
    // tenzij de bezoeker het aantal intussen zelf heeft aangepast. Via 'input', zodat een voorbeeldlijst vervalt.
    if (veranderd !== true) return;
    if (n && !kaartAantal) voorKaart = { waarde: f.cocktails.value, zelf: cocktailsZelf };
    let aantal = null;
    if (n) { aantal = String(n); cocktailsZelf = true; }
    else if (kaartAantal && voorKaart && f.cocktails.value === String(kaartAantal)) { aantal = voorKaart.waarde; cocktailsZelf = voorKaart.zelf; }
    if (aantal && f.cocktails.value !== aantal) { f.cocktails.value = aantal; f.cocktails.dispatchEvent(new Event('input', { bubbles: true })); }
    if (!n) voorKaart = null;
    kaartAantal = n;
    // De keuze gaat als zin in het bericht mee, zo leest de offertegenerator hem gewoon in
    const zin = n ? t(`Graag op de kaart: ${namen}.`, `On my menu please: ${namen}.`) : '';
    const b = f.bericht;
    if (kaartZin && b.value.startsWith(kaartZin)) b.value = (zin + b.value.slice(kaartZin.length)).replace(/^\n/, '');
    else if (zin) b.value = b.value ? `${zin}\n${b.value}` : zin;
    kaartZin = zin;
  }
  function wisselKaart(naam, aan = !kaart.includes(naam)) {
    const i = kaart.indexOf(naam);
    if (aan && i < 0 && kaart.length < 5) { kaart.push(naam); meet('kaart-erop'); }
    if (!aan && i >= 0) kaart.splice(i, 1);
    opslag.zet('beck-kaart', kaart);
    toonKaart(true);
  }
  if (grid) grid.addEventListener('click', e => { const b = e.target.closest('.kaart-knop'); if (b) wisselKaart(b.dataset.naam); });
  // Binnengekomen met een kaart (van de cocktailpagina): meteen tonen, en op de offertepagina in het formulier zetten
  if (kaart.length) toonKaart(true);
  if (kaartBalk) $('#mk-offerte').addEventListener('click', () => meet('kaart-offerte'));

  /* ================= Prijsvenster: klik op "vanaf €300" in de hero ================= */
  const venster = $('#prijsvenster');
  if (venster && typeof venster.showModal === 'function') {
    const pvUren = () => +(($('input[name="pv-uren"]:checked', venster) || {}).value || 4);
    const pvReken = () => {
      const u = pvUren();
      const regels = [
        [t(`${u} uur achter de bar × ${dienst(TARIEF.uur)}`, `${u} hours behind the bar × ${dienst(TARIEF.uur)}`), u * TARIEF.uur],
        [t(`Voorbereiding (${TARIEF.voorbereiding} uur, altijd)`, `Preparation (${TARIEF.voorbereiding} hour, always)`), TARIEF.voorbereiding * TARIEF.uur],
        [t('Cocktailkaart (3 cocktails) & materialen', 'Cocktail menu (3 cocktails) & equipment'), TARIEF.menu]
      ];
      $('#pv-regels').innerHTML = regels.map(([l, b]) => `<li><span>${l}</span><b>${dienst(b)}</b></li>`).join('');
      $('#pv-totaal').textContent = dienst(regels.reduce((som, r) => som + r[1], 0));
    };
    venster.addEventListener('change', pvReken);
    $$('[data-prijsvenster]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); pvReken(); venster.showModal(); }));
    // Klik naast het venster of op een link erin: venster dicht
    venster.addEventListener('click', e => { if (e.target === venster || e.target.closest('a')) venster.close(); });
    $('#pv-offerte').addEventListener('click', e => {
      meet('prijsvenster-offerte');
      if (boekForm) {
        boekForm.elements.uren.value = pvUren();
        boekForm.elements.uren.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      e.preventDefault();
      naarOfferte({ uren: String(pvUren()) });
    });
  }

  /* ================= Quiz ================= */
  const quiz = $('#quiz-form');
  if (quiz) {
    const UITSLAG = {
      'zoet-ja': 'Pornstar Martini', 'zuur-ja': 'Daiquiri', 'bitter-ja': 'Negroni',
      'zoet-nee': 'Virgin Colada', 'zuur-nee': 'Virgin Mojito', 'bitter-nee': 'Virgin Mule'
    };
    const SFEER = EN
      ? { strand: 'With your toes in the sand:', lounge: 'Sunk deep into a jazz lounge:', feest: 'Between two dances:' }
      : { strand: 'Met je tenen in het zand,', lounge: 'Lekker weggezakt bij de jazz,', feest: 'Tussen twee dansjes door,' };
    quiz.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(quiz);
      const res = $('#quiz-result');
      if (!f.get('q1') || !f.get('q2') || !f.get('q3')) {
        res.innerHTML = `<p>${t('Beantwoord eerst alle drie de vragen.', 'Please answer all three questions first.')}</p>`;
        res.hidden = false; res.focus(); return;
      }
      let naam = UITSLAG[`${f.get('q1')}-${f.get('q3')}`];
      if (f.get('q2') === 'lounge' && f.get('q3') === 'ja' && f.get('q1') !== 'zuur') naam = 'Old Fashioned';
      if (f.get('q2') === 'strand' && f.get('q3') === 'ja' && f.get('q1') === 'zoet') naam = 'Piña Colada';
      const c = COCKTAILS.find(x => x.naam === naam);
      res.innerHTML = `<p class="eyebrow">${t('Jouw match', 'Your match')}</p><h3>${c.titel || c.naam}</h3><p>${SFEER[f.get('q2')]} ${c.tekst.charAt(0).toLowerCase() + c.tekst.slice(1)}</p>`
        + `<button type="button" class="btn btn--small" data-naam="${c.naam}" aria-pressed="false"></button>`;
      res.hidden = false; res.focus();
      // De uitslag gaat op "mijn kaart" en zo mee naar het aanvraagformulier (tekst en status zet toonKaart)
      $('button', res).addEventListener('click', () => wisselKaart(c.naam));
      toonKaart();
    });
  }

  /* ================= Aanvraagformulier ================= */
  // Aanvragen gaan via Web3Forms (sleutel in assets/js/config.js) direct naar je mail.
  // De veldnamen in de mail blijven Nederlands: zo leest de generator ze in.
  if (boekForm) {
    liveControle(boekForm);
    // Verzendknop: tekst wisselt naar 'Versturen' met een lijntje eronder, daarna 'Aanvraag ontvangen' met een vinkje.
    // Alleen de eerste tekst telt voor schermlezers; de status zelf meldt het formulier in de live-regio.
    const fKnop = $('#form-knop');
    if (fKnop) {
      const tekst = (s, verborgen) => { const el = document.createElement('span'); el.textContent = s; if (verborgen) el.setAttribute('aria-hidden', 'true'); return el; };
      const wrap = document.createElement('span'); wrap.className = 'verstuur__tekst';
      wrap.append(tekst(fKnop.textContent.trim()), tekst(t('Versturen', 'Sending'), true), tekst(t('Aanvraag ontvangen', 'Request received'), true));
      fKnop.replaceChildren(wrap);
      wrap.lastChild.insertAdjacentHTML('beforeend', '<svg class="verstuur__vink" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
      fKnop.insertAdjacentHTML('beforeend', '<span class="verstuur__balk" aria-hidden="true"></span>');
      fKnop.classList.add('verstuur');
    }
    const fDatum = boekForm.elements.datum;
    fDatum.min = vandaagIso();
    // Spoedmelding: de tekst komt na het tonen opnieuw in de live-regio, anders leest een schermlezer hem niet voor
    const spoed = $('#form-spoed'), spoedHtml = spoed.innerHTML;
    fDatum.addEventListener('input', () => {
      const toon = isSpoed(fDatum.value);
      if (toon === !spoed.hidden) return;
      spoed.hidden = !toon;
      if (toon) { spoed.innerHTML = ''; requestAnimationFrame(() => { spoed.innerHTML = spoedHtml; }); }
    });
    // Herkomst (landingspagina, FAQ, tarieven, visitekaartje) gaat in het verborgen veld 'via' mee in de aanvraag.
    // Vanaf een landingspagina staat het type feest alvast goed; ?soort=Bedrijfsborrel werkt ook nog.
    const herkomst = opslag.lees('beck-herkomst', '');
    if (boekForm.elements.via) boekForm.elements.via.defaultValue = /^[a-z0-9-]{1,40}$/i.test(herkomst) ? herkomst : '';
    const VIA_SOORT = { privefeest: 'Privéfeest', private: 'Privéfeest', bedrijfsfeest: 'Bedrijfsfeest', corporate: 'Bedrijfsfeest', kerst: 'Bedrijfsborrel', christmas: 'Bedrijfsborrel' };
    const soort = params.get('soort') || VIA_SOORT[herkomst] || '';
    if (soort && [...boekForm.elements.soort.options].some(o => o.value === soort)) boekForm.elements.soort.value = soort;
    boekForm.elements.cocktails.addEventListener('change', () => { cocktailsZelf = true; });
    // Vanuit de calculator, de voorbeeldlijst of het prijsvenster: uren (en cocktails, fruitpers, datum) alvast invullen.
    // Oude links met ?via=calculator&uren=... werken ook nog.
    const overname = opslag.lees('beck-overname', null);
    opslag.weg('beck-overname');
    const oud = params.get('via') === 'calculator'
      ? { uren: params.get('uren'), cocktails: params.get('cocktails'), fruitpers: params.get('fruitpers') === 'ja', datum: params.get('datum'), lijst: params.get('lijst') } : null;
    const mee = overname && typeof overname === 'object' ? overname : oud;
    if (mee) {
      const f = boekForm.elements, tekst = v => String(v ?? '');
      if (/^\d{1,2}$/.test(tekst(mee.uren))) f.uren.value = tekst(mee.uren);
      const metCalc = /^[1-5]$/.test(tekst(mee.cocktails));
      if (metCalc) { f.cocktails.value = tekst(mee.cocktails); cocktailsZelf = true; f.fruitpers.checked = !!mee.fruitpers; }
      if (/^\d{4}-\d{2}-\d{2}$/.test(tekst(mee.datum))) { f.datum.value = tekst(mee.datum); f.datum.dispatchEvent(new Event('input')); }
      if (metCalc) {
        const meer = $('.form__meer', boekForm); if (meer) meer.open = true;
        if (f.uren.value) meldOvername(!!f.datum.value && f.datum.checkValidity());
      }
      const raw = tekst(mee.lijst);
      if (/^\d{1,5}(-\d{1,5}){3}$/.test(raw)) {
        const l = rekenLijst(raw.split('-').map(Number), +f.uren.value);
        if (l) toonLijstBijFormulier(l);
      }
    }

    // Keuzeknoppen: zetten het echte veld (select soort, input uren). "Anders" en "6+" tonen het veld zelf.
    const soortKeuze = $('#soort-keuze'), urenKeuze = $('#uren-keuze');
    if (soortKeuze && urenKeuze) {
      const f = boekForm.elements;
      const knoppen = fs => $$('input[type="radio"]', fs);
      const veldVan = fs => $('[data-keuze-veld]', fs);
      let soortAnders = false, urenAnders = false;
      const zetGroep = (fs, waarde, anders) => {
        const r = knoppen(fs).find(x => x.value === waarde);
        const open = anders || (!!waarde && !r);
        knoppen(fs).forEach(x => { x.checked = r ? x === r : open && x.value === '*'; });
        veldVan(fs).hidden = !open;
      };
      const urenPrijs = $('#uren-prijs');
      const syncSoort = () => zetGroep(soortKeuze, f.soort.value, soortAnders);
      const syncUren = () => {
        zetGroep(urenKeuze, f.uren.value, urenAnders);
        const u = parseFloat(f.uren.value);
        urenPrijs.hidden = !(u >= 1 && u <= 24);
        if (!urenPrijs.hidden) urenPrijs.textContent = t(
          `Indicatie: vanaf ${dienst((u + TARIEF.voorbereiding) * TARIEF.uur + TARIEF.menu)} voor ${u} uur, met voorbereiding en cocktailkaart. Reiskosten komen erbij.`,
          `Estimate: from ${dienst((u + TARIEF.voorbereiding) * TARIEF.uur + TARIEF.menu)} for ${u} ${u === 1 ? 'hour' : 'hours'}, with preparation and cocktail menu. Travel is extra.`);
      };
      soortKeuze.addEventListener('change', e => {
        if (e.target.name !== 'soort-snel') return;
        soortAnders = e.target.value === '*';
        if (!soortAnders) f.soort.value = e.target.value;
        else if (knoppen(soortKeuze).some(x => x.value === f.soort.value)) f.soort.value = '';
        syncSoort();
        f.soort.dispatchEvent(new Event('change', { bubbles: true })); // oude foutmelding weghalen
        if (soortAnders) f.soort.focus();
      });
      f.soort.addEventListener('change', e => { if (e.isTrusted) syncSoort(); });
      urenKeuze.addEventListener('change', e => {
        if (e.target.name !== 'uren-snel') return;
        urenAnders = e.target.value === '*';
        if (!urenAnders) f.uren.value = e.target.value;
        else if (!(+f.uren.value >= 6)) f.uren.value = '6';
        f.uren.dispatchEvent(new Event('input', { bubbles: true }));
        if (urenAnders) f.uren.focus();
      });
      f.uren.addEventListener('input', syncUren);
      boekForm.addEventListener('reset', () => setTimeout(() => { soortAnders = urenAnders = false; syncSoort(); syncUren(); kaart.length = 0; opslag.weg('beck-kaart'); kaartZin = ''; kaartAantal = 0; voorKaart = null; toonKaart(true); }));
      syncSoort(); syncUren();
    }

    // Vaste HTML uit de pagina (met de maillink), geen invoer van de bezoeker
    const note = $('#form-note'), noteHtml = note.innerHTML;
    boekForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (boekForm.hidden || $('#form-knop').disabled) return;
      note.classList.remove('is-fout');
      if (!valideer(boekForm)) {
        note.textContent = t('Controleer de gemarkeerde velden. Wat je al hebt ingevuld blijft staan.', 'Please check the highlighted fields. Everything you entered is kept.');
        note.classList.add('is-fout');
        return;
      }
      const d = Object.fromEntries(new FormData(boekForm));
      if (d.botcheck) return; // spambot
      // Aantal cocktails alleen als echte keuze melden: zelf gekozen of een andere waarde dan de standaard
      const cSel = boekForm.elements.cocktails;
      const cocktailsGekozen = cocktailsZelf || !cSel.options[cSel.selectedIndex].defaultSelected;

      const velden = {
        'Naam': d.naam.trim(), 'E-mail': d.email.trim(), 'Telefoon klant': d.telefoon || '-',
        // Bedrijf en begintijd alleen als ze zijn ingevuld: een '-' zou de generator als bedrijfsnaam overnemen
        ...((d.bedrijf || '').trim() ? { 'Bedrijf': d.bedrijf.trim() } : {}),
        'Datum': d.datum, ...(d.begintijd ? { 'Begintijd': d.begintijd } : {}), 'Aantal uur': d.uren || '-',
        'Gasten': d.gasten || '-', 'Soort feest': d.soort, 'Locatie': d.locatie || '-',
        'Inkoopkeuze': ({zelf:'Zelf kopen', bezorgen:'Bezorgen', service:'Inkoopservice'})[d.inkopen] || 'Overleggen',
        ...(gekozenLijst ? {'Voorbeeldlijst bij offerte': gekozenLijst.tekst.replaceAll('\n', ' · ')} : {}),
        'Cocktails op de kaart': cocktailsGekozen ? d.cocktails : `${d.cocktails} (standaard)`, 'Fruitpers': d.fruitpers ? 'ja' : 'nee', 'Glazen via Rutger': d.glazen ? 'ja' : 'nee',
        'Spoedboeking': isSpoed(d.datum) ? 'ja (binnen 1 maand)' : 'nee', 'Bericht': d.bericht || '-',
        // Alleen een gewone paginacode (privefeest, bedrijfsfeest, calculator), geen vrije tekst uit de link in je mail
        ...(/^[a-z0-9-]{1,40}$/i.test(d.via || '') ? { 'Via pagina': d.via } : {}),
        ...(campagne ? { 'Via campagne': campagne } : {}),
        ...(EN ? { 'Taal': 'Engels (antwoord in het Engels)' } : {})
      };
      const onderwerp = `Aanvraag ${d.soort} op ${new Date(d.datum + 'T00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}`;
      const naarMail = () => {
        const body = Object.entries(velden).map(([k, v]) => `${k}: ${v}`).join('\n');
        location.href = `mailto:${MAIL}?subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(body)}`;
      };
      const spam = spamCheck(d.bericht);
      if (spam) { note.textContent = spam; note.classList.add('is-fout'); return; }
      if (!WEB3FORMS_SLEUTEL) { naarMail(); note.textContent = t('Dank je! Je mailprogramma opent nu met je aanvraag.', 'Thank you! Your email app will now open with your request.'); return; }

      const knop = $('#form-knop');
      knop.disabled = true; knop.dataset.staat = 'bezig';
      await wachtMinimaal();
      try {
        await verstuur({ subject: onderwerp, from_name: 'Beck on the Rocks · website', replyto: d.email, ...velden, 'Offerte klaarzetten': offerteLink(velden) });
        meet('aanvraag-verstuurd');
        if (campagne) meet('aanvraag-via/' + campagne);
        // Alleen na expliciete acceptatie door Web3Forms. Geen formuliergegevens doorgeven.
        try {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'generate_lead' });
        } catch { /* Een meetfout mag geen tweede verzending uitlokken. */ }
        knop.dataset.staat = 'klaar';
        telVerzonden();
        if (gekozenLijst) meet('aanvraag-met-lijst');
        if (d.inkopen === 'service') meet('aanvraag-inkoop');
        if (d.via === 'gooi') meet('aanvraag-gooi');
        // Bevestiging naar de klant meteen starten; mislukt dat, dan merkt de klant niets (jouw mail is al binnen)
        const bevestiging = stuurBevestiging(d);
        // Even het vinkje laten zien voordat het bedankblok verschijnt; alleen dit blok wacht daarop
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise(r => setTimeout(r, 1100));
        toonBedankt(velden);
        if (await bevestiging) $('#form-klaar-mail').hidden = false;
        boekForm.reset(); cocktailsZelf = false;
        if (formKop) formKop.innerHTML = formKopHtml;
        $('#form-spoed').hidden = true;
        note.innerHTML = noteHtml;
      } catch {
        note.innerHTML = t('Het versturen is niet gelukt. Je gegevens staan er nog. Probeer het opnieuw, of <a href="#" id="form-mail">verstuur je aanvraag via je mail</a>.',
          'Sending failed. Your details are still there. Please try again, or <a href="#" id="form-mail">send your request by email</a>.');
        note.classList.add('is-fout');
        $('#form-mail').addEventListener('click', ev => { ev.preventDefault(); naarMail(); });
      } finally {
        knop.disabled = false; delete knop.dataset.staat;
      }
    });

    // Link in jouw aanvraagmail: opent de generator met deze aanvraag al ingevuld. De gegevens staan na het #,
    // dus ze gaan niet naar de server; de generator leest ze in zoals een geplakte aanvraagmail.
    // Mislukt de link, dan gaat de aanvraag gewoon zonder link door.
    const offerteLink = velden => {
      try {
        const tekst = Object.entries(velden).map(([k, v]) => `${k}: ${v}`).join('\n');
        const bytes = Array.from(new TextEncoder().encode(tekst), b => String.fromCharCode(b)).join('');
        return `${location.origin}/documenten.html#aanvraag=${btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
      } catch { return '-'; }
    };

    const toonBedankt = velden => {
      const toon = ['Datum', 'Soort feest', 'Gasten', 'Locatie', 'Aantal uur', 'Cocktails op de kaart'];
      const KOP_EN = { Datum: 'Date', 'Soort feest': 'Type of event', 'Aantal uur': 'Hours', Gasten: 'Guests', Locatie: 'Location', 'Cocktails op de kaart': 'Cocktails on the menu' };
      const KOP_NL = { 'Soort feest': 'Type feest' };
      const waarde = k => k === 'Datum' ? new Date(velden[k] + 'T00:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })
        : k === 'Soort feest' ? soortTekst(velden[k]) : velden[k];
      $('#form-samenvatting').innerHTML = toon.filter(k => velden[k] && velden[k] !== '-' && !(k === 'Cocktails op de kaart' && /\(standaard\)$/.test(velden[k])))
        .map(k => `<li><span>${EN ? KOP_EN[k] : KOP_NL[k] || k}</span><b>${esc(waarde(k))}</b></li>`).join('');
      boekForm.hidden = true;
      const klaar = $('#form-klaar');
      klaar.hidden = false; klaar.focus();
      klaar.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    };
    $('#form-opnieuw').addEventListener('click', () => {
      $('#form-klaar').hidden = true; boekForm.hidden = false;
      boekForm.elements.naam.focus();
    });
  }

  $$('[data-jaar]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // KvK-nummer en btw-regel: invullen in assets/js/config.js, dan verschijnen ze vanzelf
  if (CONFIG.kvk) $$('[data-kvk]').forEach(el => { el.querySelector('span').textContent = CONFIG.kvk; el.hidden = false; });
  const BTW = {
    kor: t('Ik val onder de kleineondernemersregeling (KOR). Je betaalt geen btw.', 'I use the Dutch small business scheme (KOR). I do not charge VAT.'),
    incl: t('Alle prijzen zijn inclusief btw.', 'All prices include VAT.'),
    excl: t('Alle prijzen zijn exclusief 21% btw.', 'All prices exclude 21% VAT.')
  };
  const normaal = TARIEF.uur, pers = normaal * (1 + TARIEF.fruitpers);
  const prep = TARIEF.voorbereiding;
  const basis = { uur: normaal, uurFp: pers, prep: normaal * prep, prepFp: pers * prep,
    menu: TARIEF.menu, menuFp: TARIEF.menuFruitpers, km: T.km, glas: T.glas,
    vb: (4 + prep) * normaal + TARIEF.menu, vbFp: (4 + prep) * pers + TARIEF.menuFruitpers };
  let vorigeKor;
  function toonTarieven() {
    const kor = onderKor();
    if (vorigeKor === kor) return;
    vorigeKor = kor;
    $$('[data-t]').forEach(el => {
      const bedrag = el.dataset.voorbeeld
        ? (+el.dataset.voorbeeld + prep) * normaal + TARIEF.menu
        : basis[el.dataset.t];
      if (Number.isFinite(bedrag)) el.textContent = dienst(bedrag);
    });
    $$('[data-btw]').forEach(el => {
      el.textContent = kor ? BTW.kor : t('Inclusief 21% btw. Vanaf 1 januari 2027 reken ik geen btw (KOR).',
        'Includes 21% VAT. From 1 January 2027 I charge no VAT (KOR).');
      el.hidden = false;
    });
    $$('[data-btw-kort]').forEach(el => {
      el.textContent = kor ? t('geen btw (KOR)', 'no VAT (KOR)') : t('incl. 21% btw','incl. 21% VAT');
    });
    herbereken();
    if (!kor) setTimeout(toonOpTijd, Math.min(2147483647, Math.max(1, overgang - Date.now())));
  }
  function toonOpTijd() {
    if (onderKor()) toonTarieven();
    else setTimeout(toonOpTijd, Math.min(2147483647, Math.max(1, overgang - Date.now())));
  }
  toonTarieven();
  addEventListener('pageshow', toonTarieven);
  document.addEventListener('visibilitychange', toonTarieven);

  // Seizoensregels (data-tot="JJJJ-MM-DD") zijn zichtbaar tot en met die dag
  const vandaag = new Date().toLocaleDateString('sv');
  $$('[data-tot]').forEach(el => { el.hidden = vandaag > el.dataset.tot; });
  // Beschikbaarheid bij de offerteknop: tekst in assets/js/config.js, leeg = geen regel.
  // Alleen als er geen seizoensregel zichtbaar is, zodat er hooguit één notitie onder de knop staat.
  const vrij = (CONFIG.beschikbaar || {})[EN ? 'en' : 'nl'];
  if (vrij && !$$('[data-tot]').some(el => !el.hidden)) $$('[data-beschikbaar]').forEach(el => { el.textContent = vrij; el.hidden = false; });
})();
