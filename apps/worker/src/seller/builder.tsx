import { siteLimits, type BlockType, type SiteBlock, type SitePage } from '../../../../packages/contracts/site-builder';
import { actionFields, blockLibrary, blueprintPage, pageBlueprints, templates, type EditorField } from '../stores/templates';
import { canEditStore, type SellerStore } from './stores';
import { PageTitle, Workspace } from './workbench';

const blockTypes = Object.keys(blockLibrary) as BlockType[];

const profileFields: EditorField[] = [
  { key: 'name', label: 'Nama toko', max: 100, required: true },
  { key: 'focus', label: 'Fokus toko', choices: [['', 'Belum dipilih'], ['digital', 'Produk digital'], ['services', 'Jasa'], ['hybrid', 'Produk dan jasa']] },
];
const themeFields: EditorField[] = [
  { key: 'accent', label: 'Aksen warna', choices: [['violet', 'Aksen utama'], ['forest', 'Aksen alternatif']] },
];
const appearanceFields: EditorField[] = [
  { key: 'typeface', label: 'Tipografi judul', choices: [['modern', 'Modern (sans)'], ['editorial', 'Editorial (serif)'], ['tech', 'Teknis (mono)'], ['soft', 'Lembut (rounded)'], ['heavy', 'Berat (display)'], ['classic', 'Klasik (Georgia)']] },
  { key: 'palette', label: 'Palet warna', choices: [
    ['sky', 'Langit · biru–lime'], ['paper', 'Kertas · krem–terakota'], ['coral', 'Koral · hangat'], ['volt', 'Volt · lime–hitam'],
    ['midnight', 'Midnight · gelap'], ['ocean', 'Samudra · teal'], ['grove', 'Rimba · hijau'], ['berry', 'Beri · ungu–merah muda'],
    ['neon', 'Neon · gelap sian–magenta'], ['rose', 'Mawar · krem–beri'], ['lilac', 'Lila · lavender–koral'], ['mint', 'Mint · teh–koral'],
    ['noir', 'Noir · monokrom–merah'], ['ember', 'Bara · gelap oranye'], ['slate', 'Sabak · abu–biru'], ['candy', 'Permen · merah muda–biru'],
    ['cobalt', 'Kobalt · biru listrik'], ['paprika', 'Paprika · krem–tomat'], ['archipelago', 'Nusantara · teal–pasir'], ['signal', 'Sinyal · oranye–hitam'],
    ['flashcard', 'Kartu kata · biru–kuning'], ['botanical', 'Botani · ivory–sage'], ['blueprint', 'Cetak biru · biru–lime'], ['still', 'Tenang · sage–fog'],
    ['riso', 'Riso · pink–biru'], ['gallery', 'Galeri · ultramarine'], ['vinyl', 'Vinyl · krem–oranye'], ['classified', 'Klasifikasi · koran–merah'],
    ['dawn', 'Fajar · lavender–persik'], ['pop', 'Pop · tangerine–biru'], ['ledger', 'Buku kas · hijau–emas'], ['sheet', 'Spreadsheet · hijau'],
    ['timeline', 'Linimasa · kuning–hitam'], ['blush', 'Perona · rose–violet'], ['draft', 'Sketsa · terakota–biru'], ['crayon', 'Krayon · ceria'],
    ['headline', 'Headline · oranye–hitam'], ['sticker', 'Stiker · violet–pink'], ['bone', 'Tulang · netral–tanah'], ['motif', 'Motif · karang–biru'],
    ['panggung', 'Panggung · burgundy–emas'],
    ['kebun', 'Kebun · hijau–terakota'], ['espresso', 'Espresso · cokelat gelap'], ['darkroom', 'Darkroom · hitam–merah'],
    ['langit', 'Langit · indigo–emas'], ['catur', 'Catur · hijau–krem'], ['kapur', 'Kapur · papan tulis'],
    ['sinema', 'Sinema · merah–ivory'], ['kayu', 'Kayu · walnut–krem'], ['aqua', 'Aqua · teal–karang'],
    ['atelier', 'Atelier · wine–sage'], ['sunburst', 'Sunburst · oranye–krem'], ['ujian', 'Ujian · biru–stabilo'],
    ['ikon', 'Ikon · biru–pink'], ['presentasi', 'Presentasi · violet–mint'], ['tinta', 'Tinta · kertas–terakota'],
    ['pet', 'Pet · teal–kuning'], ['zamrud', 'Zamrud · hijau–emas'], ['manuskrip', 'Manuskrip · navy–pena merah'],
    ['siaran', 'Siaran · magenta–sian'], ['kartu', 'Kartu · teal–marigold'], ['karier', 'Karier · navy–amber'],
    ['kantor', 'Kantor · manila–biru'], ['rajut', 'Rajut · rust–mustard'], ['glam', 'Glam · hitam–fuchsia'],
  ] },
  { key: 'radius', label: 'Sudut elemen', choices: [['soft', 'Lembut'], ['sharp', 'Tegas'], ['round', 'Membulat']] },
  { key: 'spacing', label: 'Jarak antarbagian', choices: [['relaxed', 'Lapang'], ['compact', 'Rapat']] },
  { key: 'motion', label: 'Animasi halaman', choices: [['full', 'Aktif'], ['subtle', 'Halus']] },
];
const headerFields: EditorField[] = [
  { key: 'brand', label: 'Nama merek di header', max: 48, hint: 'Kosongkan untuk memakai nama toko.' },
  { key: 'style', label: 'Gaya merek', choices: [['mark', 'Monogram dan nama'], ['text', 'Nama saja']] },
  { key: 'links', label: 'Tampilkan navigasi', check: true },
  { key: 'sticky', label: 'Header menempel saat halaman digulir', check: true },
  ...actionFields,
];
const announcementFields: EditorField[] = [
  { key: 'text', label: 'Teks pengumuman', max: 140, hint: 'Kosongkan untuk menyembunyikan bilah pengumuman di atas header.' },
  { key: 'tone', label: 'Warna bilah', choices: [['ink', 'Kontras'], ['accent', 'Aksen'], ['soft', 'Lembut']] },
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

function ItemField({ field, value }: { field: EditorField; value: string }) {
  return <label class="seller-field builder-field">
    <span>{field.label}</span>
    {field.multiline
      ? <textarea data-item-field={field.key} required={field.required} maxLength={field.max} rows={2}>{value}</textarea>
      : <input data-item-field={field.key} required={field.required} maxLength={field.max} type="text" value={value} />}
    {field.hint && <small>{field.hint}</small>}
  </label>;
}

function ListEditor({ field, items }: { field: EditorField; items: Array<Record<string, unknown>> }) {
  const itemFields = field.itemFields ?? [];
  const defaults = field.itemDefaults ?? {};
  const min = field.minItems ?? 0;
  const max = field.maxItems ?? siteLimits.listItems;
  const removeLabel = 'Hapus ' + field.label.toLowerCase();
  return <fieldset class="builder-list" data-list={field.key} data-min={String(min)} data-max={String(max)}>
    <legend>{field.label}</legend>
    {field.hint && <small class="builder-list-hint">{field.hint}</small>}
    <div class="builder-list-items" data-list-items>
      {items.map((item, index) => <div class="builder-list-item" data-list-item key={index}>
        <div class="builder-fields">
          {itemFields.map(sub => <ItemField key={sub.key} field={sub} value={typeof item[sub.key] === 'string' ? item[sub.key] as string : ''} />)}
        </div>
        <button type="button" class="button button-outline builder-remove builder-list-remove" data-list-remove aria-label={removeLabel}>Hapus</button>
      </div>)}
    </div>
    <template data-list-template>
      <div class="builder-list-item" data-list-item>
        <div class="builder-fields">
          {itemFields.map(sub => <ItemField key={sub.key} field={sub} value={defaults[sub.key] ?? ''} />)}
        </div>
        <button type="button" class="button button-outline builder-remove builder-list-remove" data-list-remove aria-label={removeLabel}>Hapus</button>
      </div>
    </template>
    <button type="button" class="button button-outline builder-list-add" data-list-add>Tambah {field.label.toLowerCase()}</button>
  </fieldset>;
}

function Fields({ fields, data }: { fields: readonly EditorField[]; data: Record<string, unknown> }) {
  return <>{fields.map(field => {
    const value = data[field.key];
    if (field.kind === 'list') {
      return <ListEditor key={field.key} field={field} items={Array.isArray(value) ? value as Array<Record<string, unknown>> : []} />;
    }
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

function blockTitle(block: SiteBlock) {
  const props = block.props as Record<string, unknown>;
  const candidate = props.title || props.question || props.offer;
  if (typeof candidate === 'string' && candidate.trim()) return candidate;
  return block.type === 'spotlight' ? 'Penawaran pertama di katalog' : 'Tanpa judul';
}

function BlockEditor({ block }: { block: SiteBlock }) {
  const library = blockLibrary[block.type];
  return <details class="builder-block" data-block={block.type} data-id={block.id}>
    <summary><strong>{library.label}</strong><span data-block-title>{blockTitle(block)}</span></summary>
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

function PagePanel({ store, page, hidden, home = false }: { store: SellerStore; page: SitePage; hidden?: boolean; home?: boolean }) {
  const isHome = home || page.slug === 'home';
  const url = '/t/' + store.slug + (page.slug === 'home' ? '' : '/pages/' + (page.slug || '...'));
  return <section class="seller-panel builder-page" data-screen={'page-' + page.slug} data-page={page.slug} hidden={hidden}>
    <div class="builder-page-intro">
      <div><h2 data-page-heading>{page.title}</h2><p data-page-url>{url}</p></div>
      {!isHome && <div class="builder-page-tools">
        <button type="button" class="button button-outline" data-page-move="-1">Geser kiri</button>
        <button type="button" class="button button-outline" data-page-move="1">Geser kanan</button>
        <button type="button" class="button button-outline builder-remove" data-page-remove>Hapus halaman</button>
      </div>}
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
  </section>;
}

function TemplateChooser({ store, action, mode }: { store: SellerStore; action: string; mode: 'apply' | 'switch' }) {
  return <div class="builder-template-list">
    {templates.map(template => {
      const current = store.config.schemaVersion === 2 && store.config.site.template === template.id;
      return <section class={'seller-panel builder-template' + (current ? ' is-current' : '')} key={template.id}>
        <a class={'builder-template-art tpl-palette-' + template.palette + ' tpl-vibe-' + template.vibe}
          href={'/templates/' + template.id} target="_blank" rel="noopener" aria-label={'Lihat demo ' + template.name + ' di tab baru'}>
          <span class="tpl-mock-bar"><i /><i /><i /></span>
          <span class="tpl-mock-body">
            <i class="tpl-mock-title" /><i class="tpl-mock-line" /><i class="tpl-mock-line is-short" />
            <span class="tpl-mock-cards"><i /><i /><i /></span>
          </span>
          <span class="tpl-mock-name">{template.name}</span>
        </a>
        <div class="builder-template-copy">
          <p class="builder-template-meta"><span>{template.category}</span>
            {current && <b>Sedang dipakai</b>}<em>{template.palette} · {template.typeface}</em></p>
          <h2>{template.name}</h2>
          <p class="builder-template-tagline">{template.tagline}</p>
          <p>{template.description}</p>
          <ul class="builder-template-tags">{template.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
          <div class="form-actions">
            <a href={'/templates/' + template.id} target="_blank" rel="noopener" class="button button-outline">Lihat demo ↗</a>
          </div>
          <form action={action + '/template'} method="post">
            <input type="hidden" name="template" value={template.id} />
            <input type="hidden" name="revision" value={String(store.revision)} />
            <label class="builder-check"><input type="checkbox" name="confirm" value="yes" required />
              {mode === 'apply'
                ? 'Terapkan template ke draf. Pengunjung melihat layout baru setelah diterbitkan.'
                : 'Ganti seluruh halaman dan bagian draf dengan komposisi template ini. Profil dan aksen toko tetap dipakai.'}</label>
            <button class="button button-lime" type="submit" disabled={current}>{mode === 'apply' ? 'Gunakan template' : current ? 'Template aktif' : 'Ganti template'}</button>
          </form>
        </div>
      </section>;
    })}
  </div>;
}

export function TemplateGalleryPage({ store, error }: { store: SellerStore; error?: string }) {
  const base = '/seller/stores/' + store.id;
  return <Workspace store={store} current="builder">
    <PageTitle title="Galeri template" description="Pilih template digital product, lalu sesuaikan semuanya di editor." />
    <div class="form-actions">
      <a class="button button-outline" href={base + '/builder'}>← Kembali ke editor</a>
      <a class="button button-outline" href="/templates" target="_blank" rel="noopener">Buka galeri publik ↗</a>
    </div>
    {error && <p class="seller-feedback is-error" role="alert">{error}</p>}
    {canEditStore(store.status)
      ? <TemplateChooser store={store} action={base + '/builder'} mode={store.config.schemaVersion === 2 ? 'switch' : 'apply'} />
      : <p class="seller-feedback">Template tersedia saat toko berstatus Draf, Terbit, atau Dijeda.</p>}
  </Workspace>;
}

export function TemplateBuilder({ store, error }: { store: SellerStore; error?: string }) {
  const base = '/seller/stores/' + store.id;
  const action = base + '/builder';
  const config = store.config;
  return <Workspace store={store} current="builder">
    <PageTitle title="Template website" description="Pilih template atau susun halaman dan bagian toko sendiri dalam satu draf." />
    {error && <p class="seller-feedback is-error" role="alert">{error}</p>}
    {!canEditStore(store.status) ? <p class="seller-feedback">Pengaturan template tersedia saat toko berstatus Draf, Terbit, atau Dijeda.</p>
      : config.schemaVersion === 1 ? <TemplateChooser store={store} action={action} mode="apply" />
      : <>
        <noscript><p class="seller-feedback">Aktifkan JavaScript untuk mengatur bagian template.</p></noscript>
        <form class="seller-form builder-form" action={action} method="post" data-builder
          data-revision={store.revision} data-template={config.site.template} data-slug={store.slug}
          data-limit={siteLimits.blocksPerPage} data-page-limit={siteLimits.pages} hidden>
          <datalist id="builder-links">{config.site.pages.map(page =>
            <option key={page.slug} value={'page:' + page.slug}>{page.title}</option>
          )}</datalist>
          <div class="seller-panel builder-bar">
            <div><strong>{templates.find(template => template.id === config.site.template)?.name ?? config.site.template}</strong>
              <span class="small-text" data-draft-version>Draf v{store.revision}</span></div>
            <div class="form-actions builder-bar-actions">
              <a class="button button-outline" href={base + '/builder/templates'}>Ganti template</a>
              <a class="button button-outline" data-preview href={base + '/preview'}>Pratinjau</a>
              <button class="button button-lime" type="submit" data-save>Simpan draf</button>
            </div>
          </div>
          <p class="seller-feedback" data-builder-status role="status" hidden></p>
          <nav class="access-tabs builder-screens" data-screen-nav aria-label="Panel editor">
            {config.site.pages.map((page, index) => <button key={page.slug} type="button" data-screen-button={'page-' + page.slug}
              data-page-tab aria-current={index === 0 ? 'page' : undefined}>{page.title}</button>)}
            <button type="button" data-screen-button="settings">Pengaturan global</button>
            <button type="button" data-screen-button="new-page">+ Halaman</button>
          </nav>
          {config.site.pages.map((page, index) => <PagePanel key={page.slug} store={store} page={page} hidden={index !== 0} home={index === 0} />)}
          <section class="seller-panel builder-page" data-screen="settings" hidden>
            <h2>Pengaturan global</h2>
            <fieldset><legend>Identitas toko</legend><div class="builder-fields" data-group="profile">
              <Fields fields={profileFields} data={{ name: store.name, focus: config.profile?.focus ?? '' }} />
            </div></fieldset>
            <fieldset><legend>Tampilan</legend>
              <div class="builder-fields" data-group="theme"><Fields fields={themeFields} data={config.theme} /></div>
              <div class="builder-fields builder-fields-gap" data-group="appearance"><Fields fields={appearanceFields} data={config.site.appearance} /></div>
            </fieldset>
            <fieldset><legend>Pengumuman</legend><div class="builder-fields" data-group="announcement">
              <Fields fields={announcementFields} data={config.site.announcement ?? { text: '', tone: 'ink', buttonLabel: '', buttonLink: '' }} />
            </div></fieldset>
            <fieldset><legend>Header</legend><div class="builder-fields" data-group="header">
              <Fields fields={headerFields} data={config.site.header} />
            </div></fieldset>
            <fieldset><legend>Footer</legend><div class="builder-fields" data-group="footer">
              <Fields fields={footerFields} data={config.site.footer} />
            </div></fieldset>
          </section>
          <section class="seller-panel builder-page" data-screen="new-page" hidden>
            <h2>Tambah halaman</h2>
            <p class="small-text">Halaman baru bisa diisi bagian apa pun setelah ditambahkan. Maksimal {siteLimits.pages} halaman termasuk Beranda.</p>
            <div class="builder-fields builder-new-page">
              <label class="seller-field builder-field"><span>Nama halaman</span>
                <input type="text" maxLength={60} data-new-page-title placeholder="Contoh: Koleksi" /></label>
              <label class="seller-field builder-field"><span>Alamat halaman</span>
                <input type="text" maxLength={32} data-new-page-slug placeholder="koleksi" />
                <small>Huruf kecil, angka, dan tanda hubung. Alamat tidak bisa diubah setelah halaman ditambahkan.</small></label>
              <label class="seller-field builder-field"><span>Mulai dari</span><select data-new-page-blueprint>
                {pageBlueprints.map(blueprint => <option key={blueprint.id} value={blueprint.id}>{blueprint.label}</option>)}
              </select></label>
            </div>
            <p class="seller-feedback is-error" data-new-page-error role="alert" hidden></p>
            <div class="form-actions"><button type="button" class="button button-lime" data-page-add>Tambah halaman</button></div>
          </section>
          {blockTypes.map(type => <template key={type} data-block-template={type}>
            <BlockEditor block={{ id: '', version: 1, type, visible: true, props: blockLibrary[type].defaults } as SiteBlock} />
          </template>)}
          {pageBlueprints.map(blueprint => <template key={blueprint.id} data-page-template={blueprint.id}>
            <PagePanel store={store} page={blueprintPage(blueprint.id, '')} hidden />
          </template>)}
        </form>
      </>}
  </Workspace>;
}
