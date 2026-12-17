-- CampusWash Supabase Schema & Realtime Configuration
-- Run this script in your Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Students
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  roll_no text unique not null,
  full_name text not null,
  hostel_name text not null,
  hostel_wing text not null,
  room_no text not null,
  assigned_bag_id text not null,
  express_passes int not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Laundry Bags
create table if not exists public.laundry_bags (
  id text primary key, -- e.g. 'B-104'
  student_roll_no text references public.students(roll_no) on delete set null,
  student_name text not null,
  hostel text not null,
  wing text not null,
  room_no text not null,
  item_count int not null default 0,
  wash_mode text not null,
  care_tags text[] not null default '{}',
  urgent_express boolean not null default false,
  urgent_note text,
  has_express_paid_item boolean not null default false,
  status text not null default 'Received',
  slot_label text not null,
  submitted_at text not null,
  expected_ready_at text not null,
  eta_label text not null,
  pickup_pin text not null,
  counter_label text,
  delay_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_laundry_bags_room_no on public.laundry_bags (room_no);
create index if not exists idx_laundry_bags_status on public.laundry_bags (status);
create index if not exists idx_laundry_bags_student_roll on public.laundry_bags (student_roll_no);

-- 3. Bag Items
create table if not exists public.bag_items (
  id text primary key,
  bag_id text not null references public.laundry_bags(id) on delete cascade,
  name text not null,
  qty int not null default 1,
  stage text not null default 'Pending', -- 'Pending' | 'Washing' | 'Drying' | 'Ironing' | 'Ready'
  express_paid boolean not null default false,
  early_pickup_requested boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_bag_items_bag_id on public.bag_items (bag_id);

-- 4. Pickup Slots
create table if not exists public.pickup_slots (
  id text primary key,
  day_key text not null, -- 'today' | 'tomorrow' | ISO date
  day_label text not null,
  window_label text not null,
  hostel_block text not null,
  booked int not null default 0,
  capacity int not null default 40,
  booked_by_rooms text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 5. Messages ("Ping Bhaiya")
create table if not exists public.messages (
  id text primary key,
  sender text not null, -- 'student' | 'bhaiya'
  sender_name text not null,
  bag_ref text,
  room_no text,
  text text not null,
  timestamp_label text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_created_at on public.messages (created_at);

-- 6. Concerns & Tickets
create table if not exists public.concerns (
  id text primary key,
  bag_id text not null references public.laundry_bags(id) on delete cascade,
  room_no text not null,
  student_name text not null,
  category text not null,
  description text not null,
  photo_preview_label text,
  status text not null default 'Open', -- 'Open' | 'Under Review' | 'Resolved'
  staff_reply text,
  priority_tag text, -- e.g. 'WRONG BAG SWAP' | '₹10 EXPRESS' | 'EARLY PICKUP'
  swap_stage text, -- 'Swap Requested' | 'Staff Verifying' | 'Resolved'
  created_at_label text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_concerns_bag_id on public.concerns (bag_id);
create index if not exists idx_concerns_status on public.concerns (status);

-- 7. Delay Broadcasts
create table if not exists public.delay_broadcasts (
  id text primary key,
  title text not null,
  reason text not null,
  target_wing text not null default 'All Wings',
  extra_delay_hours numeric(4,1) not null default 1.5,
  revised_eta text not null,
  severity text not null default 'urgent',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Notifications
create table if not exists public.notifications (
  id text primary key,
  target_role text not null default 'student', -- 'student' | 'admin' | 'all'
  title text not null,
  body text not null,
  timestamp_label text not null,
  tone text not null default 'info', -- 'ready' | 'urgent' | 'info'
  read boolean not null default false,
  target_tab text not null default 'dashboard',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on all public tables
alter table public.students enable row level security;
alter table public.laundry_bags enable row level security;
alter table public.bag_items enable row level security;
alter table public.pickup_slots enable row level security;
alter table public.messages enable row level security;
alter table public.concerns enable row level security;
alter table public.delay_broadcasts enable row level security;
alter table public.notifications enable row level security;

-- Demo-mode open policies for anon & authenticated clients
-- (Replace with auth.uid()-scoped policies when adding Supabase Auth login)
create policy "campuswash_demo_students" on public.students for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_bags" on public.laundry_bags for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_bag_items" on public.bag_items for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_slots" on public.pickup_slots for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_messages" on public.messages for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_concerns" on public.concerns for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_broadcasts" on public.delay_broadcasts for all to anon, authenticated using (true) with check (true);
create policy "campuswash_demo_notifications" on public.notifications for all to anon, authenticated using (true) with check (true);

-- Enable Supabase Realtime on live tables
alter publication supabase_realtime add table public.laundry_bags;
alter publication supabase_realtime add table public.bag_items;
alter publication supabase_realtime add table public.pickup_slots;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.concerns;
alter publication supabase_realtime add table public.delay_broadcasts;
alter publication supabase_realtime add table public.notifications;
