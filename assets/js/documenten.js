// Beck on the Rocks: offertes & facturen
// Alles wordt opgeslagen in localStorage van deze browser.
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const opslag = {
    lees: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    schrijf: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privémodus */ } }
  };

  /* ================= Instellingen ================= */
  const STANDAARD = {
    naam: 'Beck on the Rocks', contact: 'Rutger Beck', adres: '', plaats: '', tel: '', email: 'info@beckontherocks.nl', web: 'beckontherocks.nl',
    kvk: '42212414', iban: 'NL35 KNAB 0801 0359 45', btw: '21', btwnr: 'NL005588229B27', review: window.BECK_CONFIG?.google?.review || 'https://g.page/r/CdSRBk_6B5glEBI/review',
    uur: 45, prep: 1, menu: 75, fruitpers: 20, menuFp: 99, km: 0.25, glas: 0.5, spoed: 25, annul: 20, betaal: 14
  };
  // Tarieven van de website (tarieven.json → assets/js/tarieven.js) gaan voor
  const SITE = window.BECK_TARIEVEN;
  const SITE_TARIEF = SITE ? {
    uur: SITE.uur, prep: SITE.voorbereidingUren, menu: SITE.menu, fruitpers: SITE.fruitpersProcent, menuFp: SITE.menuFruitpers,
    km: SITE.km, glas: SITE.glas, spoed: SITE.spoedProcent, annul: SITE.annulerenProcent, betaal: SITE.betaalDagen
  } : {};
  Object.assign(STANDAARD, SITE_TARIEF);
  // Annuleringstermijn staat (nog) niet bij Instellingen: altijd die van de website
  const ANNUL_DAGEN = (SITE && SITE.annulerenDagen) ?? 14;
  const OUDE_REVIEW = 'https://g.page/r/CdSRBk_6B5glECE/review';  // standaardlink tot 10 november 2026
  let ins = { ...STANDAARD, ...opslag.lees('beck-instellingen', {}) };
  // Zijn de tarieven op de website veranderd sinds je laatste bezoek? Dan neemt de generator ze over.
  const siteBron = JSON.stringify(SITE_TARIEF);
  if (SITE && ins.tarievenBron && ins.tarievenBron !== siteBron) {
    Object.assign(ins, SITE_TARIEF);
    setTimeout(() => alert('De tarieven op je website zijn veranderd. De generator gebruikt nu ook de nieuwe tarieven.'), 300);
  }
  if (SITE && ins.tarievenBron !== siteBron) { ins.tarievenBron = siteBron; opslag.schrijf('beck-instellingen', ins); }
  // Oude standaardwaarden uit een eerdere versie bijwerken
  if (ins.email === 'rutger@beck.nl') ins.email = STANDAARD.email;
  if (!ins.web) ins.web = STANDAARD.web;
  if (ins.tel === '06 39 65 86 62') ins.tel = '';  // telefoonnummer staat niet meer op documenten
  if (!ins.kvk) ins.kvk = STANDAARD.kvk;
  if (!ins.btwnr) ins.btwnr = STANDAARD.btwnr;
  if (!ins.iban) ins.iban = STANDAARD.iban;  // zakelijke rekening, alleen voor Beck on the Rocks
  if (!ins.contact || ins.contact.trim() === 'Rutger') ins.contact = STANDAARD.contact;  // met achternaam
  // Alleen een postcode ingevuld (bijv. "1312NJ")? Dan netjes zetten en de plaats erachter
  { const pc = (ins.plaats || '').trim().match(/^(\d{4})\s*([a-z]{2})$/i); if (pc) ins.plaats = `${pc[1]} ${pc[2].toUpperCase()} Almere`; }
  if (!ins.review || ins.review === OUDE_REVIEW) ins.review = STANDAARD.review;
  // Tarieven die een document bij opslaan vastlegt (zie bewaar)
  const TARIEF = ['uur', 'prep', 'menu', 'fruitpers', 'menuFp', 'km', 'glas', 'spoed', 'annul', 'btw', 'betaal'];
  // Tot 10 november 2026 stond de generator standaard op KOR (geen btw), maar de KOR geldt pas na schriftelijke
  // bevestiging van de Belastingdienst. Eén keer omzetten, ook bij het terugzetten van een oudere back-up:
  // de instelling en concepten gaan naar de nieuwe standaard. Verstuurde documenten blijven zoals ze zijn verstuurd
  // (zonder eigen tarieven krijgen ze die van dit moment, met KOR), ook met de KOR-zin van toen (korOud).
  // Daarna kies je KOR alleen nog zelf.
  function herzieBtw(i, docs) {
    const wasKor = i.btw === 'kor';
    if (wasKor) {
      const vast = Object.fromEntries(TARIEF.map(k => [k, i[k]]));
      docs.forEach(d => { if (d && !d.tarief && d.status && d.status !== 'concept') d.tarief = { ...vast }; });
      i.btw = 'incl';  // zoals op 10 november; btwErbovenop zet de instelling daarna op 21% bovenop
    }
    docs.forEach(d => {
      if (!d || !d.tarief || d.tarief.btw !== 'kor') return;
      if (!d.status || d.status === 'concept') d.tarief.btw = i.btw; else d.tarief.korOud = 1;
    });
    i.btwHerzien = 1;
    return wasKor;
  }
  let wasKor = false;
  if (!ins.btwHerzien) {
    const docs = opslag.lees('beck-documenten', {}), concept = opslag.lees('beck-concept', null);
    wasKor = herzieBtw(ins, [...Object.values(docs), concept]);
    opslag.schrijf('beck-instellingen', ins); opslag.schrijf('beck-documenten', docs);
    if (concept) opslag.schrijf('beck-concept', concept);
    if (wasKor) setTimeout(() => alert('De KOR (geen btw) geldt pas als de Belastingdienst je deelname schriftelijk heeft bevestigd. '
      + 'Daarom komt er op nieuwe offertes en facturen nu 21% btw bovenop je bedragen. Concepten houden hun bedragen, met de btw inbegrepen; verstuurde documenten blijven zoals ze zijn. '
      + 'Heb je die bevestiging, kies dan KOR bij Mijn gegevens & tarieven.'), 300);
  }
  // Sinds 14 november 2026 is €45 per uur exclusief btw: 21% komt erbovenop. Eén keer omzetten, ook bij het terugzetten
  // van een oudere back-up: de instelling 'incl' wordt '21'. Bestaande documenten en concepten houden hun bedragen
  // (zonder eigen tarieven krijgen ze die van dit moment, met btw inbegrepen). De nieuwe keuze geldt voor nieuwe documenten.
  function btwErbovenop(i, docs) {
    const wasIncl = i.btw === 'incl';
    if (wasIncl) {
      const vast = Object.fromEntries(TARIEF.map(k => [k, i[k]]));
      docs.forEach(d => { if (d && !d.tarief) d.tarief = { ...vast }; });
      i.btw = '21';
    }
    i.btwExcl = 1;
    return wasIncl;
  }
  if (!ins.btwExcl) {
    const docs = opslag.lees('beck-documenten', {}), concept = opslag.lees('beck-concept', null);
    const wasIncl = btwErbovenop(ins, [...Object.values(docs), concept]);
    opslag.schrijf('beck-instellingen', ins); opslag.schrijf('beck-documenten', docs);
    if (concept) opslag.schrijf('beck-concept', concept);
    if (wasIncl && !wasKor) setTimeout(() => alert('Je tarieven zijn vanaf nu exclusief btw: op nieuwe offertes en facturen komt 21% btw bovenop de bedragen. '
      + 'Bestaande documenten en concepten houden hun bedragen, met de btw inbegrepen.'), 300);
  }
  $$('[data-set]').forEach(el => {
    el.value = ins[el.dataset.set];
    el.addEventListener('input', () => {
      ins[el.dataset.set] = el.type === 'number' ? +el.value : el.value;
      opslag.schrijf('beck-instellingen', ins);
      // Steeds opnieuw vanaf het document zelf: heen en terug wisselen verandert het dan niet
      if (el.dataset.set === 'btw' && $('#status').value === 'concept') { tarief = tariefBron && { ...tariefBron }; btwVoorNieuw(); }
      teken();
    });
  });

  /* ================= Hulpjes ================= */
  const euro = n => (n < -0.004 ? '− € ' : '€ ') + (Math.round(Math.abs(n) * 100) / 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const isoVan = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const vandaag = () => isoVan(new Date());
  const plusDagen = (iso, n) => { const d = new Date(iso + 'T00:00'); d.setDate(d.getDate() + n); return isoVan(d); };
  const lang = iso => iso ? new Date(iso + 'T00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const getal = n => n.toLocaleString('nl-NL', { maximumFractionDigits: 2 });

  function uren(van, tot) {
    if (!van || !tot) return 0;
    const [a, b] = van.split(':').map(Number), [c, d] = tot.split(':').map(Number);
    let m = (c * 60 + d) - (a * 60 + b);
    if (m <= 0) m += 24 * 60; // over middernacht
    return Math.round(m / 15) / 4;
  }
  function isSpoed(docDatum, feestDatum) {
    if (!docDatum || !feestDatum) return false;
    const grens = new Date(docDatum + 'T00:00'); grens.setMonth(grens.getMonth() + 1);
    return new Date(feestDatum + 'T00:00') < grens;
  }

  /* ================= Documentstatus ================= */
  const VELDEN = ['nummer', 'datum', 'termijn', 'referentie', 'k-naam', 'k-bedrijf', 'k-adres', 'k-plaats', 'k-email', 'k-tel',
    'f-datum', 'f-soort', 'f-van', 'f-tot', 'f-gasten', 'f-locatie', 'f-cocktails', 'f-km', 'f-glazen', 'korting', 'korting-soort', 'opmerking', 'status'];
  let type = 'offerte', extra = [];
  // Tarieven van het geopende document (vastgelegd bij opslaan); null = actuele instellingen.
  // tariefBron: dezelfde, zoals geopend, gemaakt of opgeslagen (vóór een btw-omzetting)
  let tarief = null, tariefBron = null;
  // De KOR geldt vanaf 1 januari 2027: een feest vanaf die datum krijgt geen btw, wat de instelling ook zegt
  const KOR_VANAF = '2027-01-01';
  const tarievenVan = d => {
    const t = d.tarief ? { ...ins, ...d.tarief } : ins;
    return t.btw !== 'kor' && d['f-datum'] && d['f-datum'] >= KOR_VANAF ? { ...t, btw: 'kor', korOud: undefined } : t;
  };
  // Btw per instelling: 'incl' = 21% zit in de bedragen, '21' = 21% komt erbovenop, 'kor' = vrijgesteld (KOR)
  function btwVan(modus, sub) {
    if (modus === 'incl') {
      const totaal = Math.round(sub * 100) / 100, btw = Math.round(totaal * 21 / 121 * 100) / 100;
      return { btw, excl: Math.round((totaal - btw) * 100) / 100, totaal };
    }
    const btw = modus === '21' ? sub * .21 : 0;
    return { btw, excl: sub, totaal: sub + btw };
  }
  // Nieuw document uit een bestaand (bijv. factuur uit een offerte), een concept of een aangepaste offerte: de afgesproken
  // prijzen blijven, maar wel of geen btw (KOR) volgt je huidige instelling. Inbegrepen of bovenop wisselt niet vanzelf.
  const btwVoorNieuw = () => {
    if (!tarief) return;
    if ((tarief.btw === 'kor') !== (ins.btw === 'kor')) tarief = { ...tarief, btw: ins.btw };
    delete tarief.korOud;
  };

  const alleDocs = () => opslag.lees('beck-documenten', {});
  const prefix = t => (t === 'offerte' ? 'O' : 'F') + '-' + new Date().getFullYear() + '-';
  // Hoogste nummer dat ooit verstuurd is: komt na verwijderen niet opnieuw terug (concepten tellen niet mee)
  function telNummer(n, status) {
    const m = /^(.*-)(\d+)$/.exec(n || '');
    if (!m || !status || status === 'concept') return;
    const tellers = opslag.lees('beck-tellers', {});
    if ((tellers[m[1]] || 0) >= +m[2]) return;
    tellers[m[1]] = +m[2]; opslag.schrijf('beck-tellers', tellers);
  }
  function volgendNummer(t) {
    const p = prefix(t);
    const max = Object.keys(alleDocs()).filter(n => n.startsWith(p)).map(n => +n.slice(p.length) || 0).reduce((a, b) => Math.max(a, b), 0);
    return p + String(Math.max(max, opslag.lees('beck-tellers', {})[p] || 0) + 1).padStart(3, '0');
  }

  function leesForm() {
    const d = { type, extra: extra.map(r => ({ ...r })), spoedAuto: $('#spoed-auto').checked, spoedHand: $('#spoed-hand').checked, fruitpers: $('#f-fruitpers').checked };
    VELDEN.forEach(id => { d[id] = $('#' + id).value; });
    d.bl = blLees();
    if (tarief) d.tarief = { ...tarief };
    return d;
  }
  function vulForm(d) {
    tarief = d.tarief ? { ...d.tarief } : null;
    tariefBron = tarief && { ...tarief };
    if (!d.status || d.status === 'concept') btwVoorNieuw();
    zetType(d.type, false);
    VELDEN.forEach(id => { if (d[id] !== undefined) $('#' + id).value = d[id]; });
    $('#spoed-auto').checked = d.spoedAuto !== false;
    $('#spoed-hand').checked = !!d.spoedHand;
    $('#f-fruitpers').checked = !!d.fruitpers;
    if (!d['f-cocktails']) $('#f-cocktails').value = '3';
    if (!d['korting-soort']) $('#korting-soort').value = '%';
    if (!d.status) $('#status').value = 'concept';
    blZet(d.bl);
    extra = (d.extra || []).map(r => ({ ...r }));
    tekenExtra(); teken();
  }
  function nieuw(t = type) {
    tarief = tariefBron = null;
    VELDEN.forEach(id => { $('#' + id).value = ''; });
    $('#f-van').value = '20:00'; $('#f-tot').value = '00:00'; $('#f-soort').selectedIndex = 0;
    $('#spoed-auto').checked = true; $('#spoed-hand').checked = false;
    $('#f-fruitpers').checked = false; $('#f-cocktails').value = '3'; $('#korting-soort').value = '%';
    blZet(null); toonLijst(false);
    extra = []; tekenExtra();
    zetType(t, true);
    if (t !== 'offerte') $('#spoed-auto').checked = false; // spoed hoort bij het boekmoment (offerte), niet bij de factuurdatum
    $('#opgeslagen').value = '';
    teken();
  }
  // Van offerte naar factuur: spoed overnemen zoals die op de offerte stond
  function spoedVastzetten() {
    const d = leesForm();
    const sp = d.spoedAuto ? isSpoed(d.datum, d['f-datum']) : d.spoedHand;
    return () => { $('#spoed-auto').checked = false; $('#spoed-hand').checked = sp; };
  }

  const STATUS = {
    offerte: { concept: 'Concept', verstuurd: 'Verstuurd', akkoord: 'Akkoord', afgewezen: 'Afgewezen' },
    factuur: { concept: 'Concept', verstuurd: 'Verstuurd', betaald: 'Betaald' }
  };
  function zetType(t, nieuwNummer) {
    type = t;
    $$('.seg button').forEach(b => { b.classList.toggle('is-on', b.dataset.type === t); b.setAttribute('aria-pressed', b.dataset.type === t); });
    $('#lbl-termijn').firstChild.textContent = t === 'offerte' ? 'Geldig (dagen)' : 'Betaaltermijn (dagen)';
    $('#lbl-ref').hidden = t === 'offerte';
    $('#kopieer-akkoord').hidden = t !== 'offerte';
    $('#herinner').hidden = t === 'offerte';
    const huidig = $('#status').value;
    $('#status').innerHTML = Object.entries(STATUS[t === 'offerte' ? 'offerte' : 'factuur']).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('#status').value = STATUS[t === 'offerte' ? 'offerte' : 'factuur'][huidig] ? huidig : 'concept';
    if (nieuwNummer) {
      $('#status').value = 'concept';
      $('#nummer').value = volgendNummer(t);
      $('#datum').value = vandaag();
      $('#termijn').value = t === 'offerte' ? 14 : ins.betaal;
    }
  }

  /* ================= Extra regels ================= */
  function tekenExtra() {
    $('#extra').innerHTML = extra.map((r, i) => `
      <div class="extra-row" data-i="${i}">
        <input data-k="oms" placeholder="Omschrijving" value="${esc(r.oms)}">
        <input data-k="aantal" type="number" step="0.5" placeholder="1" value="${esc(r.aantal)}">
        <input data-k="prijs" type="number" step="0.01" placeholder="€" value="${esc(r.prijs)}">
        <button type="button" aria-label="Regel verwijderen">×</button>
      </div>`).join('');
  }
  $('#extra').addEventListener('input', e => {
    const rij = e.target.closest('.extra-row'); if (!rij) return;
    extra[+rij.dataset.i][e.target.dataset.k] = e.target.value; teken();
  });
  $('#extra').addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') return;
    extra.splice(+e.target.closest('.extra-row').dataset.i, 1); tekenExtra();
    if (type === 'offerte') btwVoorNieuw();
    teken();
  });
  $('#extra-plus').addEventListener('click', () => { extra.push({ oms: '', aantal: '1', prijs: '' }); tekenExtra(); teken(); });

  /* ================= Berekening ================= */
  function bereken(d) {
    const ins = tarievenVan(d); // tarieven van het document zelf, anders de instellingen
    const u = uren(d['f-van'], d['f-tot']);
    const fp = d.fruitpers;
    const uurprijs = Math.round(ins.uur * (fp ? 1 + ins.fruitpers / 100 : 1) * 100) / 100;
    const n = +d['f-cocktails'] || 3;
    const regels = [
      { oms: 'Bartender', sub: `${d['f-van'] || '?'} – ${d['f-tot'] || '?'}${fp ? ' · incl. fruitpers en vers geperste sappen' : ''}`, aantal: u, eenheid: 'uur', prijs: uurprijs },
      { oms: 'Voorbereiding', sub: 'Afstemmen inkopen, siropen en garnituren, opbouwen', aantal: ins.prep, eenheid: 'uur', prijs: uurprijs },
      { oms: 'Cocktailmenu & gebruik materialen', sub: `Kaart met ${n} ${n === 1 ? 'cocktail' : 'cocktails'}, boodschappenlijst en bartools${fp ? ', fruitpers' : ''}`, aantal: 1, eenheid: '', prijs: fp ? ins.menuFp : ins.menu }
    ];
    if (+d['f-km'] > 0) regels.push({ oms: 'Reiskosten', sub: 'Heen en terug', aantal: +d['f-km'], eenheid: 'km', prijs: ins.km });
    if (+d['f-glazen'] > 0) regels.push({ oms: 'Glazen', sub: 'Geregeld via Beck on the Rocks', aantal: +d['f-glazen'], eenheid: 'st.', prijs: ins.glas });
    d.extra.filter(r => r.oms || +r.prijs).forEach(r => regels.push({ oms: r.oms || 'Overig', aantal: +r.aantal || 1, eenheid: '', prijs: +r.prijs || 0 }));
    regels.forEach(r => { r.bedrag = r.aantal * r.prijs; });
    const spoed = d.spoedAuto ? isSpoed(d.datum, d['f-datum']) : d.spoedHand;
    let sub = regels.reduce((t, r) => t + r.bedrag, 0);
    if (spoed) {
      const s = sub * ins.spoed / 100;
      regels.push({ oms: `Spoedtoeslag ${ins.spoed}%`, sub: `${getal(ins.spoed)}% over ${euro(sub)}, geboekt binnen 1 maand voor het feest`, aantal: 1, eenheid: '', prijs: s, bedrag: s });
      sub += s;
    }
    // Korting over het totaal (na een eventuele spoedtoeslag)
    const kw = Math.max(0, +String(d.korting || '').replace(',', '.') || 0);
    if (kw > 0 && sub > 0) {
      const pct = d['korting-soort'] !== '€';
      const k = Math.min(sub, pct ? sub * kw / 100 : kw);
      regels.push({ oms: pct ? `Korting ${getal(kw)}%` : 'Korting', sub: pct ? `${getal(kw)}% over ${euro(sub)}` : '', aantal: 1, eenheid: '', prijs: -k, bedrag: -k });
      sub -= k;
    }
    if (d.type === 'annulering') {
      const a = sub * ins.annul / 100;
      return {
        u, spoed, afgesproken: sub,
        regels: [{ oms: `Annuleringskosten ${ins.annul}%`, sub: `Annulering binnen ${ANNUL_DAGEN} dagen voor het feest van ${lang(d['f-datum']) || '…'}. Afgesproken bedrag: ${euro(sub)}`, aantal: 1, eenheid: '', prijs: a, bedrag: a }],
        sub: a
      };
    }
    return { u, spoed, regels, sub };
  }

  /* ================= Reviewcode (QR) ================= */
  // Op de factuur staat de reviewlink als QR-code. De code is in de PDF ook aan te klikken, voor wie de factuur op een
  // scherm leest. Geen geldige link ingevuld, of de QR-bibliotheek niet geladen? Dan alleen de tekst.
  function qrSvg(tekst) {
    if (typeof window.qrcode !== 'function') return '';
    try {
      const qr = window.qrcode(0, 'M'); // 0 = kleinste maat die past
      qr.addData(tekst); qr.make();
      const n = qr.getModuleCount(), rand = 4; // witte rand van 4 blokjes, nodig om te scannen
      let pad = '';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) pad += `M${x + rand} ${y + rand}h1v1h-1z`;
      const m = n + 2 * rand;
      return `<svg viewBox="0 0 ${m} ${m}" role="img" aria-label="QR-code naar de Google-reviewpagina" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${m}v${m}H0z"/><path fill="#1c1a17" d="${pad}"/></svg>`;
    } catch { return ''; }
  }
  function reviewBlok(link) {
    const url = /^https?:\/\/\S+$/i.test((link || '').trim()) ? link.trim() : '';
    const svg = url && qrSvg(url);
    if (!svg) return '<ul><li>Bedankt voor de fijne samenwerking. Een review stel ik enorm op prijs!</li></ul>';
    return `<div class="doc__review">
          <a href="${esc(url)}" target="_blank" rel="noopener">${svg}</a>
          <p>Bedankt voor de fijne samenwerking. Een review stel ik enorm op prijs!<br><strong>Scan de code met je telefoon, of klik erop.</strong></p>
        </div>`;
  }

  /* ================= Tekenen ================= */
  function teken() {
    const d = leesForm(), t = tarievenVan(d);
    $('#fp-uitleg').textContent = `uurtarief +${getal(t.fruitpers)}%, menu vanaf €${getal(t.menuFp)}`;
    const b = bereken(d);
    const btw = t.btw === '21' || t.btw === 'incl';
    const { btw: btwBedrag, excl, totaal } = btwVan(t.btw, b.sub);
    const mt = $('#m-totaal'); if (mt) mt.textContent = 'Totaal ' + euro(totaal); // alleen zichtbaar op mobiel
    snelTeken(d, b, totaal);
    const factuur = type !== 'offerte';
    const termijn = +d.termijn || (factuur ? t.betaal : 14);
    const tot = d.datum ? plusDagen(d.datum, termijn) : '';
    $('#lbl-spoed-hand').hidden = d.spoedAuto;
    $('#naar-factuur').hidden = type !== 'offerte';
    $('[data-show=btw21]').hidden = !btw && ins.btw !== '21' && ins.btw !== 'incl';

    // Afzender
    $('#d-me').innerHTML = [ins.naam, ins.contact, ins.adres, ins.plaats, ins.tel, ins.email, ins.web].filter(Boolean).map(esc).join('<br>');

    // Titel + meta
    $('#d-titel').textContent = type === 'offerte' ? 'Offerte' : type === 'annulering' ? 'Factuur · annulering' : 'Factuur';
    const meta = [
      [type === 'offerte' ? 'Offertenummer' : 'Factuurnummer', d.nummer],
      [type === 'offerte' ? 'Offertedatum' : 'Factuurdatum', lang(d.datum)],
      [type === 'offerte' ? 'Geldig tot' : 'Vervaldatum', lang(tot)]
    ];
    if (factuur && d.referentie) meta.push(['Referentie', d.referentie]);
    $('#d-meta').innerHTML = meta.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v) || '<span class="leeg">…</span>'}</dd>`).join('');

    // Klant + feest
    const klant = [d['k-bedrijf'], d['k-bedrijf'] && d['k-naam'] ? 't.a.v. ' + d['k-naam'] : d['k-naam'], d['k-adres'], d['k-plaats'], d['k-email'], d['k-tel']].filter(Boolean);
    $('#d-klant').innerHTML = klant.length ? klant.map(esc).join('<br>') : '<span class="leeg">Gegevens klant</span>';
    $('#d-aan-label').textContent = factuur ? 'Factuur aan' : 'Voor';
    const feest = [
      d['f-soort'] + (d['f-datum'] ? ' op ' + lang(d['f-datum']) : ''),
      d['f-van'] && d['f-tot'] ? `${d['f-van']} – ${d['f-tot']} (${getal(b.u)} uur)` : '',
      +d['f-gasten'] > 0 ? `${d['f-gasten']} gasten` : '',
      d['f-locatie']
    ].filter(Boolean);
    $('#d-feest').innerHTML = feest.map(esc).join('<br>');

    // Regels. Bij 'incl' zijn prijs en bedrag incl. btw; een factuur noemt dan ook de stuksprijs excl. btw (verplicht)
    const incl = t.btw === 'incl';
    if ($('#th-prijs')) { // een oude documenten.html uit de cache heeft deze kopjes niet
      $('#th-prijs').textContent = incl ? 'Prijs incl.' : 'Prijs';
      $('#th-bedrag').textContent = incl ? 'Bedrag incl.' : 'Bedrag';
    }
    // Compactere totalen (zie documenten.css) bij btw (inbegrepen of bovenop) en de KOR-zin van nu; de oude KOR-zin print zoals toen
    $('#d-totaal').classList.toggle('is-strak', btw || (t.btw === 'kor' && !t.korOud));
    $('#d-regels').innerHTML = b.regels.map(r => `
      <tr>
        <td>${esc(r.oms)}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</td>
        <td class="num">${getal(r.aantal)}${r.eenheid ? ' ' + r.eenheid : ''}</td>
        <td class="num">${euro(r.prijs)}${incl && factuur ? `<small>excl. btw ${euro(r.prijs / 1.21)}</small>` : ''}</td>
        <td class="num">${euro(r.bedrag)}</td>
      </tr>`).join('');

    // Totalen
    $('#d-totaal').innerHTML = t.btw === 'incl'
      ? `<div><span>Totaal excl. btw</span><span>${euro(excl)}</span></div>
         <div><span>Btw 21%</span><span>${euro(btwBedrag)}</span></div>
         <div class="tot"><span>Totaal incl. btw</span><span>${euro(totaal)}</span></div>`
      : btw
      ? `<div><span>Totaal excl. btw</span><span>${euro(b.sub)}</span></div>
         <div><span>Btw 21%</span><span>${euro(btwBedrag)}</span></div>
         <div class="tot"><span>Totaal incl. btw</span><span>${euro(totaal)}</span></div>`
      : `<div class="tot"><span>Totaal</span><span>${euro(totaal)}</span></div>`
        + (t.btw === 'kor' ? `<div class="muted"><span>${t.korOud ? 'Geen btw: kleineondernemersregeling (KOR)' : 'Vrijgesteld van btw op grond van de kleineondernemersregeling (KOR)'}</span></div>` : '');

    // Opmerking
    $('#d-opmerking').hidden = !d.opmerking;
    $('#d-opmerking').textContent = d.opmerking;

    // Voorwaarden / betaling
    const iban = ins.iban || '…';
    if (type === 'offerte') {
      // Deze afspraken staan ook in assets/js/akkoord.js: houd beide teksten gelijk
      $('#d-voorwaarden').innerHTML = `
        <h3>Afspraken</h3>
        <ul>
          <li>Je huurt mij in als bartender. Drank, ijs en verse ingrediënten regel je zelf; je ontvangt van mij een boodschappenlijst.</li>
          <li>Je zorgt voor een werkplek: een stevige tafel of bar, met een gootsteen met stromend water in de buurt.</li>
          <li>Geen aanbetaling. Na het feest ontvang je een factuur met een betaaltermijn van ${t.betaal} dagen.</li>
          <li>Boeken binnen 1 maand voor het feest geldt als spoedboeking: +${t.spoed}% over alle kosten.</li>
          <li>Annuleren kan kosteloos tot ${ANNUL_DAGEN} dagen voor het feest. Daarna reken ik ${t.annul}% van het afgesproken bedrag.</li>
          <li>Loopt het feest uit? Elk extra (half) uur reken ik tegen het uurtarief, in overleg op de avond zelf.</li>
          <li>Ben ik door ziekte of overmacht verhinderd, dan zoek ik een vervangende bartender of krijg je je geld terug.</li>
          <li>Bij een buitenfeest zorg jij voor een overdekte plek voor de bar.</li>
          <li>Deze offerte is geldig tot ${lang(tot) || '…'}. Akkoord? Stuur hem getekend terug of laat het me weten per mail, dan staat je datum vast.</li>
        </ul>
        <p class="slot">Ik kijk ernaar uit om op jullie feest achter de bar te staan. Vragen? Mail me gerust.</p>
        <div class="akkoord">
          <h3>Voor akkoord</h3>
          <p class="akkoord__zin">Met mijn handtekening ga ik akkoord met deze offerte, de afspraken hierboven en de algemene voorwaarden op <a href="https://beckontherocks.nl/voorwaarden/">beckontherocks.nl/voorwaarden</a>.</p>
          <div class="akkoord__lijnen"><span>Naam</span><span>Datum</span><span>Handtekening</span></div>
        </div>`;
    } else {
      $('#d-voorwaarden').innerHTML = `
        <p class="pay">Graag het totaalbedrag van <strong>${euro(totaal)}</strong> vóór <strong>${lang(tot) || '…'}</strong> overmaken op
        <strong>${esc(iban)}</strong> t.n.v. ${esc(ins.naam)}, onder vermelding van factuurnummer <strong>${esc(d.nummer)}</strong>.</p>
        <h3>Bedankt!</h3>
        ${type === 'annulering' ? '<ul><li>Jammer dat het feest niet doorgaat. Hopelijk tot een volgende keer!</li></ul>' : reviewBlok(ins.review)}`;
    }

    // Voet
    $('#d-foot').innerHTML = [
      ins.kvk && 'KvK ' + esc(ins.kvk),
      btw ? (ins.btwnr && 'Btw ' + esc(ins.btwnr)) : t.btw === 'kor' && 'KOR: vrijgesteld van btw',
      ins.iban && 'IBAN ' + esc(ins.iban)
    ].filter(Boolean).map(s => `<span>${s}</span>`).join('');

    // Past het niet op één A4? Dan compacter zetten (verhouding is onafhankelijk van zoom)
    const paper = $('#paper');
    paper.classList.remove('is-compact', 'is-krap');
    if (paper.offsetHeight / paper.offsetWidth > 297 / 210 + 0.002) paper.classList.add('is-compact');
    // Valt de voet (KvK, btw-nummer, IBAN) buiten de A4 (de print knipt af op 296 mm)? Dan nog krapper zetten,
    // en past het dan nog niet, een melding. Gemeten op het A4 zoals het geprint wordt: op het scherm kan het
    // verkleind of uitgerekt zijn
    const y = scrollY;
    paper.classList.add('is-meten');
    const voetTeLaag = () => {
      const pr = paper.getBoundingClientRect();
      return pr.width > 0 && ($('#d-foot').getBoundingClientRect().bottom - pr.top) / pr.width * 210 > 296;
    };
    if (paper.classList.contains('is-compact') && voetTeLaag()) paper.classList.add('is-krap');
    // Heel volle factuur? Dan gaan je bedrijfsgegevens voor: zonder QR-code, met alleen de bedankregel
    if (paper.classList.contains('is-krap') && $('.doc__review') && voetTeLaag()) $('.doc__review').outerHTML = reviewBlok('');
    const teLang = voetTeLaag();
    paper.classList.remove('is-meten');
    if (scrollY !== y) scrollTo(scrollX, y);

    // Ontbrekende gegevens: alleen als melding in het bewerkpaneel, niet op het document
    const mist = [
      !ins.kvk && 'KvK-nummer',
      factuur && !ins.iban && 'IBAN',
      factuur && (!ins.adres || !ins.plaats) && 'je adres',
      btw && !ins.btwnr && 'btw-nummer'
    ].filter(Boolean);
    $('#ontbreekt').hidden = !mist.length && !teLang;
    $('#ontbreekt').innerHTML = [
      mist.length && `Nog niet ingevuld: <strong>${mist.join(', ')}</strong>. ${factuur ? 'Dit is verplicht op een factuur. ' : ''}Vul het in onder "Mijn gegevens & tarieven".`,
      teLang && '<strong>Past niet op één A4:</strong> bij printen valt de onderste regel (met je KvK-nummer) weg. Maak de opmerking korter of haal een regel weg.'
    ].filter(Boolean).join(' ');

    blTeken(d, b);

    // Knoppen
    const bestaat = !!alleDocs()[d.nummer];
    $('#wis').hidden = !bestaat;
  }

  /* ================= Opslaan / openen ================= */
  function tekenLijst() {
    const docs = alleDocs();
    const nrs = Object.keys(docs).sort().reverse();
    $('#opgeslagen').innerHTML = '<option value="">Nieuw document</option>' + nrs.map(n => {
      const d = docs[n];
      return `<option value="${esc(n)}">${esc(n)} · ${esc(d['k-naam'] || d['k-bedrijf'] || 'zonder naam')}${d['f-datum'] ? ' · ' + esc(d['f-datum']) : ''}</option>`;
    }).join('');
  }
  function bewaar() {
    const d = leesForm();
    if (!d.nummer) return;
    d.bijgewerkt = new Date().toISOString();
    // Tarieven vastleggen: een later gewijzigd uurtarief verandert dit document niet meer
    if (!d.tarief) d.tarief = Object.fromEntries(TARIEF.map(k => [k, ins[k]]));
    tarief = { ...d.tarief }; tariefBron = { ...tarief };
    const docs = alleDocs();
    if (docs[d.nummer]?.herinnerd) d.herinnerd = docs[d.nummer].herinnerd;
    docs[d.nummer] = d; opslag.schrijf('beck-documenten', docs);
    telNummer(d.nummer, d.status);
    opslag.schrijf('beck-concept', null);
    tekenLijst(); $('#opgeslagen').value = d.nummer;
    toonBackupInfo();
  }

  $('#opgeslagen').addEventListener('change', e => {
    const d = alleDocs()[e.target.value];
    opslag.schrijf('beck-concept', null);
    if (d) vulForm(d); else nieuw();
  });
  $$('.seg button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.type === type) return;
    // Van type wisselen: gegevens blijven staan, nummer/datum worden nieuw
    const ref = $('#nummer').value;
    const vanOfferte = type === 'offerte' && b.dataset.type !== 'offerte';
    const zetSpoed = spoedVastzetten();
    zetType(b.dataset.type, true);
    btwVoorNieuw();
    if (vanOfferte) zetSpoed();
    if (b.dataset.type !== 'offerte' && ref && !$('#referentie').value) $('#referentie').value = ref;
    $('#opgeslagen').value = '';
    teken();
  }));
  $('#naar-factuur').addEventListener('click', () => {
    bewaar();
    const ref = $('#nummer').value;
    const zetSpoed = spoedVastzetten();
    zetType('factuur', true);
    btwVoorNieuw();
    zetSpoed();
    $('#referentie').value = ref;
    $('#opgeslagen').value = '';
    teken();
  });
  // Bestandsnaam van de PDF = paginatitel tijdens het printen, bijv. "Offerte O-2026-001 Jarno Klein"
  function pdfNaam() {
    const d = leesForm();
    const soort = lijstZichtbaar ? 'Boodschappenlijst' : type === 'offerte' ? 'Offerte' : type === 'annulering' ? 'Factuur annulering' : 'Factuur';
    const klant = (d['k-bedrijf'] || d['k-naam'] || '').trim();
    return [soort, d.nummer, klant].filter(Boolean).join(' ').replace(/[\\/:*?"<>|#%&]+/g, '').replace(/\s+/g, ' ').slice(0, 80);
  }
  const titelOrigineel = document.title;
  addEventListener('beforeprint', () => { document.title = pdfNaam(); });
  addEventListener('afterprint', () => { document.title = titelOrigineel; });
  $('#print').addEventListener('click', () => {
    bewaar(); teken();
    document.title = pdfNaam();
    window.print(); // titel gaat terug via 'afterprint'
  });
  $('#nieuw').addEventListener('click', () => { opslag.schrijf('beck-concept', null); nieuw(); });
  $('#status').addEventListener('change', () => { if (alleDocs()[$('#nummer').value]) bewaar(); });
  $('#wis').addEventListener('click', () => {
    const n = $('#nummer').value;
    const st = alleDocs()[n]?.status;
    if (!confirm(st && st !== 'concept'
      ? `Document ${n} heeft status ${STATUS[type === 'offerte' ? 'offerte' : 'factuur'][st] || st}. Verwijderen? Het nummer ${n} wordt daarna niet opnieuw gebruikt.`
      : `Document ${n} verwijderen?`)) return;
    telNummer(n, st); // ook documenten die vóór de teller al verstuurd waren
    const docs = alleDocs(); delete docs[n]; opslag.schrijf('beck-documenten', docs);
    opslag.schrijf('beck-concept', null);
    tekenLijst(); nieuw();
  });
  // Concept bewaren bij elke wijziging: na herladen van de pagina komt het terug (zie Start)
  const bewaarConcept = () => opslag.schrijf('beck-concept', leesForm());
  // Een offerte aanpassen maakt er een nieuwe versie van: die volgt je huidige btw-keuze (zie btwVoorNieuw).
  // Alleen velden van het document zelf; status, boodschappenlijst en instellingen niet.
  $('.editor').addEventListener('input', e => {
    const el = e.target;
    if (type === 'offerte' && (el.closest('#extra') || ['f-fruitpers', 'spoed-auto', 'spoed-hand'].includes(el.id)
      || (VELDEN.includes(el.id) && el.id !== 'status'))) btwVoorNieuw();
  }, true);
  $('.editor').addEventListener('input', e => {
    if (e.target.dataset.set || e.target.closest('.slim')) return;
    if (!e.target.closest('#extra')) teken();
    bewaarConcept();
  });
  $('.editor').addEventListener('change', e => { if (e.target.type === 'checkbox') { teken(); if (!e.target.closest('.slim')) bewaarConcept(); } });

  /* ================= Bedragen, versturen en online akkoord ================= */
  function cijfers(d) {
    const b = bereken(d), t = tarievenVan(d);
    const { btw, totaal } = btwVan(t.btw, b.sub);
    const termijn = +d.termijn || (d.type !== 'offerte' ? t.betaal : 14);
    return { b, btw, totaal, verval: d.datum ? plusDagen(d.datum, termijn) : '' };
  }
  const voornaam = d => (d['k-naam'] || '').trim().split(/\s+/)[0] || '';

  // Offerte als compacte link: alles wat de klant moet zien zit in de link zelf
  const b64 = str => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  // Controlecode: HMAC-SHA256 met een geheime sleutel die alleen in jouw generator (en back-up) staat.
  // Past een klant iets aan in de link, dan klopt de code niet meer; de controleerlink in de akkoordmail laat dat zien.
  function akkoordSleutel() {
    if (!ins.akkoordSleutel) {
      ins.akkoordSleutel = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
      opslag.schrijf('beck-instellingen', ins);
    }
    return ins.akkoordSleutel;
  }
  async function onderteken(tekst) {
    const sleutel = await crypto.subtle.importKey('raw', new TextEncoder().encode(akkoordSleutel()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', sleutel, new TextEncoder().encode(tekst)));
    return [...sig.slice(0, 8)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  async function akkoordLink(d) {
    const c = cijfers(d), t = tarievenVan(d);
    const data = {
      v: 1, n: d.nummer, dt: d.datum, gt: c.verval, k: d['k-naam'], bd: d['k-bedrijf'], s: d['f-soort'], fd: d['f-datum'],
      t: d['f-van'] && d['f-tot'] ? `${d['f-van']} – ${d['f-tot']}` : '', u: c.b.u, g: d['f-gasten'], l: d['f-locatie'],
      r: c.b.regels.map(r => [r.oms, r.sub || '', `${getal(r.aantal)}${r.eenheid ? ' ' + r.eenheid : ''}`, Math.round(r.bedrag * 100) / 100]),
      sub: Math.round(c.b.sub * 100) / 100, btw: Math.round(c.btw * 100) / 100, tot: Math.round(c.totaal * 100) / 100,
      kor: t.btw === 'kor', bi: t.korOud ? undefined : t.btw === 'incl', sp: t.spoed, an: t.annul, ad: ANNUL_DAGEN, bt: t.betaal, o: d.opmerking || ''
    };
    const basis = location.href.replace(/[?#].*$/, '').replace(/documenten\.html$/, '');
    const o = b64(JSON.stringify(data));
    return `${basis}akkoord.html?o=${o}&s=${await onderteken(o)}`;
  }

  // Geopend via de controleerlink uit een akkoordmail: klopt de offerte nog met wat jij hebt verstuurd?
  async function controleerAkkoord(o, s) {
    let data;
    try {
      const b = atob(o.replace(/-/g, '+').replace(/_/g, '/'));
      data = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
    } catch { alert('Deze controlelink is beschadigd of niet volledig gekopieerd.'); return; }
    // Zonder controlecode is een link nooit te vertrouwen: alle links zijn sinds 23 oktober 2026 ondertekend
    const echt = !!s && s === await onderteken(o);
    // Een concept volgt bij openen je btw-keuze (zie vulForm). Is die keuze daarna gewijzigd, dan telt wat de klant zag
    // (alleen bij een echte link). Een link van vóór 10 november (zonder bi) toonde de KOR-zin van toen.
    const d0 = alleDocs()[data.n];
    const doc = echt && d0 && d0.tarief && (!d0.status || d0.status === 'concept') && (d0.tarief.btw === 'kor') !== !!data.kor
      ? { ...d0, tarief: { ...d0.tarief, btw: data.kor ? 'kor' : data.bi ? 'incl' : '21', korOud: data.kor && !('bi' in data) ? 1 : undefined } } : d0;
    const nu = doc ? cijfers(doc).totaal : null;
    const verschilt = nu != null && Math.abs(nu - data.tot) > 0.01;
    if (!echt) {
      alert(`✗ LET OP: deze akkoordlink is aangepast, of niet met jouw generator gemaakt.\n\nBedrag in de link: ${euro(data.tot)}`
        + (nu != null ? `\nJouw offerte ${data.n}: ${euro(nu)}` : '') + '\n\nNeem contact op met de klant voordat je de datum bevestigt.');
    } else {
      const tekst = `✓ Offerte ${data.n} is ongewijzigd: ${euro(data.tot)} voor ${data.k || 'de klant'}.`
        + (verschilt ? `\n\nLet op: je hebt de offerte daarna nog aangepast (nu ${euro(nu)}). De klant gaf akkoord op ${euro(data.tot)}.` : '');
      if (doc && doc.status !== 'akkoord' && confirm(tekst + '\n\nStatus van deze offerte op Akkoord zetten?')) {
        const docs = alleDocs(); docs[data.n] = { ...doc, status: 'akkoord' }; opslag.schrijf('beck-documenten', docs);
        telNummer(data.n, 'akkoord');
      } else if (!doc || doc.status === 'akkoord') alert(tekst);
    }
    const bijgewerkt = alleDocs()[data.n];
    if (bijgewerkt) { vulForm(bijgewerkt); $('#opgeslagen').value = data.n; }
  }

  async function bericht(d) {
    const c = cijfers(d), vn = voornaam(d);
    const feest = `${(d['f-soort'] || 'feest').toLowerCase()}${d['f-datum'] ? ' op ' + lang(d['f-datum']) : ''}`;
    const groet = `\n\nGroet,\n${ins.contact || ''}\n${ins.naam}${ins.web ? '\n' + ins.web : ''}`;
    if (d.type === 'offerte') {
      return {
        onderwerp: `Offerte ${d.nummer} · ${ins.naam}`,
        tekst: `Hoi${vn ? ' ' + vn : ''},\n\nBedankt voor je aanvraag! Hierbij mijn offerte ${d.nummer} voor je ${feest}: ${euro(c.totaal)}. De offerte stuur ik als PDF mee.`
          + `\n\nAkkoord? Dat kun je hier direct online aangeven (ook als je nog iets wilt toevoegen):\n${await akkoordLink(d)}`
          + `\n\nDe offerte is geldig tot ${lang(c.verval)}. Heb je vragen, laat het gerust weten.` + groet
      };
    }
    const annul = d.type === 'annulering';
    return {
      onderwerp: `Factuur ${d.nummer} · ${ins.naam}`,
      tekst: `Hoi${vn ? ' ' + vn : ''},\n\n${annul ? 'Hierbij de factuur voor de annuleringskosten van je ' + feest : 'Bedankt voor het fijne feest! Hierbij de factuur voor je ' + feest}: ${euro(c.totaal)}. De factuur stuur ik als PDF mee.`
        + `\n\nGraag overmaken vóór ${lang(c.verval)}${ins.iban ? ' op ' + ins.iban + ' t.n.v. ' + ins.naam : ''}, onder vermelding van ${d.nummer}.`
        + (!annul && ins.review ? `\n\nWas je tevreden? Een review stel ik enorm op prijs: ${ins.review}` : '') + groet
    };
  }
  // Betaalherinnering: klaar vanaf de vervaldatum (factuurdatum + betaaltermijn, standaard 14 dagen)
  function herinnering(d) {
    const c = cijfers(d), vn = voornaam(d);
    const feest = `${(d['f-soort'] || 'feest').toLowerCase()}${d['f-datum'] ? ' op ' + lang(d['f-datum']) : ''}`;
    return {
      onderwerp: `Herinnering factuur ${d.nummer} · ${ins.naam}`,
      tekst: `Hoi${vn ? ' ' + vn : ''},\n\nEven een vriendelijke herinnering: de betaaltermijn van factuur ${d.nummer} (${euro(c.totaal)}) voor je ${feest} liep tot ${lang(c.verval)}. Waarschijnlijk is het je even ontschoten.`
        + `\n\nWil je het bedrag binnen 7 dagen overmaken${ins.iban ? ' op ' + ins.iban + ' t.n.v. ' + ins.naam : ''}, onder vermelding van ${d.nummer}? Heb je al betaald, dan kun je dit bericht negeren.`
        + `\n\nDank je wel!\n\nGroet,\n${ins.contact || ''}\n${ins.naam}${ins.web ? '\n' + ins.web : ''}`
    };
  }
  const herinnerNodig = (d, c) => d.type !== 'offerte' && d.status === 'verstuurd' && c.verval && c.verval <= vandaag();
  function stuurHerinnering(d, via) {
    const m = herinnering(d);
    if (via === 'wa') open(`https://wa.me/${telIntl(d['k-tel'])}?text=${encodeURIComponent(m.tekst)}`, '_blank', 'noopener');
    else location.href = `mailto:${encodeURIComponent(d['k-email'] || '')}?subject=${encodeURIComponent(m.onderwerp)}&body=${encodeURIComponent(m.tekst)}`;
    const docs = alleDocs();
    if (docs[d.nummer]) { docs[d.nummer].herinnerd = vandaag(); opslag.schrijf('beck-documenten', docs); }
  }
  // Afspraak in Google Agenda op de vervaldatum, met een link die deze factuur in de generator opent
  function agendaLink(d) {
    const c = cijfers(d);
    const dag = (c.verval || vandaag()).replace(/-/g, '');
    const basis = location.href.replace(/[?#].*$/, '');
    const details = `Is factuur ${d.nummer} (${euro(c.totaal)}) van ${d['k-bedrijf'] || d['k-naam'] || 'de klant'} nog niet betaald? Stuur de herinnering met één klik:\n${basis}?herinner=${encodeURIComponent(d.nummer)}`;
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      + `&text=${encodeURIComponent(`Betaling checken: ${d.nummer} ${d['k-naam'] || ''}`.trim())}`
      + `&dates=${dag}T090000/${dag}T091500&details=${encodeURIComponent(details)}`;
  }
  function markeerVerstuurd() {
    if ($('#status').value === 'concept') $('#status').value = 'verstuurd';
    bewaar(); teken();
    if (type !== 'offerte') $('#verstuur-tip').textContent = `Verstuurd ✓ Zet hieronder meteen de betaalherinnering voor ${lang(cijfers(leesForm()).verval)} in je agenda.`;
  }
  const telIntl = t => { let n = String(t || '').replace(/[^\d+]/g, ''); if (n.startsWith('+')) n = n.slice(1); else if (n.startsWith('00')) n = n.slice(2); else if (n.startsWith('0')) n = '31' + n.slice(1); return n.length >= 10 ? n : ''; };
  $('#stuur-wa').addEventListener('click', async () => {
    const d = leesForm(), m = await bericht(d), nr = telIntl(d['k-tel']);
    open(`https://wa.me/${nr}?text=${encodeURIComponent(m.tekst)}`, '_blank', 'noopener');
    markeerVerstuurd();
  });
  $('#stuur-mail').addEventListener('click', async () => {
    const d = leesForm(), m = await bericht(d);
    // In de admin staat de generator in een frame: de mail dan via het hoofdvenster openen
    (window.top || window).location.href = `mailto:${encodeURIComponent(d['k-email'] || '')}?subject=${encodeURIComponent(m.onderwerp)}&body=${encodeURIComponent(m.tekst)}`;
    markeerVerstuurd();
  });
  $('#herinner-agenda').addEventListener('click', () => {
    const d = leesForm();
    if (!d.datum) { alert('Vul eerst de factuurdatum in.'); return; }
    open(agendaLink(d), '_blank', 'noopener');
  });
  $('#herinner-wa').addEventListener('click', () => { bewaar(); stuurHerinnering(leesForm(), 'wa'); });
  $('#herinner-mail').addEventListener('click', () => { bewaar(); stuurHerinnering(leesForm(), 'mail'); });
  $('#kopieer-akkoord').addEventListener('click', async () => {
    const link = await akkoordLink(leesForm());
    try { await navigator.clipboard.writeText(link); $('#verstuur-tip').textContent = 'Akkoordlink gekopieerd ✓ Plak hem in je bericht aan de klant.'; }
    catch { prompt('Kopieer deze link:', link); }
  });

  /* ================= Boodschappenlijst ================= */
  const R = window.BeckRecepten;
  let lijstZichtbaar = false;
  $('#bl-cocktails').innerHTML = R.namen.map(n => `<label class="bl__c"><input type="checkbox" value="${esc(n)}"> ${esc(n)}${R.RECEPTEN[n].bron === 'eigen' ? ' <small>mocktail</small>' : ''}</label>`).join('');
  function blLees() {
    return {
      cocktails: $$('#bl-cocktails input:checked').map(i => i.value),
      aandeel: +$('#bl-aandeel').value || 0, perUur: +$('#bl-peruur').value || 0,
      marge: +$('#bl-marge').value || 0, totaal: $('#bl-totaal').value
    };
  }
  function blZet(bl) {
    bl = bl || {};
    $$('#bl-cocktails input').forEach(i => { i.checked = (bl.cocktails || []).includes(i.value); });
    $('#bl-aandeel').value = bl.aandeel ?? 75; $('#bl-peruur').value = bl.perUur ?? 1;
    $('#bl-marge').value = bl.marge ?? 10; $('#bl-totaal').value = bl.totaal ?? '';
  }
  function blUitkomst(d, u) {
    const bl = d.bl;
    const auto = R.aantalCocktails({ gasten: d['f-gasten'], uren: u, aandeel: bl.aandeel, perUur: bl.perUur });
    const totaal = bl.totaal !== '' && bl.totaal != null ? Math.max(0, +bl.totaal) : auto;
    return { auto, totaal, ...R.bereken({ cocktails: bl.cocktails, totaal, marge: bl.marge }) };
  }
  function blTeken(d, b) {
    const bl = d.bl, x = blUitkomst(d, b.u);
    $('#bl-totaal').placeholder = x.auto ? `automatisch: ${x.auto}` : 'automatisch';
    $('#bl-som').innerHTML = !bl.cocktails.length ? 'Kies hierboven één of meer cocktails.'
      : !x.totaal ? 'Vul bij <em>Feest</em> het aantal gasten en de tijden in.'
      : `${d['f-gasten'] || 0} gasten × ${bl.aandeel}% × ${getal(b.u)} uur × ${getal(bl.perUur)} = <strong>${x.auto} cocktails</strong>${x.totaal !== x.auto ? ` (aangepast naar ${x.totaal})` : ''}, ${x.perCocktail.map(c => `${c.aantal} ${esc(c.naam)}`).join(', ')}.`;
    // A4
    $('#l-me').innerHTML = $('#d-me').innerHTML;
    const klant = d['k-bedrijf'] || d['k-naam'];
    const meta = [
      ['Voor', klant], ['Feest', [d['f-soort'], d['f-datum'] && lang(d['f-datum'])].filter(Boolean).join(' op ')],
      ['Gasten', d['f-gasten'] ? `${d['f-gasten']} · ${getal(b.u)} uur` : ''], ['Bij offerte', d.nummer]
    ].filter(([, v]) => v);
    $('#l-meta').innerHTML = meta.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    $('#l-cocktails').innerHTML = x.perCocktail.length
      ? `<p>${x.perCocktail.map(c => `<span class="l-c"><strong>${c.aantal}×</strong> ${esc(c.naam)}</span>`).join('')}</p>`
      : '<p class="leeg">Nog geen cocktails gekozen.</p>';
    $('#l-groepen').innerHTML = x.groepen.map(g => `
      <div class="l-groep"><h3>${esc(g.groep)}</h3><ul>${g.regels.map(r => `
        <li><span class="l-vak"></span><span class="l-naam">${esc(r.naam)}<small>${esc(R.nodigTekst(r))}${r.noot ? ' · ' + esc(r.noot) : ''}</small></span><b>${r.stuks} ${esc(r.koop)}</b></li>`).join('')}</ul></div>`).join('');
    $('#l-noot').textContent = x.totaal
      ? `Berekend voor ${x.totaal} cocktails, inclusief ${bl.marge}% marge, op basis van de officiële IBA-recepten (mocktails: eigen recepten). Sterke drank is in hele flessen afgerond, dus er blijft meestal wat over.`
      : '';
    $('#l-foot').innerHTML = $('#d-foot').innerHTML;
  }
  function toonLijst(aan) {
    lijstZichtbaar = aan;
    $('#paper').hidden = aan; $('#lijst-paper').hidden = !aan;
    $('#bl-toon').textContent = aan ? 'Toon offerte/factuur' : 'Toon lijst op A4';
    $('#print').textContent = aan ? 'Opslaan & lijst printen / PDF' : 'Opslaan & printen / PDF';
  }
  $('#bl-toon').addEventListener('click', () => { toonLijst(!lijstZichtbaar); teken(); });
  $('#bl-cocktails').addEventListener('change', () => teken());
  $('#bl-wa').addEventListener('click', () => {
    const d = leesForm(), x = blUitkomst(d, uren(d['f-van'], d['f-tot']));
    if (!x.groepen.length) { alert('Kies eerst cocktails en vul gasten en tijden in.'); return; }
    const tekst = `Boodschappenlijst voor ${(d['f-soort'] || 'je feest').toLowerCase()}${d['f-datum'] ? ' op ' + lang(d['f-datum']) : ''}`
      + `\n(${x.totaal} cocktails: ${x.perCocktail.map(c => `${c.aantal}× ${c.naam}`).join(', ')})\n`
      + x.groepen.map(g => `\n*${g.groep}*\n` + g.regels.map(r => `☐ ${r.stuks} ${r.koop}: ${r.naam}`).join('\n')).join('\n')
      + `\n\nInclusief ${d.bl.marge}% marge. Groet, ${ins.contact || ins.naam}`;
    open(`https://wa.me/${telIntl(d['k-tel'])}?text=${encodeURIComponent(tekst)}`, '_blank', 'noopener');
  });
  $('#bl-opm').addEventListener('click', () => {
    const c = blLees().cocktails; if (!c.length) return;
    const regel = 'Cocktails: ' + c.join(', ');
    const o = $('#opmerking');
    o.value = /^Cocktails?:.*$/m.test(o.value) || /^Gewenste cocktails:.*$/m.test(o.value)
      ? o.value.replace(/^(Gewenste )?[Cc]ocktails?:.*$/m, regel) : (o.value ? o.value + '\n' : '') + regel;
    $('#f-cocktails').value = String(Math.min(5, Math.max(1, c.length)));
    if (type === 'offerte') btwVoorNieuw();
    teken();
  });

  /* ================= Overzicht ================= */
  let ovFilter = 'alle';
  // Een concept volgt bij openen je huidige btw-keuze (zie vulForm): het overzicht rekent net zo
  const alsNu = d => d.tarief && (!d.status || d.status === 'concept') && (d.tarief.btw === 'kor') !== (ins.btw === 'kor')
    ? { ...d, tarief: { ...d.tarief, btw: ins.btw } } : d;
  function overzichtRijen() {
    const nu = vandaag();
    return Object.values(alleDocs()).map(d => {
      const c = cijfers(alsNu(d));
      const st = d.status || 'concept';
      const isFactuur = d.type !== 'offerte';
      const teLaat = isFactuur && st !== 'betaald' && st !== 'concept' && c.verval && c.verval < nu;
      return { d, c, st, isFactuur, teLaat, herinner: herinnerNodig(d, c) };
    }).sort((a, b) => String(b.d.datum).localeCompare(String(a.d.datum)) || String(b.d.nummer).localeCompare(String(a.d.nummer)));
  }
  function tekenOverzicht() {
    const rijen = overzichtRijen(), jaar = String(new Date().getFullYear());
    const som = f => rijen.filter(f).reduce((t, r) => t + r.c.totaal, 0);
    const open_ = som(r => r.isFactuur && r.st !== 'betaald');
    const laat = som(r => r.teLaat);
    const betaald = som(r => r.isFactuur && r.st === 'betaald' && String(r.d.datum).startsWith(jaar));
    const wachtend = rijen.filter(r => !r.isFactuur && r.st === 'verstuurd').length;
    const teHerinneren = rijen.filter(r => r.herinner && !r.d.herinnerd).length;
    $('#ov-cijfers').innerHTML = `
      <div><span>Openstaand</span><strong>${euro(open_)}</strong></div>
      <div class="${laat ? 'is-laat' : ''}"><span>Te laat</span><strong>${euro(laat)}</strong></div>
      <div><span>Betaald ${jaar}</span><strong>${euro(betaald)}</strong></div>
      <div><span>Offertes wachten</span><strong>${wachtend}</strong></div>`
      + (teHerinneren ? `<p class="ov-melding">${teHerinneren === 1 ? '1 factuur is' : teHerinneren + ' facturen zijn'} over de betaaltermijn. Stuur een herinnering met de knoppen hieronder.</p>` : '');
    const zicht = rijen.filter(r => ovFilter === 'alle' || (ovFilter === 'offerte' && !r.isFactuur)
      || (ovFilter === 'open' && r.isFactuur && r.st !== 'betaald') || (ovFilter === 'telaat' && r.teLaat)
      || (ovFilter === 'betaald' && r.st === 'betaald'));
    $('#ov-lijst').innerHTML = zicht.length ? zicht.map(r => {
      const opties = STATUS[r.isFactuur ? 'factuur' : 'offerte'];
      return `<div class="ov-rij${r.teLaat ? ' is-laat' : ''}">
        <button type="button" class="ov-open" data-open="${esc(r.d.nummer)}">
          <strong>${esc(r.d.nummer)}</strong>
          <span>${esc(r.d['k-bedrijf'] || r.d['k-naam'] || 'zonder naam')}</span>
          <small>${r.d['f-datum'] ? 'Feest ' + esc(lang(r.d['f-datum'])) : ''}${r.isFactuur && r.c.verval ? ' · vervalt ' + esc(lang(r.c.verval)) : ''}</small>
        </button>
        <b>${euro(r.c.totaal)}</b>
        <span class="ov-status">${r.teLaat ? '<em>Te laat</em>' : ''}
          <select data-status="${esc(r.d.nummer)}" aria-label="Status ${esc(r.d.nummer)}">${Object.entries(opties).map(([k, v]) => `<option value="${k}"${k === r.st ? ' selected' : ''}>${v}</option>`).join('')}</select>
        </span>
        ${r.herinner ? `<span class="ov-herinner">${r.d.herinnerd ? `<small>Herinnerd op ${esc(lang(r.d.herinnerd))}</small>` : '<small>Herinnering sturen:</small>'}
          <button type="button" data-herinner="${esc(r.d.nummer)}" data-via="wa">WhatsApp</button>
          <button type="button" data-herinner="${esc(r.d.nummer)}" data-via="mail">Mail</button></span>` : ''}
      </div>`;
    }).join('') : '<p class="ov-leeg">Nog geen documenten in deze lijst.</p>';
  }
  $('#open-overzicht').addEventListener('click', () => { tekenOverzicht(); $('#overzicht').showModal(); });
  $('#sluit-overzicht').addEventListener('click', () => $('#overzicht').close());
  $('#overzicht').addEventListener('click', e => { if (e.target.id === 'overzicht') $('#overzicht').close(); });
  $('#ov-filters').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    ovFilter = b.dataset.f; $$('#ov-filters button').forEach(x => x.classList.toggle('is-on', x === b)); tekenOverzicht();
  });
  $('#ov-lijst').addEventListener('change', e => {
    const n = e.target.dataset.status; if (!n) return;
    const docs = alleDocs(); if (!docs[n]) return;
    docs[n].status = e.target.value; opslag.schrijf('beck-documenten', docs);
    telNummer(n, e.target.value);
    if ($('#nummer').value === n) $('#status').value = e.target.value;
    tekenOverzicht();
  });
  $('#ov-lijst').addEventListener('click', e => {
    const h = e.target.closest('[data-herinner]');
    if (h) { const d = alleDocs()[h.dataset.herinner]; if (d) { stuurHerinnering(d, h.dataset.via); tekenOverzicht(); } return; }
    const b = e.target.closest('[data-open]'); if (!b) return;
    const d = alleDocs()[b.dataset.open]; if (!d) return;
    opslag.schrijf('beck-concept', null);
    vulForm(d); $('#opgeslagen').value = d.nummer; $('#overzicht').close();
  });

  /* ================= Back-up ================= */
  function toonBackupInfo() {
    const laatste = opslag.lees('beck-laatste-backup', null);
    const n = Object.keys(alleDocs()).length;
    const dagen = laatste ? Math.floor((Date.now() - new Date(laatste)) / 864e5) : null;
    const oud = n && (dagen === null || dagen > 30);
    $('#backup-info').innerHTML = `${n} ${n === 1 ? 'document' : 'documenten'} opgeslagen. Laatste back-up: <strong>${laatste ? lang(isoVan(new Date(laatste))) : 'nog nooit'}</strong>.`
      + (oud ? ' <span class="backup__let">Tijd voor een nieuwe back-up!</span>' : '');
    $('.backup').classList.toggle('is-oud', !!oud);
  }
  $('#backup-download').addEventListener('click', () => {
    const data = { app: 'beck-documenten', versie: 1, gemaakt: new Date().toISOString(), instellingen: ins, documenten: alleDocs(), tellers: opslag.lees('beck-tellers', {}) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `beck-on-the-rocks-backup-${vandaag()}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    opslag.schrijf('beck-laatste-backup', new Date().toISOString());
    toonBackupInfo();
  });
  $('#backup-terug').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.app !== 'beck-documenten' || typeof data.documenten !== 'object') throw new Error('Dit is geen back-up van de generator.');
      const nieuw_ = Object.keys(data.documenten), bestaand = alleDocs();
      const dubbel = nieuw_.filter(n => bestaand[n]).length;
      if (!confirm(`Back-up van ${lang(isoVan(new Date(data.gemaakt)))} met ${nieuw_.length} documenten terugzetten?`
        + (dubbel ? `\n${dubbel} daarvan bestaan al en worden vervangen door de versie uit de back-up.` : '')
        + '\nJe gegevens & tarieven worden ook teruggezet.')) return;
      // Back-up van vóór 10 november 2026 (toen stond KOR standaard aan): net zo omzetten als bij het openen
      if (data.instellingen && !data.instellingen.btwHerzien) {
        data.instellingen = { ...STANDAARD, ...data.instellingen };
        herzieBtw(data.instellingen, Object.values(data.documenten));
      }
      // Back-up van vóór 14 november 2026 (toen was €45 inclusief btw): net zo omzetten als bij het openen
      if (data.instellingen && !data.instellingen.btwExcl) {
        data.instellingen = { ...STANDAARD, ...data.instellingen };
        btwErbovenop(data.instellingen, Object.values(data.documenten));
      }
      opslag.schrijf('beck-documenten', { ...bestaand, ...data.documenten });
      // Teller per reeks: hoogste van beide, zodat een verwijderd nummer niet terugkomt
      const tellers = opslag.lees('beck-tellers', {});
      Object.entries(data.tellers || {}).forEach(([p, n]) => { tellers[p] = Math.max(tellers[p] || 0, +n || 0); });
      opslag.schrijf('beck-tellers', tellers);
      if (data.instellingen) {
        ins = { ...STANDAARD, ...data.instellingen, btwHerzien: 1, btwExcl: 1 };
        if (ins.review === OUDE_REVIEW) ins.review = STANDAARD.review;
        opslag.schrijf('beck-instellingen', ins);
        $$('[data-set]').forEach(el => { el.value = ins[el.dataset.set] ?? ''; });
      }
      tekenLijst(); toonBackupInfo(); teken();
      alert(`Klaar: ${nieuw_.length} documenten teruggezet.`);
    } catch (err) { alert('Terugzetten mislukt: ' + (err.message || err)); }
  });

  /* ================= Slim invullen ================= */
  const LABELS = {
    'k-naam': 'Naam klant', 'k-bedrijf': 'Bedrijf', 'k-email': 'E-mail', 'k-tel': 'Telefoon', 'k-adres': 'Adres klant',
    'k-plaats': 'Postcode & plaats', 'f-datum': 'Datum feest', 'f-van': 'Begintijd', 'f-tot': 'Eindtijd',
    'f-soort': 'Soort feest', 'f-gasten': 'Aantal gasten', 'f-locatie': 'Locatie', 'f-cocktails': 'Cocktails op de kaart', 'f-fruitpers': 'Fruitpers', 'opmerking': 'Opmerking'
  };
  const status = (tekst, fout) => { const el = $('#slim-status'); el.textContent = tekst; el.classList.toggle('is-fout', !!fout); };

  function toonResultaat(velden) {
    const keys = Object.keys(LABELS).filter(k => velden[k]);
    if (!keys.length) { status('Ik kon geen bruikbare gegevens vinden. Probeer de tekst te plakken of vul het zelf in.', true); $('#slim-result').hidden = true; return; }
    status(`${keys.length} ${keys.length === 1 ? 'gegeven' : 'gegevens'} gevonden. Controleer en neem over.`);
    $('#slim-velden').innerHTML = keys.map(k => {
      const { waarde, bron } = velden[k];
      const type = k === 'f-datum' ? 'date' : (k === 'f-van' || k === 'f-tot') ? 'time' : k === 'f-gasten' ? 'number' : 'text';
      const huidig = $('#' + k).value;
      const invoer = k === 'opmerking'
        ? `<textarea data-k="${k}" rows="2">${esc(waarde)}</textarea>`
        : `<input data-k="${k}" type="${type}" value="${esc(waarde)}">`;
      return `<label class="slim__veld"><input type="checkbox" data-v="${k}" checked>
        <span>${LABELS[k]}${huidig && huidig !== waarde && !['f-van', 'f-tot', 'f-soort', 'f-fruitpers', 'f-cocktails'].includes(k) ? ' (vervangt "' + esc(huidig) + '")' : ''}</span>
        ${invoer}${bron && bron !== waarde ? `<small>uit: "${esc(bron)}"</small>` : ''}</label>`;
    }).join('');
    if (velden.bericht) {
      // Alleen ter info, niet op het document; textContent zodat tekst uit de mail nooit als HTML wordt gelezen
      const p = document.createElement('p');
      p.className = 'slim__bron';
      p.textContent = 'Klant schreef: ' + velden.bericht.waarde;
      $('#slim-velden').append(p);
    }
    $('#slim-result').hidden = false;
  }

  async function analyseerBron(leesTekst) {
    $('#slim-result').hidden = true;
    try {
      const tekst = await leesTekst();
      if (!tekst || !tekst.trim()) throw new Error('Er stond geen leesbare tekst in.');
      status('Analyseren…');
      toonResultaat(BeckAnalyse.analyseer(tekst, { eigen: [ins.email, ins.naam] }));
    } catch (e) { status(e.message || 'Analyseren is mislukt.', true); }
  }
  const verwerkBestand = file => file && analyseerBron(() => BeckAnalyse.leesBestand(file, status));

  $('#bestand').addEventListener('change', e => { verwerkBestand(e.target.files[0]); e.target.value = ''; });
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
  drop.addEventListener('drop', e => { e.preventDefault(); verwerkBestand(e.dataTransfer.files[0]); });
  // Ook ergens in het paneel loslaten of een screenshot plakken (Ctrl/Cmd+V)
  $('.editor').addEventListener('dragover', e => e.preventDefault());
  $('.editor').addEventListener('drop', e => { if (!e.target.closest('#drop')) { e.preventDefault(); verwerkBestand(e.dataTransfer.files[0]); } });
  document.addEventListener('paste', e => {
    const f = [...(e.clipboardData?.files || [])][0];
    if (f) { e.preventDefault(); verwerkBestand(f); }
  });
  $('#plak-go').addEventListener('click', () => analyseerBron(async () => $('#plak').value));

  $('#slim-ok').addEventListener('click', () => {
    $$('#slim-velden [data-v]').forEach(cb => {
      if (!cb.checked) return;
      const k = cb.dataset.v, w = $(`#slim-velden [data-k="${k}"]`).value;
      if (k === 'opmerking' && $('#opmerking').value && !$('#opmerking').value.includes(w)) $('#opmerking').value += '\n' + w;
      else if (k === 'f-fruitpers') $('#f-fruitpers').checked = /^ja/i.test(w);
      else if (k === 'f-soort') { const o = [...$('#f-soort').options].find(o => o.text === w); if (o) $('#f-soort').value = o.value; }
      else $('#' + k).value = w;
    });
    $('#slim-result').hidden = true; $('#plak').value = '';
    status('Overgenomen ✓');
    if (type === 'offerte') btwVoorNieuw();
    teken(); bewaarConcept();
  });
  $('#slim-weg').addEventListener('click', () => { $('#slim-result').hidden = true; status(''); });

  /* ================= App / snelkoppeling ================= */
  const losseApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  $('#app-al').hidden = !losseApp;
  let installPrompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; $('#installeer').hidden = false; });
  $('#installeer').addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null; $('#installeer').hidden = true;
  });
  addEventListener('appinstalled', () => { $('#installeer').hidden = true; $('#app-al').hidden = false; });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    // Alleen deze pagina (en wat ze laadt) loopt via de worker; een oudere registratie voor de hele site gaat eraf.
    // De worker van /kaart/ blijft staan.
    const sw = new URL('sw.js', location.href).href, root = new URL('./', location.href).href;
    navigator.serviceWorker.getRegistrations()
      .then(rs => Promise.all(rs.filter(r => r.scope === root && (r.active || r.waiting || r.installing)?.scriptURL === sw).map(r => r.unregister())))
      .catch(() => {})
      .then(() => navigator.serviceWorker.register('sw.js', { scope: 'documenten.html' }))
      .catch(() => {});
  }

  /* ================= Snel aanpassen ================= */
  // Knoppen voor wat je het vaakst wijzigt. Is het document al verstuurd (of akkoord/betaald), dan blijft dat
  // bewaard en wordt de wijziging een nieuwe versie: offerte O-2026-008 → O-2026-008-2, een factuur krijgt een
  // nieuw factuurnummer met het oude als referentie (een verstuurde factuur wijzig je niet).
  function snelTeken(d, b, totaal) {
    $('#snel-totaal').textContent = euro(totaal);
    $('#snel-uren').innerHTML = d['f-van'] && d['f-tot'] ? `${getal(b.u)} uur<small>${esc(d['f-van'])}–${esc(d['f-tot'])}</small>` : '<small>vul tijden in</small>';
    if (document.activeElement !== $('#snel-km')) $('#snel-km').value = d['f-km'] || '';
  }
  let snelMelding = '';
  function toonSnelInfo() { $('#snel-info').hidden = !snelMelding; $('#snel-info').textContent = snelMelding; }
  function nieuweVersie() {
    const n = $('#nummer').value, docs = alleDocs(), oud = docs[n];
    if (!oud || !oud.status || oud.status === 'concept') return;
    const zetSpoed = spoedVastzetten();  // spoed blijft zoals op het origineel, ook met de nieuwe datum
    let nieuwNr;
    if (type === 'offerte') {
      const basis = n.replace(/^([A-Z]-\d{4}-\d+)-\d+$/, '$1');
      let v = 2; while (docs[`${basis}-${v}`]) v++;
      nieuwNr = `${basis}-${v}`;
    } else {
      nieuwNr = volgendNummer(type);
      $('#referentie').value = n;
    }
    zetSpoed();
    $('#nummer').value = nieuwNr;
    $('#status').value = 'concept';
    $('#datum').value = vandaag();
    $('#opgeslagen').value = '';
    snelMelding = `Nieuwe versie ${nieuwNr}. ${n} blijft bewaard zoals verstuurd. Bewaren gaat met "Opslaan & printen".`;
    toonSnelInfo();
  }
  const zetVeld = (id, waarde) => { const el = $('#' + id); el.value = waarde; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const minuten = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const tijd = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  $('#snel').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.dataset.uur) {
      const van = $('#f-van').value, tot = $('#f-tot').value;
      if (!van || !tot) { $('#f-van').focus(); return; }
      const duur = uren(van, tot) * 60 + +k.dataset.uur;
      if (duur < 30 || duur > 1440) return;
      nieuweVersie(); zetVeld('f-tot', tijd(minuten(van) + duur));
    } else if (k.dataset.km) {
      nieuweVersie(); zetVeld('f-km', String(Math.max(0, (+$('#f-km').value || 0) + +k.dataset.km)));
    } else if (k.id === 'snel-regel') {
      nieuweVersie();
      extra.push({ oms: '', aantal: '1', prijs: '' }); tekenExtra(); teken(); bewaarConcept();
      $('#extra').closest('details').open = true;
      const veld = $$('#extra .extra-row input[data-k="oms"]').pop();
      veld.scrollIntoView({ block: 'center', behavior: 'smooth' }); veld.focus({ preventScroll: true });
    }
  });
  // Direct typen in km of korting: eerst de nieuwe versie, daarna rekent de rest van de editor mee
  $('#snel').addEventListener('input', e => {
    nieuweVersie();
    if (e.target.id === 'snel-km') zetVeld('f-km', e.target.value);
  }, true);
  $('#snel').addEventListener('change', e => { if (e.target.id === 'korting-soort') { nieuweVersie(); teken(); bewaarConcept(); } });
  // Ander document geopend of nieuw begonnen: melding weg
  $('#opgeslagen').addEventListener('change', () => { snelMelding = ''; toonSnelInfo(); });
  $('#nieuw').addEventListener('click', () => { snelMelding = ''; toonSnelInfo(); });

  /* ================= Start ================= */
  // Geopend in de admin (frame)? Dan geen kop met "← Website"-link: de admin heeft al een titel, en de link
  // zou de website in het frame openen
  if (window.top !== window) $('.editor__head').hidden = true;
  tekenLijst();
  toonBackupInfo();
  const startParams = new URLSearchParams(location.search);
  const startType = startParams.get('type');
  const herinnerDoc = alleDocs()[startParams.get('herinner')];
  const aanvraag = /^#aanvraag=([\w-]+)$/.exec(location.hash);
  if (aanvraag) {
    // Geopend via "Offerte klaarzetten" in een aanvraagmail: offerte meteen invullen, jij controleert en verstuurt
    history.replaceState(null, '', location.pathname + location.search);
    nieuw('offerte');
    let tekst = '';
    analyseerBron(async () => {
      let b;
      try { b = atob(aanvraag[1].replace(/-/g, '+').replace(/_/g, '/')); } catch { throw new Error('Deze offertelink is onvolledig. Plak de aanvraagmail hieronder.'); }
      return tekst = new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)));
    }).then(() => {
      if ($('#slim-result').hidden) return;
      // Spoed volgt de aanvraag: alleen aangevinkt als de klant binnen een maand voor het feest boekte
      $('#spoed-auto').checked = false;
      $('#spoed-hand').checked = /^ja/i.test((/^Spoedboeking:\s*(.*)$/im.exec(tekst) || [])[1] || ''); // eerste regel = het formulierveld, niet het bericht
      $('#slim-ok').click();
      status('Ingevuld uit de aanvraag ✓ Controleer de offerte en verstuur hem.');
    });
  } else if (startParams.get('controleer')) {
    nieuw('offerte');
    controleerAkkoord(startParams.get('controleer'), startParams.get('s'));
  } else if (herinnerDoc) {
    // Geopend vanuit de agenda-afspraak: meteen de factuur met de herinnerknoppen
    vulForm(herinnerDoc); $('#opgeslagen').value = herinnerDoc.nummer;
    $('#verstuur-tip').textContent = herinnerDoc.status === 'betaald'
      ? `Factuur ${herinnerDoc.nummer} staat al op betaald. Er hoeft geen herinnering meer uit.`
      : `Is factuur ${herinnerDoc.nummer} nog niet betaald? Stuur hieronder de herinnering. Wel betaald? Zet de status op Betaald.`;
    $('#herinner').scrollIntoView({ block: 'center' });
  } else if (!startType && opslag.lees('beck-concept', null)) {
    // Niet opgeslagen werk van de vorige keer (bijv. tab gesloten na WhatsApp of mail)
    const concept = opslag.lees('beck-concept', null);
    vulForm(concept);
    $('#opgeslagen').value = alleDocs()[concept.nummer] ? concept.nummer : '';
    $('#verstuur-tip').textContent = 'Concept hersteld';
  } else nieuw(['offerte', 'factuur', 'annulering'].includes(startType) ? startType : 'offerte');
})();
