const form = document.querySelector('[data-onboarding]');
if (form) setupOnboarding(form);

function setupOnboarding(form) {
  const steps = Array.from(form.querySelectorAll('[data-step]'));
  const indicators = document.querySelectorAll('[data-step-dot]');
  const back = form.querySelector('[data-back]');
  const next = form.querySelector('[data-next]');
  const create = form.querySelector('[data-create]');
  const name = form.elements.namedItem('name');
  const slug = form.elements.namedItem('slug');
  const reviewName = form.querySelector('[data-review-name]');
  const reviewSlug = form.querySelector('[data-review-slug]');
  const reviewFocus = form.querySelector('[data-review-focus]');
  let current = Number(form.dataset.initialStep) || 0;
  let slugEdited = Boolean(slug.value);

  function updateReview() {
    reviewName.textContent = name.value.trim() || 'Isi nama toko';
    reviewSlug.textContent = slug.value.trim() ? '/t/' + slug.value.trim() : 'Pilih alamat';
    const selected = form.querySelector('input[name="focus"]:checked');
    reviewFocus.textContent = selected?.closest('label')?.querySelector('strong')?.textContent ?? 'Pilih fokus';
  }

  function show(index, focus = false) {
    current = index;
    updateReview();
    steps.forEach((step, i) => { step.hidden = i !== index; });
    indicators.forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      item.classList.toggle('is-complete', i < index);
    });
    back.hidden = index === 0;
    next.hidden = index === steps.length - 1;
    create.hidden = index !== steps.length - 1;
    if (focus) {
      const heading = steps[index].querySelector('h2, legend');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
  }

  function firstInvalid(step) {
    return Array.from(step.querySelectorAll('input, textarea')).find(field => !field.validity.valid);
  }

  name.addEventListener('input', () => {
    if (slugEdited) return;
    const suggestion = name.value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 48).replace(/-+$/, '');
    slug.value = suggestion;
  });
  slug.addEventListener('input', () => { slugEdited = true; });
  back.addEventListener('click', () => show(current - 1, true));
  next.addEventListener('click', () => {
    const invalid = firstInvalid(steps[current]);
    if (invalid) invalid.reportValidity();
    else show(current + 1, true);
  });
  form.addEventListener('submit', event => {
    if (current < steps.length - 1) {
      event.preventDefault();
      next.click();
      return;
    }
    const invalidStep = steps.findIndex(step => firstInvalid(step));
    if (invalidStep !== -1) {
      event.preventDefault();
      show(invalidStep);
      firstInvalid(steps[invalidStep])?.reportValidity();
    }
  });

  form.noValidate = true;
  show(current);
}

const passwordToggles = document.querySelectorAll('[data-toggle-password]');
for (const toggle of passwordToggles) {
  const input = document.getElementById(toggle.dataset.togglePassword);
  if (!input) continue;
  toggle.addEventListener('click', () => {
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    toggle.classList.toggle('is-visible', visible);
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.setAttribute('aria-label', visible ? 'Sembunyikan password' : 'Tampilkan password');
    input.focus({ preventScroll: true });
  });
}

const strengthInput = document.querySelector('[data-password-strength]');
const strengthMeter = document.querySelector('[data-password-meter]');
if (strengthInput && strengthMeter) {
  const hint = document.querySelector('[data-password-hint]');
  const defaultHint = hint?.textContent ?? '';
  const confirmInput = document.querySelector('[data-password-confirm]');
  const confirmHint = document.querySelector('[data-confirm-hint]');

  function scorePassword(value) {
    if (!value) return 0;
    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
    if (value.length >= 12) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    return Math.min(4, score);
  }

  function syncStrength() {
    const value = strengthInput.value;
    const score = scorePassword(value);
    strengthMeter.dataset.score = String(score);
    if (!hint) return;
    hint.textContent = !value ? defaultHint
      : score <= 1 ? 'Lemah — tambahkan panjang, huruf, dan angka.'
      : score === 2 ? 'Cukup — coba tambah panjang atau simbol.'
      : score === 3 ? 'Kuat.' : 'Sangat kuat.';
  }

  function syncConfirm() {
    if (!confirmInput || !confirmHint) return;
    if (!confirmInput.value) confirmHint.textContent = '';
    else confirmHint.textContent = confirmInput.value === strengthInput.value ? 'Password sudah sama.' : 'Password belum sama.';
  }

  strengthInput.addEventListener('input', () => { syncStrength(); syncConfirm(); });
  if (confirmInput) confirmInput.addEventListener('input', syncConfirm);
  syncStrength();
}

const sharePanel = document.querySelector('[data-share]');
if (sharePanel) {
  const input = sharePanel.querySelector('[data-share-url]');
  const button = sharePanel.querySelector('[data-copy-link]');
  const status = sharePanel.querySelector('[data-copy-status]');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(input.value);
      status.textContent = 'Tautan berhasil disalin.';
    } catch {
      input.focus();
      input.select();
      status.textContent = 'Tautan sudah dipilih. Gunakan opsi salin di browser.';
    }
  });
}
