import { siteLimits, type BlockType, type SiteBlock } from '../../../../packages/contracts/site-builder';
import { actionFields, blockLibrary, templates, type EditorField } from '../stores/templates';
import { canEditStore, type SellerStore } from './stores';
import { PageTitle, Workspace } from './workbench';

const blockTypes = Object.keys(blockLibrary) as BlockType[];

const profileFields: EditorField[] = [
  { key: 'name', label: 'Nama toko', max: 100, required: true },
  { key: 'focus', label: 'Fokus toko', choices: [['', 'Belum dipilih'], ['digital', 'Produk digital'], ['services', 'Jasa'], ['hybrid', 'Produk dan jasa']] },
];
const themeFields: EditorField[] = [
  { key: 'accent', label: 'Warna utama', choices: [['violet', 'Biru'], ['forest', 'Lime']] },
];
const appearanceFields: EditorField[] = [
  { key: 'typeface', label: 'Tipografi judul', choices: [['modern', 'Modern'], ['editorial', 'Editorial']] },
  { key: 'spacing', label: 'Jarak antarbagian', choices: [['relaxed', 'Lapang'], ['compact', 'Rapat']] },
];
const headerFields: EditorField[] = [
  { key: 'brand', label: 'Nama merek di header', max: 48, hint: 'Kosongkan untuk memakai nama toko.' },
  { key: 'style', label: 'Gaya merek', choices: [['mark', 'Simbol dan nama'], ['text', 'Nama saja']] },
  { key: 'links', label: 'Tampilkan navigasi', check: true },
  ...actionFields,
];
const footerFields: EditorField[] = [
  { key: 'title', label: 'Nama di footer', max: 80, hint: 'Kosongkan untuk memakai nama toko.' },
  { key: 'body', label: 'Teks footer', max: 320, multiline: true },
  { key: 'email', label: 'Email footer', input: 'email', max: 120 },
  { key: 'links', label: 'Tampilkan navigasi', check: true },
  ...actionFields,
];
const pageFields: EditorField[] = [
  { key: 'title', label: 'Nama halaman', max: 60, required: true },
  { key: 'showInNav', label: 'Tampilkan halaman di menu toko', check: true },
];

function Fields({ fields, data }: { fields: readonly EditorField[]; data: Record<string, unknown> }) {
  return <>{fields.map(field => {
    const value = data[field.key];
    if (field.check) return <label class="builder-check" key={field.key}>
      <input type="checkbox" data-field={field.key} checked={Boolean(value)} />{field.label}
    </label>;
    const common = { 'data-field': field.key, required: field.required, maxLength: field.max };
    return <label class="seller-field builder-field" key={field.key}>
      <span>{field.label}</span>
      {field.choices ? <select data-field={field.key}>
        {field.choices.map(([key, name]) => <option key={key} value={key} selected={value === key}>{name}</option>)}
      </select> : field.multiline
        ? <textarea {...common} rows={3}>{typeof value === 'string' ? value : ''}</textarea>
        : <input {...common} type={field.input ?? 'text'} list={field.key === 'buttonLink' ? 'builder-links' : undefined}
          value={typeof value === 'string' ? value : ''} />}
      {field.hint && <small>{field.hint}</small>}
    </label>;
  })}</>;
}

function BlockEditor({ block }: { block: SiteBlock }) {
  const library = blockLibrary[block.type];
  const title = 'title' in block.props ? block.props.title : block.props.question;
  return <details class="builder-block" data-block={block.type} data-id={block.id}>
    <summary><strong>{library.label}</strong><span data-block-title>{title}</span></summary>
    <div class="builder-block-content">
      <label class="builder-check"><input type="checkbox" checked={block.visible} data-visible />Tampilkan bagian ini</label>
      <div class="builder-fields" data-props><Fields fields={library.fields} data={block.props} /></div>
      <div class="builder-block-actions">
        <button type="button" class="button button-outline" data-move="-1">Naik</button>
        <button type="button" class="button button-outline" data-move="1">Turun</button>
        <button type="button" class="button button-outline builder-remove" data-remove>Hapus bagian</button>
      </div>
    </div>
  </details>;
}

export function TemplateBuilder({ store, error }: { store: SellerStore; error?: string }) {
  const base = '/seller/stores/' + store.id;
  const action = base + '/builder';
  const config = store.config;
  return <Workspace store={store} current="builder">
    <PageTitle title="Template website" description="Atur halaman dan bagian toko dalam satu draf." />
    {error && <p class="seller-feedback is-error" role="alert">{error}</p>}
    {!canEditStore(store.status) ? <p class="seller-feedback">Pengaturan template tersedia saat toko berstatus Draf, Terbit, atau Dijeda.</p>
      : config.schemaVersion === 1 ? <div class="builder-template-list">
        {templates.map(template => <section class="seller-panel builder-template" key={template.id}>
          <div class="builder-template-art dark-surface" aria-hidden="true"><span>✳</span></div>
          <div class="builder-template-copy">
            <h2>{template.name}</h2><p>{template.description}</p>
            <div class="form-actions"><a href={'/templates/' + template.id} target="_blank" rel="noopener" class="button button-outline">Lihat demo ↗</a></div>
            <form action={action + '/template'} method="post">
              <input type="hidden" name="template" value={template.id} />
              <input type="hidden" name="revision" value={String(store.revision)} />
              <label class="builder-check"><input type="checkbox" name="confirm" value="yes" required />
                Terapkan template ke draf. Pengunjung melihat layout baru setelah diterbitkan.</label>
              <button class="button button-lime" type="submit">Gunakan template</button>
            </form>
          </div>
        </section>)}
      </div> : <>
        <noscript><p class="seller-feedback">Aktifkan JavaScript untuk mengatur bagian template.</p></noscript>
        <form class="seller-form builder-form" action={action} method="post" data-builder
          data-revision={store.revision} data-template={config.site.template} data-limit={siteLimits.blocksPerPage} hidden>
          <datalist id="builder-links">{config.site.pages.map(page =>
            <option key={page.slug} value={'page:' + page.slug}>{page.title}</option>
          )}</datalist>
          <div class="seller-panel builder-bar">
            <div><strong>{templates.find(template => template.id === config.site.template)?.name ?? config.site.template}</strong>
              <span class="small-text" data-draft-version>Draf v{store.revision}</span></div>
            <div class="form-actions">
              <a class="button button-outline" data-preview href={base + '/preview'}>Pratinjau</a>
              <button class="button button-lime" type="submit" data-save>Simpan draf</button>
            </div>
          </div>
          <p class="seller-feedback" data-builder-status role="status" hidden></p>
          <nav class="access-tabs builder-screens" aria-label="Panel editor">
            <button type="button" data-screen-button="page-home" aria-current="page">{config.site.pages[0].title}</button>
            {config.site.pages.slice(1).map(page => <button key={page.slug} type="button" data-screen-button={'page-' + page.slug}>{page.title}</button>)}
            <button type="button" data-screen-button="settings">Pengaturan global</button>
          </nav>
          {config.site.pages.map(page => <section key={page.slug} class="seller-panel builder-page" data-screen={'page-' + page.slug} data-page={page.slug} hidden={page.slug !== 'home'}>
            <div class="builder-page-intro">
              <h2 data-page-heading>{page.title}</h2><p>{'/t/' + store.slug + (page.slug === 'home' ? '' : '/pages/' + page.slug)}</p>
            </div>
            <div class="builder-fields" data-group="page"><Fields fields={pageFields} data={page} /></div>
            <div class="builder-list-head"><h3>Bagian halaman</h3><span data-count>{page.blocks.length}/{siteLimits.blocksPerPage}</span></div>
            <div class="builder-blocks" data-blocks>{page.blocks.map(block => <BlockEditor key={block.id} block={block} />)}</div>
            <p class="small-text" data-empty hidden={page.blocks.length > 0}>Tambahkan bagian untuk mengisi halaman ini.</p>
            <div class="builder-add">
              <label class="seller-field builder-field"><span>Jenis bagian</span><select data-add-type>
                {blockTypes.map(type => <option value={type} key={type}>{blockLibrary[type].label}</option>)}
              </select></label>
              <button type="button" class="button button-dark" data-add>Tambah bagian</button>
            </div>
          </section>)}
          <section class="seller-panel builder-page" data-screen="settings" hidden>
            <h2>Pengaturan global</h2>
            <fieldset><legend>Identitas toko</legend><div class="builder-fields" data-group="profile">
              <Fields fields={profileFields} data={{ name: store.name, focus: config.profile?.focus ?? '' }} />
            </div></fieldset>
            <fieldset><legend>Tampilan</legend>
              <div class="builder-fields" data-group="theme"><Fields fields={themeFields} data={config.theme} /></div>
              <div class="builder-fields" data-group="appearance"><Fields fields={appearanceFields} data={config.site.appearance} /></div>
            </fieldset>
            <fieldset><legend>Header</legend><div class="builder-fields" data-group="header">
              <Fields fields={headerFields} data={config.site.header} />
            </div></fieldset>
            <fieldset><legend>Footer</legend><div class="builder-fields" data-group="footer">
              <Fields fields={footerFields} data={config.site.footer} />
            </div></fieldset>
          </section>
          {blockTypes.map(type => <template key={type} data-block-template={type}>
            <BlockEditor block={{ id: '', version: 1, type, visible: true, props: blockLibrary[type].defaults } as SiteBlock} />
          </template>)}
        </form>
      </>}
  </Workspace>;
}
