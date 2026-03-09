import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useBranches } from '../hooks/useData'
import { supabase } from '../lib/supabase'
import { Button, Input, Select, Textarea, Card } from '../components/ui'

export default function RequestBranchPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { branches } = useBranches()

  const [requestType, setRequestType] = useState<'branch' | 'sub_branch'>('branch')
  const [formData, setFormData] = useState({
    name: '',
    branch_id: '',
    reason: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (name === 'requestType') {
      setRequestType(value as 'branch' | 'sub_branch')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setError('')
    setLoading(true)

    try {
      if (requestType === 'branch') {
        const { error: insertError } = await supabase.from('branch_requests').insert({
          requested_by_user_id: user.id,
          name: formData.name,
          reason: formData.reason
        })
        if (insertError) throw insertError
      } else {
        if (!formData.branch_id) {
          throw new Error('Please select a parent branch')
        }
        const { error: insertError } = await supabase.from('sub_branch_requests').insert({
          requested_by_user_id: user.id,
          branch_id: formData.branch_id,
          name: formData.name,
          reason: formData.reason
        })
        if (insertError) throw insertError
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Failed to submit request')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full">
          <Card className="text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-[#e8e8e8] mb-2">Request Submitted</h2>
            <p className="text-[#9ca3af] mb-6">
              Your request has been submitted for admin review. You'll be notified once it's processed.
            </p>
            <Button onClick={() => navigate('/dashboard')} className="w-full">Back to Dashboard</Button>
          </Card>
        </div>
      </div>
    )
  }

  const branchOptions = [
    { value: '', label: 'Select a branch' },
    ...branches.map(b => ({ value: b.id, label: b.name }))
  ]

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">Request New Branch</h1>
          <p className="text-[#9ca3af]">Submit a request to create a new family branch</p>
        </div>

        <Card>
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#9ca3af] mb-3">Request Type</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setRequestType('branch')}
                  className={`flex-1 py-3 px-4 rounded-lg border transition-colors ${
                    requestType === 'branch'
                      ? 'border-[#d4af37] bg-[#d4af37]/10 text-[#d4af37]'
                      : 'border-[#2d3a4d] text-[#9ca3af] hover:border-[#2d5a8a]'
                  }`}
                >
                  New Branch
                </button>
                <button
                  type="button"
                  onClick={() => setRequestType('sub_branch')}
                  className={`flex-1 py-3 px-4 rounded-lg border transition-colors ${
                    requestType === 'sub_branch'
                      ? 'border-[#d4af37] bg-[#d4af37]/10 text-[#d4af37]'
                      : 'border-[#2d3a4d] text-[#9ca3af] hover:border-[#2d5a8a]'
                  }`}
                >
                  New Sub-Branch
                </button>
              </div>
            </div>

            {requestType === 'sub_branch' && (
              <Select
                label="Parent Branch"
                name="branch_id"
                value={formData.branch_id}
                options={branchOptions}
                required
                onChange={handleChange}
              />
            )}

            <Input
              label={requestType === 'branch' ? 'Branch Name' : 'Sub-Branch Name'}
              name="name"
              value={formData.name}
              placeholder={`Enter ${requestType === 'branch' ? 'branch' : 'sub-branch'} name`}
              required
              onChange={handleChange}
            />

            <Textarea
              label="Reason"
              name="reason"
              value={formData.reason}
              placeholder="Explain why this branch should be created..."
              required
              onChange={handleChange}
              rows={4}
            />

            <div className="pt-4">
              <Button type="submit" className="w-full" loading={loading}>
                Submit Request
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
