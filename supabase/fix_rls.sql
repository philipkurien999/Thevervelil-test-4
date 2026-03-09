-- ============================================
-- FIX RLS POLICY ISSUES
-- Run this in Supabase SQL Editor to fix the infinite recursion error
-- ============================================

-- Drop the problematic policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can modify branches" ON branch;
DROP POLICY IF EXISTS "Admins can modify sub_branches" ON sub_branch;
DROP POLICY IF EXISTS "Admins can modify chapters" ON chapter;
DROP POLICY IF EXISTS "Admins can modify parishes" ON parish;
DROP POLICY IF EXISTS "Admins can modify education_levels" ON education_level;
DROP POLICY IF EXISTS "Admins can modify professions" ON profession;
DROP POLICY IF EXISTS "Admins can delete person records" ON person;
DROP POLICY IF EXISTS "Admins can update branch requests" ON branch_requests;
DROP POLICY IF EXISTS "Admins can update sub_branch requests" ON sub_branch_requests;

-- Create simpler admin check using auth.users directly
-- For branches - allow all authenticated users to read, only admins can modify
CREATE POLICY "Admins can modify branches" ON branch FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can modify sub_branches" ON sub_branch FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can modify chapters" ON chapter FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can modify parishes" ON parish FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can modify education_levels" ON education_level FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can modify professions" ON profession FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can delete person records" ON person FOR DELETE 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can update branch requests" ON branch_requests FOR UPDATE 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

CREATE POLICY "Admins can update sub_branch requests" ON sub_branch_requests FOR UPDATE 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);

-- User profiles - simpler policies
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);

-- For now, let authenticated users do everything (simpler for testing)
-- Later can restrict to admin role stored in user_profiles table
CREATE POLICY "Admins can manage user_profiles" ON user_profiles FOR ALL 
USING (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND raw_user_meta_data->>'role' = 'admin')
);
