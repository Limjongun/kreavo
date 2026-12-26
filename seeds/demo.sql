INSERT INTO users (id, status) VALUES
  ('demo-user-larik', 'ACTIVE'),
  ('demo-user-ruang', 'ACTIVE'),
  ('demo-user-draft', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO stores (id, owner_user_id, slug, status) VALUES
  ('demo-store-larik', 'demo-user-larik', 'studio-larik', 'DRAFT'),
  ('demo-store-ruang', 'demo-user-ruang', 'ruang-rakit', 'DRAFT'),
  ('demo-store-draft', 'demo-user-draft', 'draft-demo', 'DRAFT')
ON CONFLICT (id) DO NOTHING;

INSERT INTO store_members (store_id, user_id, role) VALUES
  ('demo-store-larik', 'demo-user-larik', 'OWNER'),
  ('demo-store-ruang', 'demo-user-ruang', 'OWNER'),
  ('demo-store-draft', 'demo-user-draft', 'OWNER')
ON CONFLICT (store_id, user_id) DO NOTHING;

INSERT INTO store_revisions (id, store_id, revision_no, name, config_json) VALUES
  ('demo-revision-larik', 'demo-store-larik', 1, 'Studio Larik',
   '{"schemaVersion":1,"theme":{"accent":"violet"},"hero":{"title":"Desain untuk kerja kreatif.","description":"Paket aset digital dan jasa desain untuk kreator dan usaha kecil."}}'),
  ('demo-revision-ruang', 'demo-store-ruang', 1, 'Ruang Rakit',
   '{"schemaVersion":1,"theme":{"accent":"forest"},"hero":{"title":"Ruang kerja yang terasa pas.","description":"Konsultasi tata letak untuk ruang kerja rumahan dan studio kecil."}}')
ON CONFLICT (id) DO NOTHING;

INSERT INTO store_drafts (store_id, revision_no, config_json) VALUES
  ('demo-store-larik', 2, '{"schemaVersion":1,"theme":{"accent":"forest"},"hero":{"title":"Judul draf internal","description":"Hanya untuk pengujian bahwa draf tetap privat."}}'),
  ('demo-store-draft', 1, '{"schemaVersion":1,"theme":{"accent":"violet"},"hero":{"title":"Etalase belum terbit","description":"Fixture privat untuk pengujian."}}')
ON CONFLICT (store_id) DO NOTHING;

UPDATE stores SET status = 'LIVE', published_revision_id = 'demo-revision-larik'
WHERE id = 'demo-store-larik' AND status = 'DRAFT' AND published_revision_id IS NULL;
UPDATE stores SET status = 'LIVE', published_revision_id = 'demo-revision-ruang'
WHERE id = 'demo-store-ruang' AND status = 'DRAFT' AND published_revision_id IS NULL;

INSERT INTO offers (id, store_id, slug, name, description, type, status, price_idr) VALUES
  ('demo-offer-larik-vector', 'demo-store-larik', 'paket-vektor', 'Paket Vektor',
   'Koleksi bentuk dan ikon untuk materi promosi digital.', 'DIGITAL', 'PUBLISHED', 49000),
  ('demo-offer-larik-design', 'demo-store-larik', 'desain-poster', 'Desain Poster',
   'Satu konsep poster untuk acara komunitas atau promosi usaha.', 'FIXED_SERVICE', 'PUBLISHED', 180000),
  ('demo-offer-ruang-consult', 'demo-store-ruang', 'konsultasi-layout', 'Konsultasi Layout',
   'Sesi diskusi untuk memetakan kebutuhan dan alur kerja di ruanganmu.', 'FIXED_SERVICE', 'PUBLISHED', 125000),
  ('demo-offer-larik-draft', 'demo-store-larik', 'paket-rahasia', 'Penawaran Draf',
   'Fixture privat untuk pengujian.', 'DIGITAL', 'DRAFT', 1000),
  ('demo-offer-draft-store', 'demo-store-draft', 'kelas-contoh', 'Kelas Contoh',
   'Fixture untuk menguji toko yang belum terbit.', 'DIGITAL', 'PUBLISHED', 15000)
ON CONFLICT (id) DO NOTHING;
