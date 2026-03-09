import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import type { Person } from '../types'
import { Button, Card } from '../components/ui'

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [myProfile, setMyProfile] = useState<Person | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    supabase.from('person').select('*').eq('auth_user_id', user.id).single()
      .then(({ data }) => {
        setMyProfile(data as Person)
        setLoading(false)
      })
  }, [user])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!myProfile) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-[#e8e8e8] mb-4">Welcome!</h1>
          <p className="text-[#9ca3af] mb-8">Complete your profile to join the family tree.</p>
          <Link to="/register">
            <Button size="lg">Create Your Profile</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">Welcome, {myProfile.first_name}!</h1>
          <p className="text-[#9ca3af]">Manage your profile and explore your family lineage</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:border-[#2d5a8a] transition-colors">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-[#d4af37]/20 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-[#d4af37]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-[#e8e8e8]">Your Profile</h3>
                <p className="text-sm text-[#9ca3af]">Generation {myProfile.generation}</p>
              </div>
            </div>
            <p className="text-[#9ca3af] mb-4">
              {myProfile.first_name} {myProfile.last_name}
            </p>
            <Link to="/profile">
              <Button variant="outline" className="w-full">View Profile</Button>
            </Link>
          </Card>

          <Card className="hover:border-[#2d5a8a] transition-colors">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-[#2d5a8a]/20 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-[#2d5a8a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-[#e8e8e8]">Family Directory</h3>
                <p className="text-sm text-[#9ca3af]">Browse members</p>
              </div>
            </div>
            <p className="text-[#9ca3af] mb-4">
              Explore your relatives and discover connections
            </p>
            <Link to="/directory">
              <Button variant="outline" className="w-full">View Directory</Button>
            </Link>
          </Card>

          <Card className="hover:border-[#2d5a8a] transition-colors">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-[#e8e8e8]">Add Family Member</h3>
                <p className="text-sm text-[#9ca3af]">Expand the tree</p>
              </div>
            </div>
            <p className="text-[#9ca3af] mb-4">
              Add your children, spouse, or ancestors
            </p>
            <Link to="/add-member">
              <Button variant="outline" className="w-full">Add Member</Button>
            </Link>
          </Card>

          <Card className="hover:border-[#2d5a8a] transition-colors">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-[#e8e8e8]">Request Branch</h3>
                <p className="text-sm text-[#9ca3af]">Create new branch</p>
              </div>
            </div>
            <p className="text-[#9ca3af] mb-4">
              Submit a request to create a new family branch
            </p>
            <Link to="/request-branch">
              <Button variant="outline" className="w-full">Request Branch</Button>
            </Link>
          </Card>
        </div>

        {profile?.role === 'admin' && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Admin Tools</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link to="/admin/requests">
                <Card className="hover:border-red-500 transition-colors">
                  <h3 className="font-semibold text-[#e8e8e8]">Pending Requests</h3>
                  <p className="text-sm text-[#9ca3af]">Review branch/sub-branch requests</p>
                </Card>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
