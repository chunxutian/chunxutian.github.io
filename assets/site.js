const pages = [...document.querySelectorAll('.page')];
const nav = [...document.querySelectorAll('[data-nav]')];
function navigate() {
  let key = location.hash.slice(1);
  const target = document.getElementById(key) || document.getElementById('home');
  const page = target.closest('.page') || pages[0];
  if (target.matches('.pub') && target.hidden) {
    query.value = '';
    type.value = '';
    year.value = '';
    filterPubs();
  }
  pages.forEach(section => { section.hidden = section !== page; });
  nav.forEach(link => {
    if (link.dataset.nav === page.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (target.matches('details')) target.open = true;
  if (page !== target) requestAnimationFrame(() => target.scrollIntoView({behavior:'instant',block:'start'}));
  else window.scrollTo({top:0,behavior:'instant'});
  if (key === 'main') document.getElementById('main').focus();
}
const query = document.getElementById('pub-query');
const type = document.getElementById('pub-type');
const year = document.getElementById('pub-year');
function filterPubs() {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  document.querySelectorAll('.pub-group').forEach(group => {
    let groupCount = 0;
    group.querySelectorAll('.pub').forEach(entry => {
      const matches = (!type.value || type.value === entry.dataset.type)
        && (!year.value || year.value === entry.dataset.year)
        && words.every(word => entry.textContent.toLowerCase().includes(word));
      entry.hidden = !matches;
      if (matches) groupCount++;
    });
    group.hidden = groupCount === 0;
    shown += groupCount;
  });
  document.getElementById('pub-count').textContent = shown ? shown + (shown === 1 ? ' research output' : ' research outputs') : 'No matching research outputs';
}
// Build independent links so searching Publications never hides a member's papers.
function renderMemberPapers() {
  const headings = document.querySelectorAll('#team .roster-heading h4, #team .person-card h4');
  const normalize = name => name.toLowerCase().replace(/[.*†‡]/g, '').trim().replace(/\s+/g, ' ');
  const aliases = new Map();
  const papers = new Map();
  for (const heading of headings) {
    const name = normalize(heading.textContent);
    if (papers.has(name)) continue;
    papers.set(name, []);
    const parts = name.split(' ');
    const last = parts.pop();
    const initials = parts.map(part => part[0]).join(' ');
    for (const key of [name, initials + ' ' + last]) {
      // Never assign an ambiguous abbreviation to both students.
      aliases.set(key, aliases.has(key) && aliases.get(key) !== name ? null : name);
    }
  }

  const entries = [...document.querySelectorAll('#publications .pub[id]')]
    .filter(entry => ['journal', 'conference', 'preprint'].includes(entry.dataset.type))
    .sort((a, b) => Number(b.dataset.year) - Number(a.dataset.year));
  const versions = new Map();
  for (const entry of entries) {
    if (entry.dataset.type === 'preprint') continue;
    const link = entry.querySelector('.publication-details a[href^="#"]');
    const preprint = link && document.getElementById(link.hash.slice(1));
    if (preprint?.dataset.type === 'preprint') versions.set(preprint, entry);
  }
  for (const entry of entries) {
    const authors = entry.querySelector('.publication-details h3 + p')?.cloneNode(true);
    if (!authors) continue;
    authors.querySelectorAll('[data-author]').forEach(el => el.replaceWith(el.dataset.author));
    const paper = versions.get(entry) || entry;
    for (const author of authors.textContent.split(/\s*(?:[,;&]|\band\b)\s*/i)) {
      const list = papers.get(aliases.get(normalize(author)));
      if (list && !list.includes(paper)) list.push(paper);
    }
  }

  function paperLink(entry, label) {
    const link = document.createElement('a');
    link.href = '#' + entry.id;
    link.textContent = label;
    return link;
  }
  for (const heading of headings) {
    const host = heading.closest('.roster-details') || heading.parentElement;
    host.querySelector('[data-member-papers]')?.remove();
    const list = papers.get(normalize(heading.textContent));
    if (!list.length) continue;
    const panel = document.createElement('details');
    panel.className = 'member-publications';
    panel.dataset.memberPapers = '';
    const summary = document.createElement('summary');
    summary.textContent = 'Publications (' + list.length + ')';
    const ul = document.createElement('ul');
    for (const entry of list) {
      const details = entry.querySelector('.publication-details');
      const item = document.createElement('li');
      const meta = document.createElement('span');
      meta.className = 'member-pub-meta';
      const preprint = entry.dataset.type === 'preprint';
      const venue = details.querySelector('.publication-venue')?.textContent ||
        (preprint ? details.querySelector('p + p')?.textContent.split(' ')[0] : '');
      const status = preprint ? 'Preprint' :
        (/\baccepted\b/i.test(details.querySelector('p + p')?.textContent) ? 'Accepted' : '');
      meta.textContent = [venue, entry.dataset.year, status].filter(Boolean).join(' · ');
      for (const [version, published] of versions) {
        if (published === entry) meta.append(' · ', paperLink(version, 'Preprint'));
      }
      item.append(paperLink(entry, details.querySelector('h3').textContent), meta);
      ul.append(item);
    }
    panel.append(summary, ul);
    host.insertBefore(panel, host.querySelector('[data-member-patents]'));
  }
}
renderMemberPapers();
query.addEventListener('input', filterPubs);
type.addEventListener('change', filterPubs);
year.addEventListener('change', filterPubs);
window.addEventListener('hashchange', navigate);
navigate();
