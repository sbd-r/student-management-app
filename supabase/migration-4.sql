-- শিক্ষাসেতু: ধাপ ৪। আমন্ত্রণ কোড বানানোর নিরাপদ ফাংশন।
-- Supabase > SQL Editor-এ চালান। শুধু ওই প্রতিষ্ঠানের অ্যাডমিন কোড বানাতে পারবেন।

create or replace function public.make_invite(p_inst uuid, p_role text, p_ref text) returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if my_role(p_inst) is distinct from 'admin' then raise exception 'শুধু এই প্রতিষ্ঠানের অ্যাডমিন আমন্ত্রণ বানাতে পারবেন'; end if;
  if p_role not in ('teacher','student','parent') then raise exception 'ভূমিকা সঠিক নয়'; end if;
  c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into invites (code, institution_id, role, ref_id) values (c, p_inst, p_role, p_ref);
  return c;
end $$;

revoke all on function public.make_invite(uuid, text, text) from public, anon;
grant execute on function public.make_invite(uuid, text, text) to authenticated;
