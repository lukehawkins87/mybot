const R = window.RESEARCH; let search = ''; let lastFocus = null;
const $ = s => document.querySelector(s);
const node = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const link = (text, url, cls) => { const a = node('a', text, cls); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
const fmt = n => n == null ? 'Not shown' : new Intl.NumberFormat('en-AU', { notation: n >= 100000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n);
const day = d => new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d + 'T12:00:00'));
const adLib = q => 'https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&q=' + encodeURIComponent(q) + '&search_type=keyword_unordered&media_type=all';
const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
const fitText = { strong: 'STRONG FIT', medium: 'PARTIAL FIT', weak: 'WEAK FIT' };
function openDialog(d) { lastFocus = document.activeElement; d.showModal(); d.querySelector('button')?.focus(); }
function closeDialog(d) { d.close(); lastFocus?.focus(); }

function render() {
  const matches = R.coaches.filter(c => [c.name, c.role, c.fit_note, c.ig, c.core_offer, ...(c.offers || []).map(o => o.name)].join(' ').toLowerCase().includes(search));
  $('#result-count').textContent = `${matches.length} coach${matches.length === 1 ? '' : 'es'}`;
  $('#empty').hidden = matches.length > 0;
  $('#coach-grid').replaceChildren();
  for (const c of matches) {
    const card = node('article', undefined, 'coach-card');
    card.append(node('span', fitText[c.fit], 'fit-tag ' + c.fit));
    const id = node('div', undefined, 'coach-identity');
    id.append(node('div', initials(c.name), 'avatar'));
    const nm = node('div'); nm.append(node('h3', c.name), node('p', c.role, 'coach-role')); id.append(nm);
    card.append(id, node('p', c.fit_note, 'coach-fit'));
    const links = node('div', undefined, 'link-row');
    links.append(link('Instagram', 'https://www.instagram.com/' + c.ig + '/'));
    if (c.website) links.append(link('Website', c.website));
    links.append(link('Ad Library', adLib(c.ad_query)));
    card.append(links);
    const ev = node('div', undefined, 'evidence-row');
    const a = node('div'); a.append(node('strong', c.posts.length ? fmt(c.posts[0].views) + ' plays' : 'No reels'), node('span', 'top reel · ' + c.followers + ' followers'));
    const b = node('div'); b.append(node('strong', c.price_band), node('span', c.core_offer));
    ev.append(a, b); card.append(ev);
    const btn = node('button', 'Explore posts, offers & ads', 'coach-open');
    btn.addEventListener('click', () => showCoach(c.id));
    card.append(btn);
    $('#coach-grid').append(card);
  }
}

function showCoach(id) {
  const c = R.coaches.find(x => x.id === id); if (!c) return;
  const root = $('#coach-content'); root.replaceChildren();
  const hero = node('section', undefined, 'detail-hero');
  hero.append(node('p', fitText[c.fit] + ' FOR STU', 'eyebrow'), node('h2', c.name), node('p', c.role));
  const bio = node('p', c.bio, 'status-note'); bio.style.whiteSpace = 'pre-line'; hero.append(bio, node('p', c.fit_note));
  root.append(hero);

  const res = node('section', undefined, 'detail-section'); res.append(node('h3', 'Profiles, website & landing pages'));
  const grid = node('div', undefined, 'resource-links');
  for (const e of [{ title: 'Instagram · @' + c.ig, url: 'https://www.instagram.com/' + c.ig + '/' }, ...(c.website ? [{ title: 'Official website', url: c.website }] : []), ...(c.landing_pages || [])]) {
    const a = link(e.title, e.url, 'resource-link'); const u = new URL(e.url); a.append(node('small', u.hostname + u.pathname)); grid.append(a);
  }
  res.append(grid); root.append(res);

  const off = node('section', undefined, 'detail-section'); off.append(node('h3', 'Offers & pricing'));
  if (c.offers?.length) {
    const tw = node('div', undefined, 'tw'); const t = node('table', undefined, 'offer-table');
    const th = node('thead'); const hr = node('tr'); for (const h of ['OFFER', 'FORMAT', 'PRICE', 'SOURCE']) hr.append(node('th', h)); th.append(hr);
    const tb = node('tbody');
    for (const o of c.offers) {
      const tr = node('tr'); tr.append(node('td', o.name), node('td', o.format), node('td', o.price));
      const td = node('td'); td.append(node('span', o.basis + ' ', 'src')); if (o.url) td.append(link('link', o.url)); tr.append(td); tb.append(tr);
    }
    t.append(th, tb); tw.append(t); off.append(tw);
  }
  if (c.offer_note) off.append(node('p', c.offer_note, 'disclosure'));
  root.append(off);

  const posts = node('section', undefined, 'detail-section'); posts.append(node('h3', 'Top 5 reels in the last 60 days'));
  posts.append(node('p', R.window_label + ' · ranked by Instagram plays', 'disclosure'));
  c.posts.forEach((p, i) => {
    const item = node('div', undefined, 'post-item'); item.append(node('span', String(i + 1).padStart(2, '0'), 'rank'));
    const body = node('div'); body.append(link(p.caption, 'https://www.instagram.com/reel/' + p.code + '/'));
    body.append(node('p', day(p.date) + ' · ' + p.type, 'post-caption'));
    const m = node('div', undefined, 'post-metrics');
    for (const [l, n] of [['plays', p.views], ['likes', p.likes], ['comments', p.comments]]) { const s = node('span'); s.append(node('strong', fmt(n)), document.createTextNode(' ' + l)); m.append(s); }
    body.append(m); item.append(body); posts.append(item);
  });
  posts.append(node('p', c.coverage, 'status-note')); root.append(posts);

  const ads = node('section', undefined, 'detail-section'); ads.append(node('h3', 'Ad evidence'));
  ads.append(node('p', c.ad_status, 'status-note'));
  ads.append(link('Check ' + c.name + ' in Meta Ad Library', adLib(c.ad_query)));
  ads.append(node('p', 'This is a keyword search, not proof that an active ad was found.', 'disclosure'));
  root.append(ads);

  const st = node('section', undefined, 'detail-section'); st.append(node('h3', 'What Stu can take from this coach'), node('p', c.steal, 'steal')); root.append(st);

  if (c.sources?.length) {
    const src = node('section', undefined, 'detail-section'); src.append(node('h3', 'Sources & reviews'));
    const ul = node('ul', undefined, 'source-list');
    for (const s of c.sources) { const li = node('li'); s.url ? li.append(link(s.title, s.url)) : li.append(document.createTextNode(s.title)); ul.append(li); }
    src.append(ul); root.append(src);
  }
  openDialog($('#coach-dialog'));
  history.replaceState(null, '', '#coach=' + encodeURIComponent(c.id));
}

$('#coach-close').addEventListener('click', () => { closeDialog($('#coach-dialog')); history.replaceState(null, '', location.pathname); });
$('#method-open').addEventListener('click', () => openDialog($('#method-dialog')));
$('#method-close').addEventListener('click', () => closeDialog($('#method-dialog')));
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) closeDialog(d); });
$('#search').addEventListener('input', e => { search = e.target.value.trim().toLowerCase(); render(); });

$('#checked-date').textContent = 'Checked ' + R.checked_date;
$('#window-label').textContent = R.window_label;
$('#method-window').textContent = R.window_detail;
$('#footer-meta').textContent = 'Snapshot: ' + R.checked_date + ' · Instagram data via vidIQ · offers from public websites';
$('#back-link').href = R.playbook_url;
for (const t of R.takeaways) $('#takeaway-list').append(node('li', t));
for (const c of R.coaches) {
  const tr = node('tr'); const td = node('td'); const a = node('a', c.name); a.href = '#coach=' + c.id;
  a.addEventListener('click', e => { e.preventDefault(); showCoach(c.id); }); td.append(a);
  tr.append(td, node('td', c.followers), node('td', c.entry_offer), node('td', c.main_offer), node('td', fitText[c.fit].replace(' FIT', '').toLowerCase()));
  $('#compare-body').append(tr);
}
render();
if (location.hash.startsWith('#coach=')) showCoach(decodeURIComponent(location.hash.slice(7)));
