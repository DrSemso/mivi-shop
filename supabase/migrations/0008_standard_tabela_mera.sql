-- Standardni nazivi kolona tabele mera (ispravlja ručno kucane nazive sa greškama).
update products
set size_chart = jsonb_set(size_chart, '{columns}', '["Veličina","Dužina gornjeg dela (cm)","Poluobim grudi (cm)","Dužina rukava (cm)","Dužina donjeg dela (cm)","Unutrašnja nogavica (cm)","Struk - poluobim (cm)"]'::jsonb)
where size_chart is not null
  and jsonb_typeof(size_chart->'columns') = 'array'
  and jsonb_array_length(size_chart->'columns') = 7
  and size_chart->'columns'->>0 = 'Veličina';
