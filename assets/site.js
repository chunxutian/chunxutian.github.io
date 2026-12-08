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
query.addEventListener('input', filterPubs);
type.addEventListener('change', filterPubs);
year.addEventListener('change', filterPubs);
window.addEventListener('hashchange', navigate);
navigate();
