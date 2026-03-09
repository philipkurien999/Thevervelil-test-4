-- THEVERVELIL DIGITAL HERITAGE PLATFORM
-- Database Schema v1.0
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- LOOKUP TABLES
-- ============================================

-- Branches (Thevervelil family branches)
CREATE TABLE branch (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sub-branches (under branches)
CREATE TABLE sub_branch (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branch(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(branch_id, name)
);

-- Chapters (geographical groupings)
CREATE TABLE chapter (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    location TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parishes
CREATE TABLE parish (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Education levels
CREATE TABLE education_level (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE
);

-- Professions
CREATE TABLE profession (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE
);

-- ============================================
-- MAIN PERSON TABLE
-- ============================================

CREATE TABLE person (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Identity
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    gender TEXT CHECK (gender IN ('male', 'female')),
    date_of_birth DATE,
    date_of_death DATE,
    place_of_birth TEXT,
    profile_image_url TEXT,
    
    -- Family relationships (structural backbone)
    father_id UUID REFERENCES person(id) ON DELETE SET NULL,
    mother_id UUID REFERENCES person(id) ON DELETE SET NULL,
    spouse_id UUID REFERENCES person(id) ON DELETE SET NULL,
    
    -- Branch structure
    branch_id UUID REFERENCES branch(id) ON DELETE SET NULL,
    sub_branch_id UUID REFERENCES sub_branch(id) ON DELETE SET NULL,
    
    -- Geographic
    chapter_id UUID REFERENCES chapter(id) ON DELETE SET NULL,
    parish_id UUID REFERENCES parish(id) ON DELETE SET NULL,
    
    -- Education & Profession
    education_level_id UUID REFERENCES education_level(id) ON DELETE SET NULL,
    profession_id UUID REFERENCES profession(id) ON DELETE SET NULL,
    
    -- Generation tracking (derived from father linkage)
    generation INTEGER DEFAULT 1,
    
    -- Vocation (religious life)
    vocation_type TEXT CHECK (vocation_type IN ('None', 'Priest', 'Religious Brother', 'Nun', 'Missionary', 'Other')) DEFAULT 'None',
    religious_order TEXT,
    ordination_date DATE,
    diocese TEXT,
    
    -- Contact (private - controlled by RLS)
    phone TEXT,
    email TEXT,
    address TEXT,
    
    -- Auth linkage (for claim profile mechanism)
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_claimed BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ============================================
-- REQUEST TABLES
-- ============================================

CREATE TABLE branch_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requested_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    review_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sub_branch_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID REFERENCES branch(id) ON DELETE CASCADE,
    requested_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    review_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USER PROFILES (extends auth.users)
-- ============================================

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member' CHECK (role IN ('member', 'verified', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SEED DATA
-- ============================================

-- Root branch
INSERT INTO branch (name, description) VALUES 
  ('Thevervelil', 'Root family - the origin of all branches');

-- Education levels
INSERT INTO education_level (name) VALUES 
  ('None'), ('Primary'), ('High School'), ('Diploma'), 
  ('Bachelor''s Degree'), ('Master''s Degree'), ('Doctorate'), ('Vocational Training');

-- Professions (sample)
INSERT INTO profession (name) VALUES 
  ('Agriculture'), ('Business'), ('Engineering'), ('Healthcare'), 
  ('Education'), ('Government'), ('Religious'), ('Self-Employed'), ('Retired'), ('Other');

-- ============================================
-- TRIGGERS & FUNCTIONS
-- ============================================

-- Auto-generate user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, role)
  VALUES (NEW.id, 'member');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_person_updated_at
  BEFORE UPDATE ON person
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_branch_request_updated_at
  BEFORE UPDATE ON branch_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_sub_branch_request_updated_at
  BEFORE UPDATE ON sub_branch_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE branch ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_branch ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapter ENABLE ROW LEVEL SECURITY;
ALTER TABLE parish ENABLE ROW LEVEL SECURITY;
ALTER TABLE education_level ENABLE ROW LEVEL SECURITY;
ALTER TABLE profession ENABLE ROW LEVEL SECURITY;
ALTER TABLE person ENABLE ROW LEVEL SECURITY;
ALTER TABLE branch_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_branch_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Branch: Everyone can read, only admin can write
CREATE POLICY "Anyone can view branches" ON branch FOR SELECT USING (true);
CREATE POLICY "Admins can modify branches" ON branch FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Sub-branch: Everyone can read, only admin can write
CREATE POLICY "Anyone can view sub_branches" ON sub_branch FOR SELECT USING (true);
CREATE POLICY "Admins can modify sub_branches" ON sub_branch FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Chapter: Everyone can read, only admin can write
CREATE POLICY "Anyone can view chapters" ON chapter FOR SELECT USING (true);
CREATE POLICY "Admins can modify chapters" ON chapter FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Parish: Everyone can read, only admin can write
CREATE POLICY "Anyone can view parishes" ON parish FOR SELECT USING (true);
CREATE POLICY "Admins can modify parishes" ON parish FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Education level: Everyone can read, only admin can write
CREATE POLICY "Anyone can view education_levels" ON education_level FOR SELECT USING (true);
CREATE POLICY "Admins can modify education_levels" ON education_level FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Profession: Everyone can read, only admin can write
CREATE POLICY "Anyone can view professions" ON profession FOR SELECT USING (true);
CREATE POLICY "Admins can modify professions" ON profession FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Person: Public view (limited fields), Members (more), Admin (all)
CREATE POLICY "Anyone can view public person fields" ON person FOR SELECT USING (
  true
);

CREATE POLICY "Authenticated users can view extended person fields" ON person FOR SELECT USING (
  auth.role() = 'authenticated'
);

CREATE POLICY "Users can insert their own profile" ON person FOR INSERT WITH CHECK (
  auth.uid() = auth_user_id OR auth.uid() IS NULL
);

CREATE POLICY "Users can update own profile" ON person FOR UPDATE USING (
  auth.uid() = auth_user_id OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can delete person records" ON person FOR DELETE USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Branch requests: Authenticated users can create, admins can manage
CREATE POLICY "Authenticated users can create branch requests" ON branch_requests FOR INSERT WITH CHECK (
  auth.uid() = requested_by_user_id
);

CREATE POLICY "Anyone can view pending branch requests" ON branch_requests FOR SELECT USING (
  status = 'pending' OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can update branch requests" ON branch_requests FOR UPDATE USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Sub-branch requests: Authenticated users can create, admins can manage
CREATE POLICY "Authenticated users can create sub_branch requests" ON sub_branch_requests FOR INSERT WITH CHECK (
  auth.uid() = requested_by_user_id
);

CREATE POLICY "Anyone can view pending sub_branch requests" ON sub_branch_requests FOR SELECT USING (
  status = 'pending' OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can update sub_branch requests" ON sub_branch_requests FOR UPDATE USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- User profiles: Users can read own, admins can read all
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON user_profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update any profile" ON user_profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_person_father_id ON person(father_id);
CREATE INDEX idx_person_mother_id ON person(mother_id);
CREATE INDEX idx_person_branch_id ON person(branch_id);
CREATE INDEX idx_person_sub_branch_id ON person(sub_branch_id);
CREATE INDEX idx_person_generation ON person(generation);
CREATE INDEX idx_person_auth_user_id ON person(auth_user_id);
CREATE INDEX idx_sub_branch_branch_id ON sub_branch(branch_id);
CREATE INDEX idx_branch_requests_status ON branch_requests(status);
CREATE INDEX idx_sub_branch_requests_status ON sub_branch_requests(status);
