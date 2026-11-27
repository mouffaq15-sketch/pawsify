-- Apply after `npx drizzle-kit migrate` on a NEW, EMPTY database.
-- Safe to rerun: it does not overwrite products, prices, or shipping data edited in admin.
INSERT INTO shipping_zones (governorate, cost, duration) VALUES
  ('بغداد', NULL, NULL), ('البصرة', NULL, NULL), ('نينوى', NULL, NULL),
  ('أربيل', NULL, NULL), ('السليمانية', NULL, NULL), ('دهوك', NULL, NULL),
  ('كركوك', NULL, NULL), ('الأنبار', NULL, NULL), ('ديالى', NULL, NULL),
  ('صلاح الدين', NULL, NULL), ('بابل', NULL, NULL), ('كربلاء', NULL, NULL),
  ('النجف', NULL, NULL), ('القادسية', NULL, NULL), ('واسط', NULL, NULL),
  ('ميسان', NULL, NULL), ('ذي قار', NULL, NULL), ('المثنى', NULL, NULL)
ON CONFLICT (governorate) DO NOTHING;

INSERT INTO products
  (slug, name, category, short_description, description, ingredients,
   feeding_guide, price, image_url, sizes, featured, available, stock)
VALUES
  ('dry-adult', 'طعام جاف للقطط البالغة', 'dry', '[وصف مختصر]', '[وصف شامل]',
   '[المكونات]', '[دليل التغذية]', NULL, '/images/product-dry.png',
   '["الحجم الصغير","الحجم المتوسط","الحجم الكبير"]'::jsonb, true, true, 0),
  ('dry-kitten', 'طعام جاف للقطط الصغيرة', 'dry', '[وصف مختصر]', '[وصف شامل]',
   '[المكونات]', '[دليل التغذية]', NULL, '/images/product-dry.png',
   '["الحجم الصغير","الحجم المتوسط","الحجم الكبير"]'::jsonb, true, true, 0),
  ('wet-chicken', 'طعام رطب بالدجاج', 'wet', '[وصف مختصر]', '[وصف شامل]',
   '[المكونات]', '[دليل التغذية]', NULL, '/images/product-wet.png',
   '["الحجم الصغير","الحجم المتوسط","الحجم الكبير"]'::jsonb, true, true, 0),
  ('wet-salmon', 'طعام رطب بالسلمون', 'wet', '[وصف مختصر]', '[وصف شامل]',
   '[المكونات]', '[دليل التغذية]', NULL, '/images/product-wet.png',
   '["الحجم الصغير","الحجم المتوسط","الحجم الكبير"]'::jsonb, false, true, 0),
  ('treats-fruit', 'مكافآت و حلويات', 'treats', '[وصف مختصر]', '[وصف شامل]',
   '[المكونات]', '[دليل التغذية]', NULL, '/images/product-treats.png',
   '["الصغير","المتوسط","الكبير"]'::jsonb, true, true, 0),
  ('treats-poultry', 'مكافآت الدواجن', 'treats', '[وصف مختصر]', '[وصف شامل]',
   '[المكونات]', '[دليل التغذية]', NULL, '/images/product-treats.png',
   '["الصغير","المتوسط","الكبير"]'::jsonb, false, true, 0),
  ('supplies-bowls', 'أطباق وأوعية القطط', 'supplies', '[وصف مختصر]', '[وصف شامل]',
   NULL, NULL, NULL, '/images/product-supplies.png', '["وحدة"]'::jsonb, false, true, 0),
  ('supplies-bed', 'سرير القطط', 'supplies', '[وصف مختصر]', '[وصف شامل]',
   NULL, NULL, NULL, '/images/product-supplies.png', '["وحدة"]'::jsonb, false, true, 0),
  ('supplies-tree', 'شجرة وتسلق القطط', 'supplies', '[وصف مختصر]', '[وصف شامل]',
   NULL, NULL, NULL, '/images/product-supplies.png', '["وحدة"]'::jsonb, false, true, 0)
ON CONFLICT (slug) DO NOTHING;
