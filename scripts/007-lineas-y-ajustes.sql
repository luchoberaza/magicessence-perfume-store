-- 007 · Linea de producto y ajustes del sitio (diciembre 2026)
--
-- 1) products.line — la linea dentro de la marca (Stronger With You, Hawas, Odyssey...).
--    El catalogo publico se ordena por marca y, dentro de la marca, por linea, para que los
--    perfumes de una misma linea queden juntos aunque se carguen en fechas distintas.
--    Es opcional: sin linea, el producto se agrupa solo por su marca.
--
-- 2) site_settings — ajustes de la tienda que se manejan desde el panel. Arranca con el
--    interruptor del diseno navideno, prendido.
--
-- 3) Carga inicial de lineas que hoy no quedarian juntas solo por la marca:
--    · Stronger With You esta cargado con tres marcas distintas ("Armani", "Emporio Armani",
--      "Giorgio Armani"); con la linea queda junto igual.
--    · Odyssey (Armaf) tiene nombres que no empiezan igual ("Bahamas Odyssey", "Odyssey Mango").
--    Solo completa productos sin linea: correrla de nuevo no pisa lo que se cargo a mano.
--
-- Para deshacer:
--   ALTER TABLE products DROP COLUMN IF EXISTS line;
--   DROP TABLE IF EXISTS site_settings;

ALTER TABLE products ADD COLUMN IF NOT EXISTS line TEXT;

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

INSERT INTO site_settings (key, value) VALUES ('navidad', 'true'::jsonb)
ON CONFLICT (key) DO NOTHING;

UPDATE products SET line = 'Stronger With You'
WHERE line IS NULL AND name ILIKE 'Stronger With You%';

UPDATE products SET line = 'Odyssey'
WHERE line IS NULL AND name ILIKE '%Odyssey%' AND TRIM(brand) ILIKE 'Armaf';
