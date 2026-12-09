-- শিক্ষাসেতু: প্রতিষ্ঠান, সদস্য, আমন্ত্রণ ও তথ্যের টেবিল + নিরাপত্তা নিয়ম (RLS)
-- Supabase > SQL Editor-এ পুরোটা পেস্ট করে Run করুন।

-- ১. টেবিল ---------------------------------------------------------------

create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,              -- প্রতিষ্ঠান কোড (ছোট হাতের)
  name text not null,
  owner_id uuid references auth.users on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.members (
  institution_id uuid references public.institutions on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role text not null check (role in ('admin','teacher','student','parent')),
  ref_id text,                            -- শিক্ষার্থী/শিক্ষকের নিজস্ব আইডি (অভিভাবক হলে সন্তানের আইডি)
  primary key (institution_id, user_id)
);

-- আমন্ত্রণ কোড: অ্যাডমিন বানায়, একবার ব্যবহার হয়
create table if not exists public.invites (
  code text primary key,
  institution_id uuid references public.institutions on delete cascade,
  role text not null check (role in ('teacher','student','parent')),
  ref_id text,
  expires_at timestamptz default (now() + interval '14 days')
);

-- তথ্য: প্রতিটি রেকর্ড আলাদা সারিতে। শিক্ষার্থীর নম্বর/ফি/হাজিরা প্রতি শিক্ষার্থীর জন্য আলাদা সারি,
-- যাতে এক শিক্ষার্থী অন্যের তথ্য না দেখে।
create table if not exists public.records (
  institution_id uuid references public.institutions on delete cascade not null,
  kind text not null,                     -- students, attendance, fees, exam_marks, notice, special, routine, board, teacher, staff
  id text not null,
  cls text,
  student_id text,                        -- এই তথ্য কোন শিক্ষার্থীর (থাকলে)
  body jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now(),
  primary key (institution_id, kind, id)
);

-- ২. সহায়ক ফাংশন -------------------------------------------------------

create or replace function public.my_role(inst uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from members where institution_id = inst and user_id = auth.uid()
$$;

create or replace function public.my_ref(inst uuid) returns text
language sql stable security definer set search_path = public as $$
  select ref_id from members where institution_id = inst and user_id = auth.uid()
$$;

-- ৩. RLS চালু ------------------------------------------------------------

alter table public.institutions enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;
alter table public.records enable row level security;

-- institutions: সদস্যরা দেখতে পাবে, শুধু মালিক বদলাতে পারবে
create policy inst_select on public.institutions for select
  using (my_role(id) is not null);
create policy inst_update on public.institutions for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- members: নিজের সারি বা অ্যাডমিন সব সদস্য দেখবে; বদলাবে শুধু অ্যাডমিন
create policy mem_select on public.members for select
  using (user_id = auth.uid() or my_role(institution_id) = 'admin');
create policy mem_admin on public.members for all
  using (my_role(institution_id) = 'admin') with check (my_role(institution_id) = 'admin');

-- invites: শুধু অ্যাডমিন
create policy inv_admin on public.invites for all
  using (my_role(institution_id) = 'admin') with check (my_role(institution_id) = 'admin');

-- records: অ্যাডমিন সব; শিক্ষক সব, তবে ফি বাদে
create policy rec_staff_all on public.records for all
  using (my_role(institution_id) = 'admin'
         or (my_role(institution_id) = 'teacher' and kind <> 'fees'))
  with check (my_role(institution_id) = 'admin'
         or (my_role(institution_id) = 'teacher' and kind <> 'fees'));

-- records: শিক্ষার্থী/অভিভাবক শুধু সাধারণ ঘোষণা ও নিজেদের তথ্য পড়বে
create policy rec_family_read on public.records for select
  using (
    my_role(institution_id) in ('student','parent')
    and (
      kind in ('notice','special','routine','board')
      or student_id = my_ref(institution_id)
    )
  );

-- ৪. ফাংশন: প্রতিষ্ঠান বানানো ও আমন্ত্রণ গ্রহণ ------------------------------

-- প্রতিষ্ঠান খুললে যিনি লগইন করে আছেন তিনিই অ্যাডমিন হবেন
create or replace function public.create_institution(p_code text, p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception 'আগে লগইন করুন'; end if;
  insert into institutions (code, name, owner_id)
    values (lower(trim(p_code)), trim(p_name), auth.uid()) returning id into v;
  insert into members (institution_id, user_id, role) values (v, auth.uid(), 'admin');
  return v;
end $$;

-- আমন্ত্রণ কোড দিয়ে শিক্ষক/শিক্ষার্থী/অভিভাবক যুক্ত হবেন
create or replace function public.redeem_invite(p_invite text, p_inst_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare inv invites; v uuid;
begin
  if auth.uid() is null then raise exception 'আগে লগইন করুন'; end if;
  select i.* into inv from invites i join institutions n on n.id = i.institution_id
    where i.code = trim(p_invite) and n.code = lower(trim(p_inst_code)) and i.expires_at > now();
  if inv.code is null then raise exception 'আমন্ত্রণ কোড সঠিক নয় বা মেয়াদ শেষ'; end if;
  insert into members (institution_id, user_id, role, ref_id)
    values (inv.institution_id, auth.uid(), inv.role, inv.ref_id)
    on conflict (institution_id, user_id) do update set role = excluded.role, ref_id = excluded.ref_id;
  delete from invites where code = inv.code;
  return inv.institution_id;
end $$;

-- ফাংশনগুলো শুধু লগইন করা ব্যবহারকারী চালাতে পারবে
revoke all on function public.create_institution(text, text) from public, anon;
grant execute on function public.create_institution(text, text) to authenticated;
revoke all on function public.redeem_invite(text, text) from public, anon;
grant execute on function public.redeem_invite(text, text) to authenticated;
