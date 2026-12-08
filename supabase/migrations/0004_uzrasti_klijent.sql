-- Uzrasti po dogovoru sa klijentom (8. dec 2026): 9–24 meseca, 2–5 godina, 3–6 godina.
update public.menu_groups set slug='9-24-meseca', label='9–24 meseca', range='Bebe', text='Mekani bodi, zeke i kompleti za prve korake.', sort=1 where kind='uzrast' and slug='bebe';
update public.menu_groups set slug='2-5-godina', label='2–5 godina', range='Mališani', text='Udobni komadi za vrtić, igru i šetnju.', sort=2 where kind='uzrast' and slug='mali';
update public.menu_groups set slug='3-6-godina', label='3–6 godina', range='Predškolci', text='Odeća za vrtić, proslave i vikend, u kojoj se osećaju svoje.', sort=3 where kind='uzrast' and slug='veci';
update public.products set age_groups = array(select case x when 'bebe' then '9-24-meseca' when 'mali' then '2-5-godina' when 'veci' then '3-6-godina' else x end from unnest(age_groups) x)
  where age_groups && array['bebe','mali','veci'];
