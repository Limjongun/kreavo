const editor = document.querySelector('[data-builder]');

if (editor) {
  const nav = editor.querySelector('[data-screen-nav]');
  const status = editor.querySelector('[data-builder-status]');
  const save = editor.querySelector('[data-save]');
  const version = editor.querySelector('[data-draft-version]');
  const preview = editor.querySelector('[data-preview]');
  const previewPath = preview.getAttribute('href');
  const datalist = editor.querySelector('#builder-links');
  const limit = Number(editor.dataset.limit);
  const pageLimit = Number(editor.dataset.pageLimit);
  const storeSlug = editor.dataset.slug || '';
  let revision = Number(editor.dataset.revision);
  let dirty = false;
  let pending = false;

  const allPanels = () => Array.from(editor.querySelectorAll('[data-screen]'));
  const pagePanels = () => Array.from(editor.querySelectorAll('[data-page]'));
  const pageTabs = () => Array.from(nav.querySelectorAll('[data-screen-button]'));

  function replayClass(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function exitWarning(event) {
    event.preventDefault();
    event.returnValue = '';
  }

  function updateSave() {
    save.disabled = pending || !dirty;
  }

  function setDirty(next) {
    dirty = next;
    if (dirty) window.addEventListener('beforeunload', exitWarning);
    else window.removeEventListener('beforeunload', exitWarning);
    updateSave();
  }

  function showMessage(message, error = false) {
    status.hidden = !message;
    status.textContent = message;
    status.classList.toggle('is-error', error);
    status.classList.toggle('is-success', Boolean(message) && !error);
  }

  function showPanel(name) {
    const panel = allPanels().find(item => item.dataset.screen === name);
    if (!panel) return;
    for (const item of allPanels()) item.hidden = item !== panel;
    for (const tab of pageTabs()) {
      if (tab.dataset.screenButton === name) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    const slug = panel.dataset.page;
    if (slug === undefined) preview.href = previewPath;
    else preview.href = slug && slug !== 'home' ? previewPath + '?page=' + encodeURIComponent(slug) : previewPath;
  }

  function slugify(value) {
    return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/g, '');
  }

  function pageTitle(panel) {
    const field = panel.querySelector('[data-group="page"] [data-field="title"]');
    const title = field ? field.value.trim() : '';
    return title || panel.dataset.page || 'Tanpa judul';
  }

  function rebuildTabs() {
    for (const tab of Array.from(nav.querySelectorAll('[data-page-tab]'))) tab.remove();
    const anchor = pageTabs().find(tab => !tab.hasAttribute('data-page-tab')) ?? null;
    for (const panel of pagePanels()) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.dataset.screenButton = 'page-' + panel.dataset.page;
      tab.dataset.pageTab = '';
      tab.textContent = pageTitle(panel);
      nav.insertBefore(tab, anchor);
    }
    const active = allPanels().find(item => !item.hidden);
    for (const tab of pageTabs()) {
      if (active && tab.dataset.screenButton === active.dataset.screen) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
  }

  function syncLinks() {
    if (!datalist) return;
    datalist.replaceChildren();
    for (const panel of pagePanels()) {
      const option = document.createElement('option');
      option.value = 'page:' + panel.dataset.page;
      option.textContent = pageTitle(panel);
      datalist.append(option);
    }
  }

  function refreshPageTools() {
    const list = pagePanels();
    for (const [index, panel] of list.entries()) {
      if (panel.dataset.page === 'home') continue;
      const left = panel.querySelector('[data-page-move="-1"]');
      const right = panel.querySelector('[data-page-move="1"]');
      if (left) left.disabled = index <= 1;
      if (right) right.disabled = index === list.length - 1;
    }
  }

  function refreshList(list) {
    const items = Array.from(list.querySelectorAll('[data-list-item]')).filter(item => item.closest('[data-list]') === list);
    const min = Number(list.dataset.min || 0);
    const max = Number(list.dataset.max || 6);
    const add = list.querySelector('[data-list-add]');
    if (add) add.disabled = items.length >= max;
    for (const item of items) {
      const remove = item.querySelector('[data-list-remove]');
      if (remove) remove.disabled = items.length <= min;
    }
  }

  function refreshPanel(panel) {
    const blocks = Array.from(panel.querySelector('[data-blocks]').children);
    panel.querySelector('[data-count]').textContent = blocks.length + '/' + limit;
    panel.querySelector('[data-empty]').hidden = blocks.length > 0;
    panel.querySelector('[data-add]').disabled = blocks.length >= limit;
    for (const [index, block] of blocks.entries()) {
      block.querySelector('[data-move="-1"]').disabled = index === 0;
      block.querySelector('[data-move="1"]').disabled = index === blocks.length - 1;
    }
    for (const list of Array.from(panel.querySelectorAll('[data-list]'))) refreshList(list);
  }

  function itemValues(item) {
    return Object.fromEntries(Array.from(item.querySelectorAll('[data-item-field]'), field => [
      field.dataset.itemField, field.type === 'checkbox' ? field.checked : field.value,
    ]));
  }

  function readFields(container) {
    const values = Object.fromEntries(Array.from(container.querySelectorAll('[data-field]'), field => [
      field.dataset.field, field.type === 'checkbox' ? field.checked : field.value,
    ]));
    for (const list of Array.from(container.querySelectorAll('[data-list]'))) {
      values[list.dataset.list] = Array.from(list.querySelectorAll('[data-list-item]'))
        .filter(item => item.closest('[data-list]') === list)
        .map(itemValues);
    }
    return values;
  }

  function group(name, parent = editor) {
    return readFields(parent.querySelector('[data-group="' + name + '"]'));
  }

  function draft() {
    const profile = group('profile');
    return {
      schemaVersion: 2,
      theme: group('theme'),
      profile: { name: profile.name, ...(profile.focus ? { focus: profile.focus } : {}) },
      site: {
        template: editor.dataset.template,
        appearance: group('appearance'),
        announcement: group('announcement'),
        header: group('header'),
        footer: group('footer'),
        pages: pagePanels().map(panel => ({
          slug: panel.dataset.page,
          ...group('page', panel),
          blocks: Array.from(panel.querySelectorAll('[data-blocks] > [data-block]'), block => ({
            id: block.dataset.id,
            type: block.dataset.block,
            version: 1,
            visible: block.querySelector('[data-visible]').checked,
            props: readFields(block.querySelector('[data-props]')),
          })),
        })),
      },
    };
  }

  function hidePageError() {
    const panel = allPanels().find(item => item.dataset.screen === 'new-page');
    const error = panel?.querySelector('[data-new-page-error]');
    if (error) {
      error.hidden = true;
      error.textContent = '';
    }
  }

  function failPage(message) {
    const panel = allPanels().find(item => item.dataset.screen === 'new-page');
    const error = panel.querySelector('[data-new-page-error]');
    error.textContent = message;
    error.hidden = false;
    showMessage('');
    const slugInput = panel.querySelector('[data-new-page-slug]');
    const titleInput = panel.querySelector('[data-new-page-title]');
    (/alamat/i.test(message) ? slugInput : titleInput).focus();
  }

  function addPage() {
    const panel = allPanels().find(item => item.dataset.screen === 'new-page');
    if (!panel) return;
    const titleInput = panel.querySelector('[data-new-page-title]');
    const slugInput = panel.querySelector('[data-new-page-slug]');
    const blueprintSelect = panel.querySelector('[data-new-page-blueprint]');
    const list = pagePanels();
    const title = titleInput.value.trim();
    const slug = slugInput.value.trim().toLowerCase();
    if (list.length >= pageLimit) return failPage('Batas ' + pageLimit + ' halaman sudah tercapai. Hapus halaman lain sebelum menambah.');
    if (title.length < 1 || title.length > 60) return failPage('Masukkan nama halaman 1–60 karakter.');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 32) return failPage('Alamat halaman hanya boleh berisi huruf kecil, angka, dan tanda hubung.');
    if (slug === 'home') return failPage('Alamat "home" sudah dipakai Beranda. Pilih alamat lain.');
    if (list.some(item => item.dataset.page === slug)) return failPage('Alamat halaman sudah dipakai. Pilih alamat lain.');
    const blueprint = editor.querySelector('template[data-page-template="' + blueprintSelect.value + '"]')
      || editor.querySelector('template[data-page-template="blank"]');
    if (!blueprint) return failPage('Pilih kerangka halaman yang tersedia.');

    const node = blueprint.content.firstElementChild.cloneNode(true);
    node.dataset.page = slug;
    node.dataset.screen = 'page-' + slug;
    node.hidden = true;
    const titleField = node.querySelector('[data-group="page"] [data-field="title"]');
    if (titleField) titleField.value = title;
    node.querySelector('[data-page-heading]').textContent = title;
    const url = node.querySelector('[data-page-url]');
    if (url) url.textContent = '/t/' + storeSlug + '/pages/' + slug;
    for (const block of Array.from(node.querySelectorAll('[data-block]'))) {
      block.dataset.id = 'bagian-' + crypto.randomUUID();
    }
    list[list.length - 1].after(node);
    refreshPanel(node);
    rebuildTabs();
    syncLinks();
    refreshPageTools();
    showPanel('page-' + slug);
    hidePageError();
    titleInput.value = '';
    slugInput.value = '';
    slugInput.dataset.touched = '';
    blueprintSelect.value = 'blank';
    showMessage('Halaman ditambahkan ke draf. Simpan draf untuk menerapkannya.');
    setDirty(true);
  }

  function removePage(panel) {
    const slug = panel.dataset.page;
    if (!slug || slug === 'home') return;
    const reference = Array.from(editor.querySelectorAll('[data-field]')).find(field =>
      !panel.contains(field) && typeof field.value === 'string' && field.value.trim() === 'page:' + slug);
    if (reference) {
      const referencePanel = reference.closest('[data-screen]');
      if (referencePanel) showPanel(referencePanel.dataset.screen);
      const referenceBlock = reference.closest('[data-block]');
      if (referenceBlock) referenceBlock.open = true;
      reference.focus();
      showMessage('Halaman "' + pageTitle(panel) + '" masih dipakai oleh tautan tombol. Ubah tautan tersebut sebelum menghapus halaman.', true);
      return;
    }
    const list = pagePanels();
    const index = list.indexOf(panel);
    const next = list[index + 1] ?? list[index - 1] ?? list[0];
    panel.remove();
    rebuildTabs();
    syncLinks();
    refreshPageTools();
    showPanel(next ? next.dataset.screen : 'settings');
    showMessage('Halaman dihapus dari draf. Simpan draf untuk menerapkannya.');
    setDirty(true);
  }

  function movePage(panel, direction) {
    const list = pagePanels();
    const index = list.indexOf(panel);
    const target = list[index + direction];
    if (!target || panel.dataset.page === 'home' || target.dataset.page === 'home') return;
    if (direction < 0) target.before(panel);
    else target.after(panel);
    replayClass(panel, 'is-flash');
    rebuildTabs();
    syncLinks();
    refreshPageTools();
    showPanel(panel.dataset.screen);
    pageTabs().find(tab => tab.dataset.screenButton === panel.dataset.screen)?.focus();
    showMessage('');
    setDirty(true);
  }

  editor.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.type !== 'button') return;
    if (button.dataset.screenButton) {
      showPanel(button.dataset.screenButton);
      return;
    }
    if (button.hasAttribute('data-page-add')) {
      addPage();
      return;
    }

    const panel = button.closest('[data-page]');
    if (!panel) return;
    if (button.hasAttribute('data-page-remove')) {
      removePage(panel);
      return;
    }
    if (button.dataset.pageMove) {
      movePage(panel, Number(button.dataset.pageMove));
      return;
    }

    const list = button.closest('[data-list]');
    if (list && button.hasAttribute('data-list-add')) {
      const template = list.querySelector('template[data-list-template]');
      if (!template || button.disabled) return;
      const node = template.content.firstElementChild.cloneNode(true);
      list.querySelector('[data-list-items]').append(node);
      refreshList(list);
      node.querySelector('input, textarea')?.focus();
      showMessage('');
      setDirty(true);
      return;
    }
    if (list && button.hasAttribute('data-list-remove')) {
      const item = button.closest('[data-list-item]');
      if (!item || button.disabled) return;
      const next = item.nextElementSibling || item.previousElementSibling;
      item.remove();
      refreshList(list);
      (next?.querySelector('input, textarea') ?? list.querySelector('[data-list-add]'))?.focus();
      showMessage('');
      setDirty(true);
      return;
    }

    if (button.hasAttribute('data-add')) {
      const type = panel.querySelector('[data-add-type]').value;
      const template = editor.querySelector('template[data-block-template="' + type + '"]');
      if (!template || button.disabled) return;
      const node = template.content.firstElementChild.cloneNode(true);
      node.dataset.id = 'bagian-' + crypto.randomUUID();
      node.open = true;
      panel.querySelector('[data-blocks]').append(node);
      refreshPanel(panel);
      node.querySelector('summary').focus();
      showMessage('');
      setDirty(true);
      return;
    }
    const block = button.closest('[data-block]');
    if (!block) return;
    if (button.hasAttribute('data-remove')) {
      const next = block.nextElementSibling || block.previousElementSibling;
      block.remove();
      refreshPanel(panel);
      (next?.querySelector('summary') ?? panel.querySelector('[data-add-type]')).focus();
    } else if (button.dataset.move) {
      const up = button.dataset.move === '-1';
      const sibling = up ? block.previousElementSibling : block.nextElementSibling;
      if (!sibling) return;
      if (up) sibling.before(block);
      else sibling.after(block);
      refreshPanel(panel);
      replayClass(block, 'is-flash');
      block.querySelector('summary').focus();
    } else {
      return;
    }
    showMessage('');
    setDirty(true);
  });

  editor.addEventListener('input', event => {
    const field = event.target;
    const block = field.closest('[data-block]');
    if (block && ['title', 'question', 'offer'].includes(field.dataset.field)) {
      const fallback = block.dataset.block === 'spotlight' ? 'Penawaran pertama di katalog' : 'Tanpa judul';
      block.querySelector('[data-block-title]').textContent = field.value.trim() || fallback;
    }
    const panel = field.closest('[data-page]');
    if (panel && field.closest('[data-group="page"]') && field.dataset.field === 'title') {
      const title = field.value.trim() || panel.dataset.page;
      panel.querySelector('[data-page-heading]').textContent = title;
      const tab = pageTabs().find(item => item.dataset.screenButton === panel.dataset.screen);
      if (tab) tab.textContent = title;
      syncLinks();
    }
    const newPagePanel = field.closest('[data-screen="new-page"]');
    if (newPagePanel) {
      hidePageError();
      if (field.matches('[data-new-page-title]')) {
        const slugInput = newPagePanel.querySelector('[data-new-page-slug]');
        if (slugInput && slugInput.dataset.touched !== '1') slugInput.value = slugify(field.value);
      } else if (field.matches('[data-new-page-slug]')) {
        field.dataset.touched = '1';
      }
    }
    showMessage('');
    setDirty(true);
  });

  editor.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !dirty) return;
    const invalid = Array.from(editor.querySelectorAll('[data-field], [data-item-field]')).find(field => !field.validity.valid);
    if (invalid) {
      const screen = invalid.closest('[data-screen]');
      if (screen) showPanel(screen.dataset.screen);
      const detail = invalid.closest('details');
      if (detail) detail.open = true;
      invalid.reportValidity();
      return;
    }

    pending = true;
    updateSave();
    const controls = Array.from(editor.querySelectorAll('input, textarea, select, button')).filter(control => !control.disabled && control !== save);
    for (const control of controls) control.disabled = true;
    try {
      const response = await fetch(editor.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision, config: draft() }),
      });
      const result = await response.json();
      if (!response.ok) {
        const path = Array.isArray(result.path) ? result.path : [];
        if (path[1] === 'pages' && Number.isInteger(path[2])) {
          const panel = pagePanels()[path[2]];
          if (panel) {
            showPanel(panel.dataset.screen);
            if (Number.isInteger(path[4])) {
              const block = panel.querySelector('[data-blocks]').children[path[4]];
              if (block) block.open = true;
            }
          }
        } else if (['header', 'footer', 'announcement', 'appearance', 'theme', 'profile'].includes(path[1])) {
          showPanel('settings');
        } else if (path[1] === 'pages') {
          showPanel('new-page');
        }
        showMessage(result.message, true);
        status.scrollIntoView({ block: 'nearest' });
        return;
      }
      revision = result.revision;
      version.textContent = 'Draf v' + revision;
      replayClass(version, 'is-bump');
      setDirty(false);
      showMessage('Draf berhasil disimpan.');
    } catch {
      showMessage('Draf belum tersimpan. Periksa koneksi lalu coba lagi.', true);
    } finally {
      for (const control of controls) control.disabled = false;
      pending = false;
      updateSave();
    }
  });

  editor.noValidate = true;
  for (const panel of pagePanels()) refreshPanel(panel);
  rebuildTabs();
  syncLinks();
  refreshPageTools();
  setDirty(false);
  editor.hidden = false;
}
