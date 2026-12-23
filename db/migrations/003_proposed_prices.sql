-- Replaces the first placeholder prices with the proposal in docs/PRICING-MODEL.md (section 9).
-- Each update only applies while the row still holds its placeholder price, so any price
-- already changed in the admin is left alone.
UPDATE services SET price_ksh = 7500, price_usd = 60,
       price_note = 'A4 size, starting price. Other sizes on request.'
 WHERE slug = 'custom-portrait' AND price_ksh IS NULL AND price_usd = 150;

UPDATE services SET price_ksh = 6500, price_usd = 50,
       price_note = 'A4 size, starting price. Other sizes on request.'
 WHERE slug = 'landscape-drawing' AND price_ksh IS NULL AND price_usd = 200;

UPDATE services SET price_ksh = 6500, price_usd = 50,
       price_note = 'A4 size, starting price. Other sizes on request.'
 WHERE slug = 'nature-study' AND price_ksh IS NULL AND price_usd = 120;

UPDATE services SET price_ksh = 15000, price_usd = 115,
       price_note = 'Short edit, starting price. Larger projects are quoted.'
 WHERE slug = 'journalism-video' AND price_ksh IS NULL AND price_usd IS NULL AND price_note = 'Custom quote';

UPDATE services SET price_ksh = 10000, price_usd = 75,
       price_note = 'Per 1-hour session, 10 edited photos.'
 WHERE slug = 'event-photography' AND price_ksh IS NULL AND price_usd = 250;
