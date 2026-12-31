import { html } from 'hono/html';
import { templates } from './templates';

export function TemplateGallery() {
  return html`<!doctype html>${<html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <meta name="description" content="Galeri template toko digital Kreavo: pilih template, lalu ubah tampilan dan cara kerjanya sesuka hati." />
      <title>Galeri template toko digital · Kreavo</title>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/template.css" />
    </head>
    <body class="mod-document gal-document">
      <main class="gal-shell">
        <header class="gal-top">
          <a class="gal-brand" href="/"><img src="/media/logo-mark.svg" alt="" width="30" height="30" />Kreavo</a>
          <nav class="gal-top-links" aria-label="Tautan galeri">
            <a href="/">Beranda</a>
            <a href="/seller">Ruang seller</a>
          </nav>
        </header>
        <section class="gal-hero">
          <p class="gal-eyebrow">Galeri template · {templates.length} preset</p>
          <h1>Template toko digital yang bisa dirombak total.</h1>
          <p>Mulai dari salah satu preset orisinal di bawah, lalu ubah palet warna, tipografi, sudut elemen, susunan hero, gaya kartu katalog, cara kerja pencarian dan filter, sampai halaman tambahan buatanmu sendiri di editor.</p>
        </section>
        <ul class="gal-grid">
          {templates.map(template => <li>
            <article class="gal-card">
              <a class={'gal-preview tpl-palette-' + template.palette + ' tpl-vibe-' + template.vibe} href={'/templates/' + template.id} aria-hidden="true" tabindex={-1}>
                <span class="gal-preview-bar"><i /><i /><i /></span>
                <span class="gal-preview-name">{template.name}</span>
                <span class="gal-preview-title" /><span class="gal-preview-line" /><span class="gal-preview-line is-short" />
                <span class="gal-preview-cards"><i /><i /><i /></span>
              </a>
              <div class="gal-copy">
                <p class="gal-meta"><span>{template.category}</span>{template.palette} · {template.typeface}</p>
                <h2>{template.name}</h2>
                <p>{template.tagline}</p>
                <ul class="gal-tags">{template.tags.map(tag => <li>{tag}</li>)}</ul>
                <a class="gal-action" href={'/templates/' + template.id}>Lihat demo <span aria-hidden="true">↗</span></a>
              </div>
            </article>
          </li>)}
        </ul>
        <footer class="gal-foot">
          <p>Semua template adalah preset orisinal Kreavo. Tidak memakai aset, logo, atau merek pihak ketiga.</p>
          <a href="/seller">Coba di ruang seller <span aria-hidden="true">↗</span></a>
        </footer>
      </main>
    </body>
  </html>}`;
}
