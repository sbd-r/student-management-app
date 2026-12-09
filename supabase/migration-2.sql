-- শিক্ষাসেতু: ধাপ ২ আপডেট। Supabase > SQL Editor-এ এটি একবার চালান (schema.sql-এর পরে)।
-- শিক্ষার্থী ও অভিভাবক এখন প্রতিষ্ঠানের পরীক্ষা, শিক্ষক-দায়িত্বপ্রাপ্তের তালিকা ও সাধারণ তথ্য দেখতে পাবেন।

drop policy if exists rec_family_read on public.records;
create policy rec_family_read on public.records for select
  using (
    my_role(institution_id) in ('student','parent')
    and (
      kind in ('notice','special','routine','board','exam','teachers','staff','settings')
      or student_id = my_ref(institution_id)
    )
  );
