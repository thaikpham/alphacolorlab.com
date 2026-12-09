-- Lịch sử: Gallery đã gỡ khỏi web 2026-12-09, file này chỉ để tra; các bảng đã drop cùng ngày. Gallery: dự án (folder), thí sinh, ảnh. Chủ dự án chạy tay trong SQL editor của Supabase, AI không tự áp dụng.
-- Ảnh nằm trên R2 (binding GALLERY trong wrangler.jsonc); bảng chỉ giữ khóa file và EXIF.
-- Mọi đọc ghi đi qua Worker bằng khóa secret (GALLERY_SUPABASE_SECRET_KEY): bật RLS và không có policy nào, nên khóa anon không đọc ghi được gì.

create table if not exists public.gallery_projects (
  id uuid primary key default gen_random_uuid(),
  -- Tên thư mục đã dùng trong app/gallery/ không làm slug được
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug not in ('may', 'tat-ca', 'api', 'anh', 'goc')),
  name text not null,
  -- sha256 hex của mã tham dự (viết hoa, bỏ khoảng trắng). Đổi mã: update ... set access_code_hash = encode(extensions.digest(upper('MA-MOI'), 'sha256'), 'hex')
  access_code_hash text not null,
  required_model text,
  require_flash boolean not null default false,
  submit_open_at timestamptz,
  submit_close_at timestamptz,
  is_public boolean not null default false,
  -- [{ "code": "T1", "label": "Thiếu sáng" }, …]; null thì nộp tự do tới max_photos ảnh
  situations jsonb,
  max_photos int not null default 20 check (max_photos between 1 and 200),
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_contestants (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.gallery_projects(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  store text check (char_length(store) <= 120),
  -- sha256 hex của khóa ngẫu nhiên trình duyệt giữ (localStorage): cùng máy thì sửa được bài của mình
  token_hash text not null,
  created_at timestamptz not null default now(),
  unique (project_id, token_hash)
);

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.gallery_projects(id) on delete cascade,
  contestant_id uuid not null references public.gallery_contestants(id) on delete cascade,
  situation text,
  web_key text not null,
  original_key text,
  original_expires_at timestamptz,
  width int not null,
  height int not null,
  camera_model text,
  lens_model text,
  taken_at timestamptz,
  exif jsonb,
  flags text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Mỗi người một ảnh mỗi ô của cuộc thi
create unique index if not exists gallery_photos_one_per_slot on public.gallery_photos (contestant_id, situation) where situation is not null;
create index if not exists gallery_photos_project on public.gallery_photos (project_id, created_at desc);
create index if not exists gallery_photos_camera on public.gallery_photos (camera_model);

alter table public.gallery_projects enable row level security;
alter table public.gallery_contestants enable row level security;
alter table public.gallery_photos enable row level security;

-- Dự án đầu tiên. Đổi mã tham dự 'KICKOFF-SOUTH' và giờ mở/đóng trước sự kiện (giờ Việt Nam, +07).
insert into public.gallery_projects (slug, name, access_code_hash, required_model, require_flash, submit_open_at, submit_close_at, is_public, situations, max_photos)
values (
  'south-pg-di-kick-off',
  'South PG DI Kick-Off',
  encode(extensions.digest(upper('KICKOFF-SOUTH'), 'sha256'), 'hex'),
  'ZV-E10',
  true,
  null, -- ví dụ '2026-12-05 08:00+07'
  null, -- ví dụ '2026-12-05 17:00+07'
  false,
  '[{"code":"T1","label":"Thiếu sáng"},{"code":"T2","label":"Sáng mặt"},{"code":"T3","label":"Ngược sáng"},{"code":"T4","label":"Sản phẩm trên tay"},{"code":"T5","label":"Góc rộng"}]',
  5
)
on conflict (slug) do nothing;
