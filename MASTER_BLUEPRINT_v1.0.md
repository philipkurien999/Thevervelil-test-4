Excellent.

Below is the foundational constitutional document for your project.

You can copy this directly into your repository as:

```
/THEVERVELIL_DIGITAL_HERITAGE_PLATFORM_MASTER_BLUEPRINT_v1.0.md
```

This document is written to be:

• AI-handover ready  
• Developer-ready  
• Long-term durable  
• Architecturally precise  
• Vision-aligned  

---

# THEVERVELIL DIGITAL HERITAGE PLATFORM  
# MASTER BLUEPRINT v1.0

Status: Pre‑Development  
Version: 1.0  
Prepared For: Long‑Term Digital Lineage Preservation  
Project Type: Community‑Powered Digital Heritage & Relationship Discovery Platform  

---

# 1. PROJECT VISION & PURPOSE

## 1.1 Core Vision

To build a long-term, scalable, digital heritage platform that preserves, structures, and visualizes the complete generational lineage of the Thevervelil family — enabling any member, anywhere in the world, to understand exactly how they are related to any other member.

This platform must:

- Preserve 10, 30, 50+ generations (no artificial limit)
- Enable global relationship discovery
- Encourage community-driven data contribution
- Maintain institutional-level structural integrity
- Operate on zero-cost infrastructure (free-tier based)

---

## 1.2 Core Objectives

1. Historical Preservation  
2. Relationship Discovery  
3. Social Reconnection  
4. Identity & Pride  
5. Marriage & Kinship Clarity  
6. Long-Term Institutional Digital Archive  

---

# 2. CORE PROBLEM STATEMENT

- Family members are globally distributed.
- Relationship clarity has been lost over generations.
- Oral lineage knowledge breaks after a few generations.
- Large relationship trees are too complex to manually track.
- Admin-only data entry is not scalable.
- Without structure, duplication and lineage confusion occur.

Solution:

A structured, governed, community-powered lineage intelligence system.

---

# 3. PRODUCT CONSTITUTION (NON‑NEGOTIABLE PRINCIPLES)

These principles define the structural and governance integrity of the platform.

They must not be altered without formal architectural review.

---

## 3.1 Root Family Rule

- There is only ONE root family: Thevervelil.
- It is seeded by Admin.
- It cannot be deleted.
- All branches and members ultimately descend from this root.

---

## 3.2 Branch Governance Model

Branches:

- Represent recognized lineage divisions.
- Are created ONLY by Admin.
- Cannot be created directly by registering members.

Members may:

- Select from existing branches (dropdown only).
- Submit a Branch Creation Request with explanation.

Branch Request Workflow:

1. Member submits request.
2. Request enters Admin Approval Queue.
3. Admin reviews:
   - Approve → Create branch
   - Reject → Provide reason
4. Only after approval does branch appear in dropdown.

No direct branch creation allowed.

---

## 3.3 Sub‑Branch Governance Model

Sub‑Branches:

- Exist under a Branch.
- Are optional.
- Some branches may have sub‑branches.
- Some branches may not.

Rules:

- Created only by Admin.
- Cannot exist without parent branch.
- Member cannot create directly.
- Member may submit Sub‑Branch Request.
- Admin approval required before creation.

A person may belong to:

- Directly Thevervelil (rare root case)
- A Branch
- A Branch + Sub‑Branch

Sub‑Branch is optional.

---

## 3.4 Chapter Model (Geographical Only)

Chapters are:

- Geographic groupings.
- Non-hierarchical.
- Not genealogical.
- Optional but recommended.

Rules:

- Created by Admin.
- Selected via dropdown.
- Do not influence lineage structure.

---

## 3.5 Lineage Backbone Rule

The structural backbone of the system is:

Father → Child linkage

Rules:

- Every person (except root ancestor) must link to a father.
- Father must be selected — never free-typed.
- If father not found:
  - Minimal historical record must be created first.
- Generation number is derived from father.

Tree structure is recursively derived from father-child relationships.

---

## 3.6 No Free‑Text Relationship Fields

To prevent duplication and structural corruption:

- Father → selected
- Branch → selected
- Sub‑Branch → selected
- Chapter → selected
- Spouse → selected or created properly
- Married family name → controlled dialog

No uncontrolled text inputs for relational data.

---

## 3.7 Community‑Powered Archive Growth

Admins are supervisors — not primary data-entry operators.

Archive grows through:

- Member registration
- Members adding parents
- Members adding ancestors
- Members adding children
- Members enriching historical records

System must encourage pride-driven contribution.

---

## 3.8 Unlimited Generational Scalability

The system must support:

- 10 generations
- 30 generations
- 50+ generations
- No artificial cap

Architecture must support efficient recursive queries.

---

## 3.9 Vocation (Priesthood / Religious Life)

The platform must capture religious vocation data in structured form.

Fields:

- vocation_type (None / Priest / Religious Brother / Nun / Missionary / Other)
- religious_order
- ordination_date
- diocese

This data is historically valuable and must be structured.

---

## 3.10 Education & Profession Model

Education and Profession must:

- Be dropdown selections
- Be database-driven (admin manageable)
- Not hardcoded in frontend

Separate tables:

- education_level
- profession

This allows future expansion without code modification.

---

## 3.11 Claim Profile Mechanism (Critical)

Scenario:

Parent registers and adds child.
Later child registers independently.

Solution:

- Child record exists with auth_user_id = NULL.
- When child registers:
  - System searches for matching record.
  - User can “Claim This Profile”.
  - auth_user_id is attached.
  - No duplicate created.

This prevents lineage duplication.

---

## 3.12 Zero-Cost Infrastructure Requirement

Must operate fully on free-tier services unless explicitly re-approved.

Stack:

- Frontend: React + Vite + TypeScript
- Styling: Tailwind CSS
- Hosting: Vercel (Free)
- Backend: Supabase (PostgreSQL + Auth + RLS)
- Image Storage: Cloudinary (Free)
- Email: Resend (Free)

No custom backend server.

---

# 4. SYSTEM ARCHITECTURE

Frontend:

- React SPA
- Direct Supabase client integration
- No custom backend layer

Backend:

- Supabase PostgreSQL
- Row Level Security enforced
- Trigger-based generation logic
- Recursive CTE for lineage traversal

---

# 5. CORE DATABASE ENTITIES

Main tables:

- main_family
- branch
- sub_branch
- chapter
- parish
- education_level
- profession
- person
- branch_requests
- sub_branch_requests

person table includes:

- Identity fields
- Family structure fields
- Vocation fields
- Contact fields
- Auth linkage
- Generation number
- Claim status

---

# 6. KEY FEATURES ROADMAP

## Phase 1 — Foundation
- Supabase project
- Schema creation
- RLS setup
- Registration system
- Father linking
- Claim profile system

## Phase 2 — Directory & Profiles
- Directory browsing
- Profile pages
- Privacy filtering

## Phase 3 — Tree Visualization
- Recursive ancestor view
- Descendant view
- Zoomable tree

## Phase 4 — Relationship Discovery Engine
- Select Person A
- Select Person B
- Find Lowest Common Ancestor
- Display relationship path

## Phase 5 — Governance Enhancements
- Edit history tracking
- Conflict reporting
- Admin moderation tools

---

# 7. PRIVACY MODEL

Public View:

- Name
- Branch
- Generation
- Limited info

Member View:

- Expanded details

Private Fields:

- Phone
- Email
- Exact address

Visibility must be controlled via RLS.

---

# 8. USER ROLES

Visitor  
Registered Member  
Verified Member  
Admin  

Admin can:

- Create branches
- Create sub-branches
- Approve requests
- Manage dropdown data
- Moderate disputes

---

# 9. UI / UX PHILOSOPHY

Design must feel:

- Modern
- Minimal
- Premium
- Institutional
- Elegant
- Smooth animated

Not bureaucratic.

Homepage Concept:

“Discover How You Are Connected.”

Interactive search-first design.

Dark mode preferred.

---

# 10. CURRENT STATUS

✅ Vision Defined  
✅ Constitution Defined  
✅ Governance Model Defined  
✅ Data Growth Strategy Defined  
✅ Structural Hierarchy Defined  
✅ Claim Mechanism Defined  
✅ Database Schema Created  
✅ Frontend Foundation Built  
✅ Registration Flow Built  
⬜ Directory Built  
⬜ Tree Engine Built  
⬜ Relationship Engine Built  
⬜ Production Deployment  

---

# 10.1 IMPLEMENTATION LOG

## Phase 1: Foundation (COMPLETED)

### Step 1.1: Project Setup
- [x] Created project directory structure (`/supabase`, `/src/components`, `/src/pages`, `/src/lib`, `/src/types`, `/src/hooks`)
- [x] Database schema designed and saved to `supabase/schema.sql`
- [x] React + Vite + TypeScript project initialized (`thevervelil-platform/`)
- [x] Tailwind CSS configured with custom theme
- [x] Supabase client installed and configured
- [x] TypeScript types created for database entities

### Step 1.2: Database Schema (supabase/schema.sql)
- [x] `branch` table - root family branches
- [x] `sub_branch` table - sub-branches under branches
- [x] `chapter` table - geographical groupings
- [x] `parish` table
- [x] `education_level` lookup table
- [x] `profession` lookup table
- [x] `person` table - main entity with all fields per blueprint
- [x] `branch_requests` table - branch creation requests
- [x] `sub_branch_requests` table - sub-branch creation requests
- [x] `user_profiles` table - extends auth.users with roles
- [x] Triggers for auto profile creation and updated_at
- [x] RLS policies for all tables
- [x] Indexes for performance
- [x] Seed data for root branch, education levels, professions

### Step 1.3: Frontend Setup (thevervelil-platform/)
- [x] Vite + React + TypeScript initialized
- [x] Tailwind CSS v4 configured with custom theme colors
- [x] @supabase/supabase-js installed
- [x] react-router-dom installed
- [x] Environment file (.env.example) created

### Pending: Supabase Project Creation
- [ ] Create Supabase project at supabase.com
- [ ] Run schema.sql in SQL Editor
- [ ] Configure .env with SUPABASE_URL and SUPABASE_ANON_KEY

## Phase 2: Core Features (COMPLETED)

### Step 2.1: Authentication
- [x] Created auth context (`useAuth` hook)
- [x] Implemented sign in functionality
- [x] Implemented sign up with email confirmation
- [x] Implemented sign out
- [x] Created Login page (`/login`)
- [x] Created Signup page (`/signup`)

### Step 2.2: Registration & Profile Management
- [x] Created registration page (`/register`) with:
  - First/last name fields
  - Gender selection
  - Date of birth
  - Place of birth
  - Branch selection (dropdown)
  - Sub-branch selection (filtered by branch)
  - Father search and linking
  - Generation auto-calculation
- [x] Created profile page (`/profile`) with:
  - View profile details
  - Edit profile information
  - Vocation fields (priest, religious, etc.)
  - Education level selection
  - Profession selection
  - Contact information (private)

### Step 2.3: Branch Request Workflow
- [x] Created request branch page (`/request-branch`)
- [x] Request new branch
- [x] Request new sub-branch
- [x] Reason submission
- [x] Admin approval workflow (schema ready)

### Step 2.4: Navigation & Layout
- [x] Created main Layout component with:
  - Header with logo
  - Navigation links
  - Auth-aware sign in/sign out buttons
  - Footer
- [x] Created reusable UI components:
  - Button (multiple variants)
  - Input
  - Select
  - Textarea
  - Card

## Phase 3: Discovery Features (PENDING)
- [ ] Member directory page (`/directory`)
- [ ] Profile detail pages
- [ ] Tree visualization component
- [ ] Relationship discovery engine (LCA algorithm)

## Phase 4: Deployment (PENDING)
- [ ] Deploy to Vercel
- [ ] Configure environment variables in Vercel
- [ ] Set up custom domain (optional)

Current Phase: Phase 2 - Core Features Complete

## Phase 2: Core Features (PENDING)
- [ ] Authentication flow (signup, login, logout)
- [ ] Registration with branch selection
- [ ] Father linking UI
- [ ] Claim profile mechanism
- [ ] Branch/Sub-branch request workflow

## Phase 3: Discovery Features (PENDING)
- [ ] Member directory
- [ ] Profile pages
- [ ] Tree visualization
- [ ] Relationship discovery engine

## Phase 4: Deployment (PENDING)
- [ ] Deploy to Vercel
- [ ] Configure environment variables in Vercel

Current Phase: Phase 1 - Foundation (Frontend Setup Complete, Awaiting Supabase Project)

---

# 11. AI HANDOVER PROTOCOL

If a new AI partner takes over:

1. Read this document fully.
2. Do not alter Product Constitution (Section 3).
3. Review current repository state.
4. Compare with Roadmap.
5. Continue from next incomplete milestone.
6. After completing any milestone:
   - Update Current Status section.
   - Update Implementation Log with completed items.
   - Increment version number.

This document is the authoritative source of project truth.

---

# END OF MASTER BLUEPRINT v1.0

