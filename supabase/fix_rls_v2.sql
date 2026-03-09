-- ============================================
-- FIX RLS POLICY ISSUES - Clean Version
-- Run this in Supabase SQL Editor
-- ============================================

-- Drop ALL existing policies on user_profiles
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage user_profiles" ON user_profiles;

-- Drop policies on other tables that might have issues
DROP POLICY IF EXISTS "Admins can modify branches" ON branch;
DROP POLICY IF EXISTS "Admins can modify sub_branches" ON sub_branch;
DROP POLICY IF EXISTS "Admins can modify chapters" ON chapter;
DROP POLICY IF EXISTS "Admins can modify parishes" ON parish;
DROP POLICY IF EXISTS "Admins can modify education_levels" ON education_level;
DROP POLICY IF EXISTS "Admins can modify professions" ON profession;
DROP POLICY IF EXISTS "Admins can delete person records" ON person;
DROP POLICY IF EXISTS "Admins can update branch requests" ON branch_requests;
DROP POLICY IF EXISTS "Admins can update sub_branch requests" ON sub_branch_requests;

-- Create simpler policies using auth.users directly
-- Branch policies
CREATE POLICY "Anyone can view branches" ON branch FOR SELECT USING (true);
CREATE POLICY "Admins can modify branches" ON branch FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Sub-branch policies
CREATE POLICY "Anyone can view sub_branches" ON sub_branch FOR SELECT USING (true);
CREATE POLICY "Admins can modify sub_branches" ON sub_branch FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Chapter policies
CREATE POLICY "Anyone can view chapters" ON chapter FOR SELECT USING (true);
CREATE POLICY "Admins can modify chapters" ON chapter FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Parish policies
CREATE POLICY "Anyone can view parishes" ON parish FOR SELECT USING (true);
CREATE POLICY "Admins can modify parishes" ON parish FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Education level policies
CREATE POLICY "Anyone can view education_levels" ON education_level FOR SELECT USING (true);
CREATE POLICY "Admins can modify education_levels" ON education_level FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Profession policies
CREATE POLICY "Anyone can view professions" ON profession FOR SELECT USING (true);
CREATE POLICY "Admins can modify professions" ON profession FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Person policies
CREATE POLICY "Anyone can view public person fields" ON person FOR SELECT USING (true);
CREATE POLICY "Authenticated users can view extended person fields" ON person FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can insert their own profile" ON person FOR INSERT WITH CHECK (auth.uid() = auth_user_id OR auth.uid() IS NULL);
CREATE POLICY "Users can update own profile" ON person FOR UPDATE USING (auth.uid() = auth_user_id);
CREATE POLICY "Admins can delete person records" ON person FOR DELETE 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- User profiles - simple policies
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage user_profiles" ON user_profiles FOR ALL 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Branch requests
CREATE POLICY "Authenticated users can create branch requests" ON branch_requests FOR INSERT WITH CHECK (auth.uid() = requested_by_user_id);
CREATE POLICY "Anyone can view pending branch requests" ON branch_requests FOR SELECT USING (status = 'pending');
CREATE POLICY "Admins can update branch requests" ON branch_requests FOR UPDATE 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));

-- Sub-branch requests
CREATE POLICY "Authenticated users can create sub_branch requests" ON sub_branch_requests FOR INSERT WITH CHECK (auth.uid() = requested_by_user_id);
CREATE POLICY "Anyone can view pending sub_branch requests" ON sub_branch_requests FOR SELECT USING (status = 'pending');
CREATE POLICY "Admins can update sub_branch requests" ON sub_branch_requests FOR UPDATE 
USING (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_user_meta_data->>'role') = 'admin'));
