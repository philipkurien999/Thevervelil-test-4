-- ============================================
-- SEED DATA FOR TESTING
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Insert root branch if not exists
INSERT INTO branch (name, description) 
VALUES ('Thevervelil', 'Root family - the origin of all branches')
ON CONFLICT (name) DO NOTHING;

-- 2. Insert sample sub-branches
INSERT INTO sub_branch (branch_id, name) 
SELECT id, 'Kallungal' FROM branch WHERE name = 'Thevervelil'
ON CONFLICT DO NOTHING;

INSERT INTO sub_branch (branch_id, name) 
SELECT id, 'Manathinal' FROM branch WHERE name = 'Thevervelil'
ON CONFLICT DO NOTHING;

INSERT INTO sub_branch (branch_id, name) 
SELECT id, 'Poomangalam' FROM branch WHERE name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- 3. Insert sample chapters
INSERT INTO chapter (name, location) VALUES 
  ('Kochi Chapter', 'Kochi, Kerala'),
  ('Bangalore Chapter', 'Bangalore, Karnataka'),
  ('Delhi Chapter', 'Delhi'),
  ('Gulf Chapter', 'Middle East'),
  ('USA Chapter', 'United States')
ON CONFLICT DO NOTHING;

-- 4. Insert sample parishes
INSERT INTO parish (name) VALUES 
  ('St. Thomas Church'),
  ('St. Mary Church'),
  ('St. George Church'),
  ('St. Sebastian Church')
ON CONFLICT DO NOTHING;

-- 5. Insert sample family members (for testing)
-- These are sample ancestor entries to test the tree and relationship features

-- Generation 1 - Root ancestors
INSERT INTO person (first_name, last_name, gender, generation, branch_id, place_of_birth) 
SELECT 'Mathen', 'Thevervelil', 'male', 1, id, 'Kerala'
FROM branch WHERE name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- Get the ID of Mathen Thevervelil for linking
-- Generation 2
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 
  'Joseph', 'Thevervelil', 'male', 2, 
  b.id,
  p.id,
  'Kerala'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'Mathen' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 
  'Thomas', 'Thevervelil', 'male', 2, 
  b.id,
  p.id,
  'Kerala'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'Mathen' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- Generation 3
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 
  'George', 'Thevervelil', 'male', 3, 
  b.id,
  p.id,
  'Kochi'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'Joseph' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 
  'John', 'Thevervelil', 'male', 3, 
  b.id,
  p.id,
  'Kottayam'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'Joseph' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- Add some females for testing
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth)
SELECT 
  'Mary', 'Thevervelil', 'female', 3, 
  b.id,
  p.id,
  'Kochi'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'Thomas' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- Generation 4 (current generation sample)
INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth, date_of_birth)
SELECT 
  'Mathew', 'Thevervelil', 'male', 4, 
  b.id,
  p.id,
  'Bangalore',
  '1990-01-15'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'George' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

INSERT INTO person (first_name, last_name, gender, generation, branch_id, father_id, place_of_birth, date_of_birth)
SELECT 
  'James', 'Thevervelil', 'male', 4, 
  b.id,
  p.id,
  'Kochi',
  '1992-05-20'
FROM branch b, person p 
WHERE b.name = 'Thevervelil' 
  AND p.first_name = 'George' 
  AND p.last_name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- Add spouse for testing
INSERT INTO person (first_name, last_name, gender, generation, branch_id, place_of_birth, date_of_birth)
SELECT 
  'Anna', 'Thomas', 'female', 4, 
  b.id,
  'Kottayam',
  '1993-08-10'
FROM branch b WHERE name = 'Thevervelil'
ON CONFLICT DO NOTHING;

-- Link spouse
UPDATE person SET spouse_id = (
  SELECT id FROM person WHERE first_name = 'Anna' AND last_name = 'Thomas'
)
WHERE first_name = 'John' AND last_name = 'Thevervelil';

UPDATE person SET spouse_id = (
  SELECT id FROM person WHERE first_name = 'John' AND last_name = 'Thevervelil'
)
WHERE first_name = 'Anna' AND last_name = 'Thomas';

-- Verification query - run this to see inserted data
-- SELECT * FROM person ORDER BY generation, first_name;
-- SELECT * FROM branch;
-- SELECT * FROM sub_branch;
