import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBranches, useSubBranches, useChapters, useParishes, useEducationLevels, useProfessions, usePerson } from '../hooks/useData'
import { supabase } from '../lib/supabase'
import type { Person } from '../types'
import { Button, Input, Select, Textarea, Card } from '../components/ui'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { person: myProfile, loading: profileLoading } = usePerson()
  const { branches } = useBranches()
  const { subBranches } = useSubBranches()
  const { chapters } = useChapters()
  const { parishes } = useParishes()
  const { levels: educationLevels } = useEducationLevels()
  const { professions } = useProfessions()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<Person>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (myProfile) {
      setFormData({ ...myProfile })
    }
  }, [myProfile])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev: Partial<Person> | undefined) => ({ ...(prev || {}), [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!myProfile) return

    setError('')
    setLoading(true)

    try {
      const { error: updateError } = await supabase.from('person').update({
        first_name: formData.first_name,
        last_name: formData.last_name,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth || null,
        place_of_birth: formData.place_of_birth || null,
        branch_id: formData.branch_id || null,
        sub_branch_id: formData.sub_branch_id || null,
        chapter_id: formData.chapter_id || null,
        parish_id: formData.parish_id || null,
        education_level_id: formData.education_level_id || null,
        profession_id: formData.profession_id || null,
        phone: formData.phone || null,
        email: formData.email || null,
        address: formData.address || null,
        vocation_type: formData.vocation_type || 'None',
        religious_order: formData.religious_order || null,
        ordination_date: formData.ordination_date || null,
        diocese: formData.diocese || null,
      }).eq('id', myProfile.id)

      if (updateError) throw updateError

      setIsEditing(false)
    } catch (err: any) {
      setError(err.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!myProfile) {
    navigate('/register')
    return null
  }

  const branchOptions = [
    { value: '', label: 'Select a branch' },
    ...branches.map(b => ({ value: b.id, label: b.name }))
  ]

  const filteredSubBranches = subBranches.filter(sb => sb.branch_id === formData.branch_id)
  const subBranchOptions = [
    { value: '', label: 'Select a sub-branch (optional)' },
    ...filteredSubBranches.map(sb => ({ value: sb.id, label: sb.name }))
  ]

  const chapterOptions = [
    { value: '', label: 'Select a chapter (optional)' },
    ...chapters.map(c => ({ value: c.id, label: c.name }))
  ]

  const parishOptions = [
    { value: '', label: 'Select a parish (optional)' },
    ...parishes.map(p => ({ value: p.id, label: p.name }))
  ]

  const educationOptions = [
    { value: '', label: 'Select education level' },
    ...educationLevels.map(e => ({ value: e.id, label: e.name }))
  ]

  const professionOptions = [
    { value: '', label: 'Select profession' },
    ...professions.map(p => ({ value: p.id, label: p.name }))
  ]

  const genderOptions = [
    { value: '', label: 'Select gender' },
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' }
  ]

  const vocationOptions = [
    { value: 'None', label: 'None' },
    { value: 'Priest', label: 'Priest' },
    { value: 'Religious Brother', label: 'Religious Brother' },
    { value: 'Nun', label: 'Nun' },
    { value: 'Missionary', label: 'Missionary' },
    { value: 'Other', label: 'Other' }
  ]

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#e8e8e8]">Your Profile</h1>
            <p className="text-[#9ca3af]">Generation {myProfile.generation}</p>
          </div>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <Card>
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  name="first_name"
                  value={formData.first_name || ''}
                  required
                  onChange={handleChange}
                />
                <Input
                  label="Last Name"
                  name="last_name"
                  value={formData.last_name || ''}
                  required
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Gender"
                  name="gender"
                  value={formData.gender || ''}
                  options={genderOptions}
                  onChange={handleChange}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth || ''}
                  onChange={handleChange}
                />
              </div>

              <Input
                label="Place of Birth"
                name="place_of_birth"
                value={formData.place_of_birth || ''}
                onChange={handleChange}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Branch"
                  name="branch_id"
                  value={formData.branch_id || ''}
                  options={branchOptions}
                  onChange={handleChange}
                />
                <Select
                  label="Sub-Branch"
                  name="sub_branch_id"
                  value={formData.sub_branch_id || ''}
                  options={subBranchOptions}
                  onChange={handleChange}
                  disabled={!formData.branch_id}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Chapter"
                  name="chapter_id"
                  value={formData.chapter_id || ''}
                  options={chapterOptions}
                  onChange={handleChange}
                />
                <Select
                  label="Parish"
                  name="parish_id"
                  value={formData.parish_id || ''}
                  options={parishOptions}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Education Level"
                  name="education_level_id"
                  value={formData.education_level_id || ''}
                  options={educationOptions}
                  onChange={handleChange}
                />
                <Select
                  label="Profession"
                  name="profession_id"
                  value={formData.profession_id || ''}
                  options={professionOptions}
                  onChange={handleChange}
                />
              </div>

              <h3 className="text-lg font-semibold text-[#e8e8e8] pt-4 border-t border-[#2d3a4d]">Vocation (Religious Life)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Vocation Type"
                  name="vocation_type"
                  value={formData.vocation_type || 'None'}
                  options={vocationOptions}
                  onChange={handleChange}
                />
                <Input
                  label="Religious Order"
                  name="religious_order"
                  value={formData.religious_order || ''}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Ordination Date"
                  type="date"
                  name="ordination_date"
                  value={formData.ordination_date || ''}
                  onChange={handleChange}
                />
                <Input
                  label="Diocese"
                  name="diocese"
                  value={formData.diocese || ''}
                  onChange={handleChange}
                />
              </div>

              <h3 className="text-lg font-semibold text-[#e8e8e8] pt-4 border-t border-[#2d3a4d]">Contact (Private)</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Phone"
                  type="tel"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                />
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                />
              </div>

              <Textarea
                label="Address"
                name="address"
                value={formData.address || ''}
                onChange={handleChange}
                rows={2}
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" loading={loading}>Save Changes</Button>
                <Button type="button" variant="ghost" onClick={() => {
                  setIsEditing(false)
                  setFormData({ ...myProfile })
                }}>Cancel</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#9ca3af]">Name</p>
                  <p className="text-[#e8e8e8]">{myProfile.first_name} {myProfile.last_name}</p>
                </div>
                <div>
                  <p className="text-sm text-[#9ca3af]">Gender</p>
                  <p className="text-[#e8e8e8] capitalize">{myProfile.gender || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-[#9ca3af]">Date of Birth</p>
                  <p className="text-[#e8e8e8]">{myProfile.date_of_birth || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-[#9ca3af]">Place of Birth</p>
                  <p className="text-[#e8e8e8]">{myProfile.place_of_birth || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-[#9ca3af]">Branch</p>
                  <p className="text-[#e8e8e8]">{branches.find(b => b.id === myProfile.branch_id)?.name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-[#9ca3af]">Sub-Branch</p>
                  <p className="text-[#e8e8e8]">{filteredSubBranches.find(sb => sb.id === myProfile.sub_branch_id)?.name || '-'}</p>
                </div>
              </div>

              {myProfile.vocation_type && myProfile.vocation_type !== 'None' && (
                <div className="pt-4 border-t border-[#2d3a4d]">
                  <h3 className="text-lg font-semibold text-[#e8e8e8] mb-3">Vocation</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-[#9ca3af]">Type</p>
                      <p className="text-[#e8e8e8]">{myProfile.vocation_type}</p>
                    </div>
                    {myProfile.religious_order && (
                      <div>
                        <p className="text-sm text-[#9ca3af]">Religious Order</p>
                        <p className="text-[#e8e8e8]">{myProfile.religious_order}</p>
                      </div>
                    )}
                    {myProfile.ordination_date && (
                      <div>
                        <p className="text-sm text-[#9ca3af]">Ordination Date</p>
                        <p className="text-[#e8e8e8]">{myProfile.ordination_date}</p>
                      </div>
                    )}
                    {myProfile.diocese && (
                      <div>
                        <p className="text-sm text-[#9ca3af]">Diocese</p>
                        <p className="text-[#e8e8e8]">{myProfile.diocese}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
