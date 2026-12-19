-- Only the published fields reviewed on 2026-12-19. Safe to replay.
BEGIN;

UPDATE public.site_settings
SET value = '"EVENTS BY SOMIA"'::jsonb
WHERE key = 'business_name' AND value = '"Events by Somia"'::jsonb;

UPDATE public.site_content
SET title = 'EVENTS BY SOMIA'
WHERE id = 'c054268c-1d75-518a-b4c4-450e063f71bb'
  AND section_key = 'homepage.footer' AND is_published AND title = 'Events by Somia';

DO $$
DECLARE
  field record;
BEGIN
  FOR field IN SELECT * FROM (VALUES
    ('97738127-cb54-5264-9279-c65a8133c971', 'homepage.introduction', '{body}'),
    ('a5167279-1472-574b-9b7b-21a0b85607be', 'about.hero', '{body}'),
    ('1d9edf13-4fbc-59b9-b37b-fed67d87d45b', 'gallery.page', '{editorial_body}'),
    ('dc1328da-14a7-58e3-ab5b-d3eda6a5bdec', 'faq', '{groups,0,questions,1,1}'),
    ('dc1328da-14a7-58e3-ab5b-d3eda6a5bdec', 'faq', '{groups,4,questions,0,0}'),
    ('bf309299-7578-54b1-84d2-13ad5a72b46b', 'terms', '{sections,0,paragraphs,0}'),
    ('bf309299-7578-54b1-84d2-13ad5a72b46b', 'terms', '{sections,1,paragraphs,0}'),
    ('bf309299-7578-54b1-84d2-13ad5a72b46b', 'terms', '{sections,3,paragraphs,1}'),
    ('bf309299-7578-54b1-84d2-13ad5a72b46b', 'terms', '{sections,5,paragraphs,0}')
  ) AS reviewed(row_id, section, path)
  LOOP
    UPDATE public.site_content
    SET content = jsonb_set(content, field.path::text[],
      to_jsonb(replace(content #>> field.path::text[], 'Events by Somia', 'EVENTS BY SOMIA')), false)
    WHERE id = field.row_id::uuid AND section_key = field.section AND is_published
      AND jsonb_typeof(content #> field.path::text[]) = 'string'
      AND content #>> field.path::text[] LIKE '%Events by Somia%';
  END LOOP;
END $$;

COMMIT;
