for (const catalog of document.querySelectorAll('[data-catalog]')) {
  const search = catalog.querySelector('[data-catalog-search]');
  if (!search) continue;

  const input = search.querySelector('input');
  const offers = Array.from(catalog.querySelectorAll('[data-offer]'), item => ({
    item, text: item.textContent.toLocaleLowerCase('id-ID'),
  }));
  const empty = catalog.querySelector('[data-catalog-empty]');
  search.hidden = false;
  input.addEventListener('input', () => {
    const query = input.value.trim().toLocaleLowerCase('id-ID');
    for (const { item, text } of offers) item.hidden = !text.includes(query);
    empty.hidden = offers.some(({ item }) => !item.hidden);
  });
}

// Progressive scroll reveal for storefront and template pages.
// Elements are only hidden after this script adds .sf-reveal, so the page stays readable without JS.
(() => {
  const targets = Array.from(document.querySelectorAll(
    '.catalog-heading, .offer-card, .mod-feature, .mod-text, .mod-catalog-head, .mod-search, ' +
    '.mod-offer, .mod-faq, .mod-contact, .mod-offer-detail, .mod-empty, .mod-footer'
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
