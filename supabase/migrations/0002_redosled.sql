-- Redosled artikala unutar vrste (podešava se u adminu: Vrste proizvoda -> Raspored artikala).
alter table public.products add column if not exists position int not null default 0;

-- Početni redosled: najnoviji prvi, posebno za svaku vrstu.
update public.products p set position = s.rn
from (select id, row_number() over (partition by category_id order by created_at desc) as rn from public.products) s
where s.id = p.id;

create index if not exists products_category_position_idx on public.products(category_id, position);
