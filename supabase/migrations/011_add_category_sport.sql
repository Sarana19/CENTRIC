-- Add a new category: replace 'sport' in both places, and add the category if you have more than one.
do $$
declare
  c record;
begin
  for c in
    select conrelid::regclass as tbl, conname
    from pg_constraint
    where contype = 'c'
      and (
        (conrelid = 'public.products'::regclass and pg_get_constraintdef(oid) like '%category%')
        or (conrelid = 'public.hero_slides'::regclass and pg_get_constraintdef(oid) like '%category=%')
      )
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end
$$;

alter table public.products
  add constraint products_category_check
  check (category in ('classic', 'half', 'ankle', 'secret', 'sport'));

alter table public.hero_slides
  add constraint hero_slides_link_check
  check (
    link is null
    or link ~ '^/(shop(\?category=(classic|half|ankle|secret|sport))?|contact)?$'
  );

notify pgrst, 'reload schema';