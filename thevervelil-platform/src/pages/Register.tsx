import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useBranches, useSubBranches } from '../hooks/useData'
import { supabase } from '../lib/supabase'
import { Button, Input, Select, Card } from '../components/ui'

export default function RegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { branches } = useBranches()
  const { subBranches } = useSubBranches()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    gender: '',
    date_of_birth: '',
    place_of_birth: '',
    branch_id: '',
    sub_branch_id: '',
    fatherSearch: '',
    father_id: '',
    generation: 1
  })
  const [fatherSearch, setFatherSearch] = useState('')
  const [fatherResults, setFatherResults] = useState<{ id: string; first_name: string; last_name: string; generation: number }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (fatherSearch.length >= 2) {
      supabase.from('person').select('id, first_name, last_name, generation')
        .or(`first_name.ilike.%${fatherSearch}%,last_name.ilike.%${fatherSearch}%`)
        .eq('gender', 'male')
        .limit(10)
        .then(({ data }) => {
          if (data) setFatherResults(data)
        })
    } else {
      setFatherResults([])
    }
  }, [fatherSearch])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (name === 'branch_id') {
      setFormData(prev => ({ ...prev, sub_branch_id: '' }))
    }
  }

  const selectFather = (father: { id: string; first_name: string; last_name: string; generation: number }) => {
    setFormData(prev => ({ 
      ...prev, 
      father_id: father.id,
      fatherSearch: `${father.first_name} ${father.last_name}`,
      generation: (father.generation || 0) + 1
    }))
    setFatherSearch('')
    setFatherResults([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    
    setError('')
    setLoading(true)

    try {
      const { error: insertError } = await supabase.from('person').insert({
        first_name: formData.first_name,
        last_name: formData.last_name,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth || null,
        place_of_birth: formData.place_of_birth || null,
        branch_id: formData.branch_id || null,
        sub_branch_id: formData.sub_branch_id || null,
        father_id: formData.father_id || null,
        generation: formData.generation,
        auth_user_id: user.id,
        is_claimed: true,
        created_by_user_id: user.id
      }).select().single()

      if (insertError) throw insertError

      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Failed to create profile')
    } finally {
      setLoading(false)
    }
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

  const genderOptions = [
    { value: '', label: 'Select gender' },
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' }
  ]

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">Create Your Profile</h1>
          <p className="text-[#9ca3af]">Join the Thevervelil family heritage</p>
        </div>

        <Card>
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="First Name"
                name="first_name"
                value={formData.first_name}
                placeholder="Enter your first name"
                required
                onChange={handleChange}
              />
              <Input
                label="Last Name"
                name="last_name"
                value={formData.last_name}
                placeholder="Enter your last name"
                required
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Gender"
                name="gender"
                value={formData.gender}
                options={genderOptions}
                required
                onChange={handleChange}
              />
              <Input
                label="Date of Birth"
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
              />
            </div>

            <Input
              label="Place of Birth"
              name="place_of_birth"
              value={formData.place_of_birth}
              placeholder="City, State, Country"
              onChange={handleChange}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Branch"
                name="branch_id"
                value={formData.branch_id}
                options={branchOptions}
                required
                onChange={handleChange}
              />
              <Select
                label="Sub-Branch"
                name="sub_branch_id"
                value={formData.sub_branch_id}
                options={subBranchOptions}
                onChange={handleChange}
                disabled={!formData.branch_id}
              />
            </div>

            <div className="relative">
              <Input
                label="Father"
                name="fatherSearch"
                value={formData.fatherSearch}
                placeholder="Search for your father..."
                onChange={(e) => {
                  setFatherSearch(e.target.value)
                  handleChange(e)
                }}
              />
              {fatherResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-[#141d2b] border border-[#2d3a4d] rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {fatherResults.map(father => (
                    <button
                      key={father.id}
                      type="button"
                      onClick={() => selectFather(father)}
                      className="w-full px-4 py-2 text-left text-[#e8e8e8] hover:bg-[#2d3a4d] transition-colors"
                    >
                      {father.first_name} {father.last_name} (Gen {father.generation})
                    </button>
                  ))}
                </div>
              )}
              {formData.father_id && (
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, father_id: '', fatherSearch: '', generation: 1 }))}
                  className="mt-2 text-sm text-red-400 hover:text-red-300"
                >
                  Clear father selection
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-[#2d3a4d]">
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Create Profile
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
