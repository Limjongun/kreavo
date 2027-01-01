function setupCatalog(catalog) {
  const tools = catalog.querySelector('[data-catalog-tools]');
  if (!tools) return;
  const list = catalog.querySelector('.mod-offers');
  const items = Array.from(catalog.querySelectorAll('[data-offer]'));
  const input = catalog.querySelector('[data-catalog-input]');
  const sort = catalog.querySelector('[data-catalog-sort]');
  const filters = Array.from(catalog.querySelectorAll('[data-filter]'));
  const empty = catalog.querySelector('[data-catalog-empty]');
  if (!items.length) return;
  const original = items.slice();
  let activeFilter = 'all';
  let query = '';
  let sortMode = 'default';

  function apply() {
    const needle = query.trim().toLocaleLowerCase('id-ID');
    for (const item of items) {
      const kind = item.dataset.kind || '';
      const kindLabel = kind === 'digital' ? 'produk digital' : kind === 'services' ? 'jasa' : '';
      const text = ((item.dataset.name || item.textContent) + ' ' + kindLabel).toLocaleLowerCase('id-ID');
      const matchFilter = activeFilter === 'all' || kind === activeFilter;
      const matchQuery = !needle || text.includes(needle);
      item.hidden = !(matchFilter && matchQuery);
    }
    if (sort && list) {
      const sorted = original.slice();
      const price = item => item.dataset.price ? Number(item.dataset.price) : Number.POSITIVE_INFINITY;
      const name = item => (item.dataset.name || '').toLocaleLowerCase('id-ID');
      if (sortMode === 'name-asc') sorted.sort((a, b) => name(a).localeCompare(name(b), 'id-ID'));
      else if (sortMode === 'name-desc') sorted.sort((a, b) => name(b).localeCompare(name(a), 'id-ID'));
      else if (sortMode === 'price-asc') sorted.sort((a, b) => price(a) - price(b));
      else if (sortMode === 'price-desc') sorted.sort((a, b) => price(b) - price(a));
      for (const item of sorted) list.append(item);
    }
    if (empty) empty.hidden = items.some(item => !item.hidden);
  }

  tools.hidden = false;
  if (input) input.addEventListener('input', () => { query = input.value; apply(); });
  if (sort) sort.addEventListener('change', () => { sortMode = sort.value; apply(); });
  for (const button of filters) {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      for (const other of filters) other.setAttribute('aria-pressed', String(other === button));
      apply();
    });
  }
}

for (const catalog of document.querySelectorAll('[data-catalog]')) setupCatalog(catalog);

// Progressive scroll reveal for storefront and template pages.
// Elements are only hidden after this script adds .sf-reveal, so the page stays readable without JS.
(() => {
  const targets = Array.from(document.querySelectorAll(
    '.catalog-heading, .offer-card, .mod-feature, .mod-text, .mod-catalog-head, .mod-search, .mod-sort, ' +
    '.mod-offer, .mod-faq, .mod-contact, .mod-offer-detail, .mod-empty, .mod-footer, ' +
    '.mod-steps, .mod-perks, .mod-testimonials, .mod-spotlight, .mod-gallery, .mod-stats, .mod-chapters, .mod-pullquote'
  ));
  if (!targets.length) return;

  targets.forEach(target => target.classList.add('sf-reveal'));
  const cards = Array.from(document.querySelectorAll('.offer-card, .mod-offer'));
  cards.forEach((card, index) => card.style.setProperty('--sf-delay', ((index % 4) * 70) + 'ms'));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealAll = () => targets.forEach(target => target.classList.add('is-in'));
  if (reduce || !('IntersectionObserver' in window)) {
    revealAll();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(target => observer.observe(target));
})();
