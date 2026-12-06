insert into public.product_categories (name, slug)
values
  ('Estudos bíblicos', 'estudos-biblicos'),
  ('Idiomas', 'idiomas'),
  ('Culinária', 'culinaria'),
  ('Saúde e esportes', 'saude-esportes'),
  ('Finanças e investimentos', 'financas-investimentos'),
  ('Informática', 'informatica'),
  ('Moda e beleza', 'moda-beleza'),
  ('Marketing digital', 'marketing-digital')
on conflict (slug) do nothing;
