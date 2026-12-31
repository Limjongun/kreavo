const editor = document.querySelector('[data-builder]');

if (editor) {
  const pages = Array.from(editor.querySelectorAll('[data-page]'));
  const panels = Array.from(editor.querySelectorAll('[data-screen]'));
  const tabs = Array.from(editor.querySelectorAll('[data-screen-button]'));
  const status = editor.querySelector('[data-builder-status]');
  const save = editor.querySelector('[data-save]');
  const version = editor.querySelector('[data-draft-version]');
  const preview = editor.querySelector('[data-preview]');
  const previewPath = preview.getAttribute('href');
  const limit = Number(editor.dataset.limit);
  let revision = Number(editor.dataset.revision);
  let dirty = false;
  let pending = false;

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
    const panel = panels.find(item => item.dataset.screen === name);
    if (!panel) return;
    for (const item of panels) item.hidden = item !== panel;
    for (const tab of tabs) {
      if (tab.dataset.screenButton === name) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    const slug = panel.dataset.page;
    preview.href = slug && slug !== 'home' ? previewPath + '?page=' + encodeURIComponent(slug) : previewPath;
  }

  function refreshBlocks(panel) {
    const blocks = Array.from(panel.querySelector('[data-blocks]').children);
    panel.querySelector('[data-count]').textContent = blocks.length + '/' + limit;
    panel.querySelector('[data-empty]').hidden = blocks.length > 0;
    panel.querySelector('[data-add]').disabled = blocks.length >= limit;
    for (const [index, block] of blocks.entries()) {
      block.querySelector('[data-move="-1"]').disabled = index === 0;
      block.querySelector('[data-move="1"]').disabled = index === blocks.length - 1;
    }
  }

  function readFields(container) {
    return Object.fromEntries(Array.from(container.querySelectorAll('[data-field]'), field => [
      field.dataset.field, field.type === 'checkbox' ? field.checked : field.value,
    ]));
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
        header: group('header'),
        footer: group('footer'),
        pages: pages.map(panel => ({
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

  editor.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.type !== 'button') return;
    if (button.dataset.screenButton) {
      showPanel(button.dataset.screenButton);
      return;
    }

    const panel = button.closest('[data-page]');
    if (!panel) return;
    const block = button.closest('[data-block]');
    if (button.hasAttribute('data-add')) {
      const type = panel.querySelector('[data-add-type]').value;
      const template = editor.querySelector('template[data-block-template="' + type + '"]');
      if (!template || button.disabled) return;
      const node = template.content.firstElementChild.cloneNode(true);
      node.dataset.id = 'bagian-' + crypto.randomUUID();
      node.open = true;
      panel.querySelector('[data-blocks]').append(node);
      node.querySelector('summary').focus();
    } else if (button.hasAttribute('data-remove')) {
      const next = block.nextElementSibling || block.previousElementSibling;
      block.remove();
      (next?.querySelector('summary') ?? panel.querySelector('[data-add-type]')).focus();
    } else if (button.dataset.move) {
      const up = button.dataset.move === '-1';
      const sibling = up ? block.previousElementSibling : block.nextElementSibling;
      if (!sibling) return;
      if (up) sibling.before(block);
      else sibling.after(block);
      replayClass(block, 'is-flash');
      block.querySelector('summary').focus();
    } else {
      return;
    }
    refreshBlocks(panel);
    showMessage('');
    setDirty(true);
  });

  editor.addEventListener('input', event => {
    const field = event.target;
    const block = field.closest('[data-block]');
    if (block && ['title', 'question'].includes(field.dataset.field)) {
      block.querySelector('[data-block-title]').textContent = field.value;
    }
    const panel = field.closest('[data-page]');
    if (panel && field.closest('[data-group="page"]') && field.dataset.field === 'title') {
      const title = field.value.trim() || panel.dataset.page;
      panel.querySelector('[data-page-heading]').textContent = title;
      tabs.find(tab => tab.dataset.screenButton === panel.dataset.screen).textContent = title;
    }
    showMessage('');
    setDirty(true);
  });

  editor.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !dirty) return;
    const invalid = Array.from(editor.querySelectorAll('[data-field]')).find(field => !field.validity.valid);
    if (invalid) {
      showPanel(invalid.closest('[data-screen]').dataset.screen);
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
        if (result.path?.[1] === 'pages' && Number.isInteger(result.path[2])) {
          const panel = pages[result.path[2]];
          if (panel) {
            showPanel(panel.dataset.screen);
            const block = panel.querySelector('[data-blocks]').children[result.path[4]];
            if (block) block.open = true;
          }
        } else if (result.path?.[1] === 'header' || result.path?.[1] === 'footer') showPanel('settings');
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
  for (const panel of pages) refreshBlocks(panel);
  setDirty(false);
  editor.hidden = false;
}
