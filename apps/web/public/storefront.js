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
