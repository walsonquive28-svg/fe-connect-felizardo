create or replace function public.list_producer_members()
returns table (
  student_id uuid,
  student_name text,
  product_id uuid,
  product_title text,
  enrolled_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    enrollment.user_id,
    coalesce(nullif(student.full_name, ''), 'Aluno'),
    product.id,
    product.title,
    enrollment.enrolled_at
  from public.enrollments as enrollment
  join public.products as product on product.id = enrollment.product_id
  join public.profiles as student on student.id = enrollment.user_id
  where product.producer_id = auth.uid()
    and enrollment.status = 'active'
    and exists (
      select 1
      from public.profiles as producer
      where producer.id = auth.uid()
        and producer.account_type = 'produtor'
    )
  order by enrollment.enrolled_at desc;
$$;

revoke all on function public.list_producer_members() from public, anon;
grant execute on function public.list_producer_members() to authenticated;
