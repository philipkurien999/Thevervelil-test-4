-- ============================================
-- SEED DATA FOR TESTING - Fixed for UUID
-- Run this in Supabase SQL Editor
-- ============================================

BEGIN;

-- Step 1: Clean up duplicate branches (using DISTINCT ON for UUID)
DELETE FROM branch
WHERE id NOT IN (
  SELECT id FROM (
    SELECT DISTINCT ON (name) id
    FROM branch
    ORDER BY name, created_at ASC, id
  ) s
);

-- Step 2: Insert root branch
INSERT INTO branch (name, description) 
VALUES ('Thevervelil', 'Root family - the origin of all branches') 
ON CONFLICT (name) DO NOTHING;

-- Step 3: Insert sub-branches (using inline subquery)
INSERT INTO sub_branch (branch_id, name) 
VALUES ((SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 'Kallungal') 
ON CONFLICT (branch_id, name) DO NOTHING;

INSERT INTO sub_branch (branch_id, name) 
VALUES ((SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 'Manathinal') 
ON CONFLICT (branch_id, name) DO NOTHING;

INSERT INTO sub_branch (branch_id, name) 
VALUES ((SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 'Poomangalam') 
ON CONFLICT (branch_id, name) DO NOTHING;

-- Step 4: Insert chapters
INSERT INTO chapter (name, location) VALUES 
  ('Kochi Chapter', 'Kochi, Kerala'),
  ('Bangalore Chapter', 'Bangalore, Karnataka'),
  ('Delhi Chapter', 'Delhi'),
  ('Gulf Chapter', 'Middle East'),
  ('USA Chapter', 'United States') 
ON CONFLICT DO NOTHING;

-- Step 5: Insert parishes
INSERT INTO parish (name) VALUES 
  ('St. Thomas Church'),
  ('St. Mary Church'),
  ('St. George Church'),
  ('St. Sebastian Church') 
ON CONFLICT DO NOTHING;

-- Step 6: Insert Generation 1 (Root ancestor)
INSERT INTO person (first_name, last_name, gender, generation, branch_id, place_of_birth) 
SELECT 'Mathen', 'Thevervelil', 'male', 1, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kerala' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'Mathen' AND last_name = 'Thevervelil');

-- Step 7: Insert Generation 2 (sons of Mathen)
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 'Joseph', 'Thevervelil', 'male', 2, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'Mathen' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kerala' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'Joseph' AND last_name = 'Thevervelil');

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 'Thomas', 'Thevervelil', 'male', 2, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'Mathen' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kerala' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'Thomas' AND last_name = 'Thevervelil');

-- Step 8: Insert Generation 3 (children of Joseph and Thomas)
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 'George', 'Thevervelil', 'male', 3, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'Joseph' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kochi' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'George' AND last_name = 'Thevervelil');

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 'John', 'Thevervelil', 'male', 3, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'Joseph' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kottayam' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'John' AND last_name = 'Thevervelil');

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 'Mary', 'Thevervelil', 'female', 3, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'Thomas' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kochi' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'Mary' AND last_name = 'Thevervelil');

-- Step 9: Insert Generation 4 (children of George)
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth, date_of_birth)
SELECT 'Mathew', 'Thevervelil', 'male', 4, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'George' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Bangalore', 
  '1990-01-15' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'Mathew' AND last_name = 'Thevervelil');

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth, date_of_birth)
SELECT 'James', 'Thevervelil', 'male', 4, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  (SELECT id FROM person WHERE first_name = 'George' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kochi', 
  '1992-05-20' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'James' AND last_name = 'Thevervelil');

-- Step 10: Insert spouse for John
INSERT INTO person (first_name, last_name, gender, generation, branch_id, place_of_birth, date_of_birth)
SELECT 'Anna', 'Thomas', 'female', 4, 
  (SELECT id FROM branch WHERE name = 'Thevervelil' ORDER BY id LIMIT 1), 
  'Kottayam', 
  '1993-08-10' 
WHERE NOT EXISTS (SELECT 1 FROM person WHERE first_name = 'Anna' AND last_name = 'Thomas');

-- Step 11: Link spouses using CTE
WITH 
  anna AS (
    SELECT id FROM person WHERE first_name = 'Anna' AND last_name = 'Thomas' ORDER BY id LIMIT 1
  ),
  john AS (
    SELECT id FROM person WHERE first_name = 'John' AND last_name = 'Thevervelil' ORDER BY id LIMIT 1
  )
UPDATE person p 
SET spouse_id = anna.id 
FROM anna, john 
WHERE p.id = john.id;

COMMIT;
