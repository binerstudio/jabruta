-- Autores sin fuente (aplicar cuando la base salga de solo lectura)
begin;
update obras set autor = jsonb_build_object( 'es', regexp_replace(coalesce(autor->>'es',''), '\s*( · | \(| — |;).*$', ''), 'en', regexp_replace(coalesce(autor->>'en',''), '\s*( · | \(| — |;).*$', ''), 'he', regexp_replace(coalesce(autor->>'he',''), '\s*( · | \().*$', '')) where autor is not null and jsonb_typeof(autor)='object';
update obras set autor='{"es":"Nusaj Arizal (Jabad)","en":"Nusach Arizal (Chabad)","he":"נוסח האריז״ל"}' where id='sidur-jabad';
update obras set autor='{"es":"Nusaj Ashkenaz","en":"Nusach Ashkenaz","he":"נוסח אשכנז"}' where id='sidur-ashkenaz';
update obras set autor='{"es":"Nusaj Sefard","en":"Nusach Sefard","he":"נוסח ספרד"}' where id='sidur-sefard';
update obras set autor='{"es":"Nusaj Edot HaMizraj","en":"Nusach Edot HaMizrach","he":"נוסח עדות המזרח"}' where id='sidur-edot';
update obras set autor = autor || '{"es":"Rabí Ovadia de Bartenura","en":"Rabbi Ovadiah of Bartenura"}' where id like 'bartenura-%';
select autor->>'es', count(*) from obras group by 1 order by 1;
commit;
