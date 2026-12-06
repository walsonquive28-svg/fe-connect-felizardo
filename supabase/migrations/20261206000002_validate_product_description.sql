alter table public.products
  add constraint products_description_max_length
  check (char_length(description) <= 5000);
