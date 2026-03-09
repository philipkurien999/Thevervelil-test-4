export type VocationType = 'None' | 'Priest' | 'Religious Brother' | 'Nun' | 'Missionary' | 'Other'

export type UserRole = 'member' | 'verified' | 'admin'

export type RequestStatus = 'pending' | 'approved' | 'rejected'

export interface Branch {
  id: string
  name: string
  description?: string
  created_at: string
}

export interface SubBranch {
  id: string
  branch_id: string
  name: string
  created_at: string
}

export interface Chapter {
  id: string
  name: string
  location?: string
  created_at: string
}

export interface Parish {
  id: string
  name: string
  created_at: string
}

export interface EducationLevel {
  id: string
  name: string
}

export interface Profession {
  id: string
  name: string
}

export interface Person {
  id: string
  first_name: string
  last_name: string
  gender?: 'male' | 'female'
  date_of_birth?: string
  date_of_death?: string
  place_of_birth?: string
  profile_image_url?: string
  father_id?: string
  mother_id?: string
  spouse_id?: string
  branch_id?: string
  sub_branch_id?: string
  chapter_id?: string
  parish_id?: string
  education_level_id?: string
  profession_id?: string
  generation?: number
  vocation_type?: VocationType
  religious_order?: string
  ordination_date?: string
  diocese?: string
  phone?: string
  email?: string
  address?: string
  auth_user_id?: string
  is_claimed: boolean
  created_at: string
  updated_at: string
  created_by_user_id?: string
}

export interface BranchRequest {
  id: string
  requested_by_user_id?: string
  name: string
  reason?: string
  status: RequestStatus
  reviewed_by?: string
  review_note?: string
  created_at: string
  updated_at: string
}

export interface SubBranchRequest {
  id: string
  branch_id?: string
  requested_by_user_id?: string
  name: string
  reason?: string
  status: RequestStatus
  reviewed_by?: string
  review_note?: string
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  role: UserRole
  created_at: string
}

export interface PersonWithRelations extends Person {
  father?: Person
  mother?: Person
  spouse?: Person
  branch?: Branch
  sub_branch?: SubBranch
  chapter?: Chapter
  parish?: Parish
  education_level?: EducationLevel
  profession?: Profession
}
