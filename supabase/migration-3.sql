-- শিক্ষাসেতু: ধাপ ৩। "permission denied for table" ঠিক করে।
-- Supabase > SQL Editor-এ চালান (migration-2.sql-এর পরে)।
-- শুধু লগইন করা ব্যবহারকারী টেবিল ব্যবহার করতে পারবে; কোন সারি দেখা যাবে তা RLS নিয়মে ঠিক হয়।

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.institutions to authenticated;
grant select, insert, update, delete on public.members to authenticated;
grant select, insert, update, delete on public.invites to authenticated;
grant select, insert, update, delete on public.records to authenticated;
