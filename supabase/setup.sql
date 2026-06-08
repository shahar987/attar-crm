-- ============================================================
--  א.עטר קוסמטיקה CRM — Supabase setup
--  Run this ONCE in the Supabase dashboard → SQL Editor → New query.
--  It creates all tables, enables Row Level Security (authenticated
--  users get full access), and seeds the demo data.
--  Safe to re-run: it drops and recreates everything.
-- ============================================================

-- ── Clean slate ──────────────────────────────────────────────
drop table if exists customer_samples cascade;
drop table if exists customer_products cascade;
drop table if exists samples cascade;
drop table if exists products cascade;
drop table if exists customers cascade;
drop table if exists material_names cascade;
drop table if exists shades cascade;
drop table if exists categories cascade;
drop table if exists activities cascade;

-- ── Taxonomy ─────────────────────────────────────────────────
create table categories     (id serial primary key, name text not null);
create table shades         (id serial primary key, name text not null);
create table material_names (id serial primary key, name text not null);

-- ── Customers ────────────────────────────────────────────────
create table customers (
  id           serial primary key,
  full_name    text not null,
  company_name text not null,
  phone        text not null,
  status       text not null default 'פוטנציאלי'
);

-- ── Products ─────────────────────────────────────────────────
create table products (
  id               serial primary key,
  name             text not null,
  production_name  text,
  client_name      text,
  batch_number     text,
  notes            text,
  category_id      integer references categories(id)     on delete set null,
  shade_id         integer references shades(id)         on delete set null,
  material_name_id integer references material_names(id) on delete set null,
  texture          text,
  packaging        text
);

-- ── Samples ──────────────────────────────────────────────────
create table samples (
  id              serial primary key,
  name            text not null,
  production_name text,
  client_name     text,
  batch_number    text,
  product_id      integer references products(id) on delete cascade,
  feedback_status text not null default 'ממתין לפידבק'
);

-- ── Link tables ──────────────────────────────────────────────
create table customer_products (
  id              serial primary key,
  customer_id     integer not null references customers(id) on delete cascade,
  product_id      integer not null references products(id)  on delete cascade,
  production_date date
);

create table customer_samples (
  id            serial primary key,
  customer_id   integer not null references customers(id) on delete cascade,
  sample_id     integer not null references samples(id)   on delete cascade,
  delivery_date date
);

-- ── Activity log ─────────────────────────────────────────────
create table activities (
  id         serial primary key,
  type       text,
  text       text,
  detail     text,
  time       text,
  icon       text,
  created_at timestamptz not null default now()
);

-- ============================================================
--  Row Level Security — authenticated users get full access.
--  (Internal shared CRM. Anonymous users see nothing.)
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'categories','shades','material_names','customers','products',
    'samples','customer_products','customer_samples','activities'
  ] loop
    execute format('alter table %I enable row level security;', t);
    execute format('drop policy if exists "auth full access" on %I;', t);
    execute format(
      'create policy "auth full access" on %I for all to authenticated using (true) with check (true);', t
    );
  end loop;
end $$;

-- ============================================================
--  Seed data (mirrors the prototype's demo content)
-- ============================================================

insert into categories (id, name) values
  (1,'שפתיים'),(2,'עיניים'),(3,'פנים'),(4,'גוף'),(5,'שיער');

insert into shades (id, name) values
  (1,'ורוד עמוק'),(2,'אדום קלאסי'),(3,'ניוד טבעי'),(4,'ברונזה'),(5,'בורדו'),
  (6,'קורל'),(7,'שחור'),(8,'חום כהה'),(9,'לבן פנינה'),(10,'זהב ורדרד');

insert into material_names (id, name) values
  (1,'שמן ארגן'),(2,'היאלורוניק אסיד'),(3,'קולגן'),(4,'ויטמין E'),
  (5,'שמן ורדים'),(6,'נאנו VC'),(7,'קרטין'),(8,'שמן אבוקדו');

insert into customers (id, full_name, company_name, phone, status) values
  (1,'שרה לוי','מכון יופי שרה','054-1234567','פעיל'),
  (2,'רחל כהן','קוסמטיקה רחל','052-9876543','פעיל'),
  (3,'מיכל אברהם','ביוטי מיכל','050-5555555','רדום'),
  (4,'דנה ברק','מכון ספא דנה','053-7777777','פוטנציאלי'),
  (5,'יעל גולן','יעל מכון יופי','058-4444444','פעיל'),
  (6,'נועה שמיר','ביוטי נועה','054-3333333','פעיל'),
  (7,'אורית פרץ','קוסמטיקה אורית','052-2222222','רדום'),
  (8,'תמר גרוס','ספא תמר','050-8888888','פוטנציאלי'),
  (9,'הדר מזרחי','מכון יופי הדר','053-1111111','פעיל'),
  (10,'אלה ריבקין','אלה קוסמטיקה','058-6666666','פעיל'),
  (11,'גלי שרון','גלי ספא ויופי','054-9090909','פוטנציאלי'),
  (12,'רינת אוחיון','מכון רינת לאסתטיקה','052-8080808','פעיל');

insert into products (id, name, production_name, client_name, batch_number, category_id, shade_id, material_name_id, texture, packaging, notes) values
  (1,'שפתון קטיפה רוז','LIP-VLV-001','מכון יופי שרה','BTH-2024-001',1,1,1,'קרם','אודם סטיק','נוסחה עם שמן ארגן לשמירה על לחות'),
  (2,'ליפגלוס ברק קורל','LIP-GLS-002','קוסמטיקה רחל','BTH-2024-002',1,6,5,'נוזלי-סמיך','ליפגלוס',''),
  (3,'פאונדיישן אוויר ניוד','FND-AIR-003','ספא תמר','BTH-2024-003',3,3,2,'נוזלי-דליל','בקבוק','הגנת SPF 30'),
  (4,'אייליינר עמיד שחור','EYE-LNR-004','קוסמטיקה אורית','BTH-2024-004',2,7,4,'נוזלי-בינוני','קונסילר','עמיד 24 שעות'),
  (5,'פודרה זהב נצנצים','PWD-GLD-005','יעל מכון יופי','BTH-2024-005',3,10,4,'אבקה','מייקאפ','אפקט מנצנץ'),
  (6,'קונסילר כיסוי מלא','CNS-CVR-006','מכון יופי הדר','BTH-2024-006',3,3,3,'קרם','קונסילר','כיסוי מלא מחזיק כל היום'),
  (7,'מסקרה נפח שחורה','MSC-VOL-007','אלה קוסמטיקה','BTH-2024-007',2,7,6,'דחוס','מעבדה',''),
  (8,'קרם לחות ורדים','CRM-RSE-008','ביוטי נועה','BTH-2024-008',3,9,5,'קרם','צנצנת','שיפור טקסטורת העור'),
  (9,'ריז'' שפתיים בורדו','LIP-RGE-009','גלי ספא ויופי','BTH-2024-009',1,5,1,'דחוס','אודם סטיק',''),
  (10,'פאנצ''ר עיניים ברונזה','EYE-BRZ-010','מכון רינת לאסתטיקה','BTH-2024-010',2,4,8,'אבקה','מייקאפ','');

insert into samples (id, name, production_name, client_name, batch_number, product_id, feedback_status) values
  (1,'דוגמה שפתון קטיפה','שפתון קטיפה ורוד','מכון יופי שרה','SMP-2024-001',1,'ממתין לפידבק'),
  (2,'דוגמה ליפגלוס קורל','גלוס ברק קורל','קוסמטיקה רחל','SMP-2024-002',2,'אושר'),
  (3,'דוגמה פאונדיישן ניוד','בסיס אוויר ניוד','ספא תמר','SMP-2024-003',3,'ממתין לפידבק'),
  (4,'דוגמה אייליינר שחור','אייליינר שחור 24h','קוסמטיקה אורית','SMP-2024-004',4,'נדחה'),
  (5,'דוגמה פודרה זהב','פודרה זהב נצנצים','יעל מכון יופי','SMP-2024-005',5,'דורש תיקון מעבדה'),
  (6,'דוגמה קונסילר','קונסילר כיסוי מלא','מכון יופי הדר','SMP-2024-006',6,'אושר'),
  (7,'דוגמה מסקרה','מסקרה נפח שחורה','אלה קוסמטיקה','SMP-2024-007',7,'ממתין לפידבק'),
  (8,'דוגמה קרם ורדים','קרם לחות ורדים','ביוטי נועה','SMP-2024-008',8,'ממתין לפידבק'),
  (9,'דוגמה ריז'' בורדו','ריז'' שפתיים בורדו','גלי ספא ויופי','SMP-2024-009',9,'אושר'),
  (10,'דוגמה פאנצ''ר ברונזה','פאנצ''ר ברונזה','מכון רינת לאסתטיקה','SMP-2024-010',10,'ממתין לפידבק');

insert into customer_products (customer_id, product_id, production_date) values
  (1,1,'2024-03-15'),(1,3,'2024-04-10'),(1,5,'2024-04-12'),
  (2,2,'2024-03-20'),(2,4,'2024-04-01'),
  (3,1,'2024-02-28'),(3,6,'2024-03-08'),
  (4,3,'2024-04-15'),
  (5,5,'2024-03-10'),(5,7,'2024-04-20'),(5,8,'2024-04-25'),
  (6,2,'2024-03-05'),(6,1,'2024-03-18'),
  (7,4,'2024-02-15'),
  (8,3,'2024-04-08'),(8,8,'2024-04-30'),
  (9,5,'2024-03-30'),(9,6,'2024-04-22'),
  (10,1,'2024-04-18'),(10,2,'2024-05-02'),(10,7,'2024-05-05'),
  (11,9,'2024-05-10'),
  (12,10,'2024-04-30'),(12,3,'2024-05-12');

insert into customer_samples (customer_id, sample_id, delivery_date) values
  (1,1,'2024-03-15'),(1,3,'2024-04-10'),
  (2,2,'2024-03-20'),(2,4,'2024-04-01'),
  (3,1,'2024-02-28'),
  (4,5,'2024-04-15'),
  (5,6,'2024-03-10'),(5,7,'2024-04-20'),
  (6,2,'2024-03-05'),(6,8,'2024-04-25'),
  (7,4,'2024-02-15'),
  (8,3,'2024-04-08'),
  (9,5,'2024-03-30'),(9,7,'2024-04-22'),
  (10,8,'2024-04-18'),(10,10,'2024-05-02'),
  (11,9,'2024-05-10'),
  (12,3,'2024-04-30');

-- Activities — inserted oldest→newest so the newest gets the highest id
-- (the app shows them ordered by id descending).
insert into activities (type, text, detail, time, icon) values
  ('sample',  'דורש תיקון מעבדה',   'אייליינר עמיד שחור', 'לפני יומיים',  'flask'),
  ('customer','פרטי לקוח עודכנו',    'רחל כהן',            'אתמול',        'edit'),
  ('sample',  'דוגמה נשלחה ללקוח',  'פודרה זהב נצנצים',   'אתמול',        'package'),
  ('product', 'מוצר חדש נוסף',       'קרם לחות ורדים',     'לפני 5 שעות',  'tag'),
  ('sample',  'דוגמה אושרה',         'ליפגלוס קורל',       'לפני 3 שעות',  'check'),
  ('customer','לקוחה חדשה נוספה',    'שרה לוי',            'לפני 2 שעות',  'user');

-- ── Fix sequences after explicit-id inserts ──────────────────
select setval(pg_get_serial_sequence('categories','id'),     (select max(id) from categories));
select setval(pg_get_serial_sequence('shades','id'),         (select max(id) from shades));
select setval(pg_get_serial_sequence('material_names','id'), (select max(id) from material_names));
select setval(pg_get_serial_sequence('customers','id'),      (select max(id) from customers));
select setval(pg_get_serial_sequence('products','id'),       (select max(id) from products));
select setval(pg_get_serial_sequence('samples','id'),        (select max(id) from samples));

-- Done. Now create a login user in Authentication → Users, then deploy.
