import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import type { Person, Branch, SubBranch, Chapter, EducationLevel, Profession } from '../types'
import { Button, Card } from '../components/ui'

interface PersonWithRelations extends Person {
  father?: Person
  branch?: Branch
  sub_branch?: SubBranch
  chapter?: Chapter
  education_level?: EducationLevel
  profession?: Profession
}

export default function PersonPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [person, setPerson] = useState<PersonWithRelations | null>(null)
  const [children, setChildren] = useState<Person[]>([])
  const [siblings, setSiblings] = useState<Person[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    fetchPerson()
  }, [id])

  const fetchPerson = async () => {
    if (!id) return
    
    const { data: personData } = await supabase
      .from('person')
      .select(`
        *,
        branch:branch_id(name),
        sub_branch:sub_branch_id(name),
        chapter:chapter_id(name),
        education_level:education_level_id(name),
        profession:profession_id(name),
        father:father_id(first_name, last_name, id, generation)
      `)
      .eq('id', id)
      .single()

    if (personData) {
      setPerson(personData as PersonWithRelations)
      
      const { data: childrenData } = await supabase
        .from('person')
        .select('*')
        .eq('father_id', id)
        .order('date_of_birth', { ascending: true })
      
      if (childrenData) setChildren(childrenData)

      if (personData.father_id) {
        const { data: siblingsData } = await supabase
          .from('person')
          .select('*')
          .eq('father_id', personData.father_id)
          .neq('id', id)
          .order('first_name')
        
        if (siblingsData) setSiblings(siblingsData)
      }
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!person) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-[#e8e8e8] mb-4">Person Not Found</h1>
          <p className="text-[#9ca3af] mb-6">This profile may have been removed or doesn't exist.</p>
          <Link to="/directory">
            <Button>Back to Directory</Button>
          </Link>
        </div>
      </div>
    )
  }

  const isOwnProfile = user?.id === person.auth_user_id

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/directory" className="text-[#2d5a8a] hover:underline flex items-center gap-2">
            ← Back to Directory
          </Link>
        </div>

        <Card className="mb-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 bg-[#d4af37]/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-[#d4af37] text-3xl font-bold">
                {person.first_name[0]}{person.last_name[0]}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">
                {person.first_name} {person.last_name}
              </h1>
              <div className="flex flex-wrap gap-4 text-[#9ca3af]">
                {person.branch && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-7 20v-2c01.857M-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {person.branch.name}
                    {person.sub_branch && <span className="text-[#6b7280]"> / {person.sub_branch.name}</span>}
                  </span>
                )}
                {person.generation && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                    Generation {person.generation}
                  </span>
                )}
                {person.gender && (
                  <span className="capitalize flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {person.gender}
                  </span>
                )}
              </div>
            </div>
            {isOwnProfile && (
              <Link to="/profile">
                <Button variant="outline">Edit Profile</Button>
              </Link>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Personal Information</h2>
            <div className="space-y-3">
              {person.date_of_birth && (
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Date of Birth</span>
                  <span className="text-[#e8e8e8]">{new Date(person.date_of_birth).toLocaleDateString()}</span>
                </div>
              )}
              {person.place_of_birth && (
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Place of Birth</span>
                  <span className="text-[#e8e8e8]">{person.place_of_birth}</span>
                </div>
              )}
              {person.date_of_death && (
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Date of Death</span>
                  <span className="text-[#e8e8e8]">{new Date(person.date_of_death).toLocaleDateString()}</span>
                </div>
              )}
              {person.chapter && (
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Chapter</span>
                  <span className="text-[#e8e8e8]">{person.chapter.name}</span>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Education & Profession</h2>
            <div className="space-y-3">
              {person.education_level && (
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Education</span>
                  <span className="text-[#e8e8e8]">{person.education_level.name}</span>
                </div>
              )}
              {person.profession && (
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Profession</span>
                  <span className="text-[#e8e8e8]">{person.profession.name}</span>
                </div>
              )}
            </div>
          </Card>

          {person.vocation_type && person.vocation_type !== 'None' && (
            <Card>
              <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Vocation</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#9ca3af]">Type</span>
                  <span className="text-[#e8e8e8]">{person.vocation_type}</span>
                </div>
                {person.religious_order && (
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Religious Order</span>
                    <span className="text-[#e8e8e8]">{person.religious_order}</span>
                  </div>
                )}
                {person.ordination_date && (
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Ordination Date</span>
                    <span className="text-[#e8e8e8]">{new Date(person.ordination_date).toLocaleDateString()}</span>
                  </div>
                )}
                {person.diocese && (
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Diocese</span>
                    <span className="text-[#e8e8e8]">{person.diocese}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          {person.father && (
            <Card>
              <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Father</h2>
              <Link 
                to={`/person/${person.father.id}`}
                className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg hover:bg-[#2d3a4d] transition-colors"
              >
                <div className="w-10 h-10 bg-[#d4af37]/20 rounded-full flex items-center justify-center">
                  <span className="text-[#d4af37] text-sm font-semibold">
                    {person.father.first_name[0]}{person.father.last_name[0]}
                  </span>
                </div>
                <div>
                  <p className="text-[#e8e8e8] font-medium">
                    {person.father.first_name} {person.father.last_name}
                  </p>
                  <p className="text-xs text-[#6b7280]">Generation {person.father.generation}</p>
                </div>
              </Link>
            </Card>
          )}
        </div>

        {children.length > 0 && (
          <Card className="mt-6">
            <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Children ({children.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {children.map((child) => (
                <Link 
                  key={child.id}
                  to={`/person/${child.id}`}
                  className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg hover:bg-[#2d3a4d] transition-colors"
                >
                  <div className="w-10 h-10 bg-[#d4af37]/20 rounded-full flex items-center justify-center">
                    <span className="text-[#d4af37] text-sm font-semibold">
                      {child.first_name[0]}{child.last_name[0]}
                    </span>
                  </div>
                  <div>
                    <p className="text-[#e8e8e8] font-medium">
                      {child.first_name} {child.last_name}
                    </p>
                    <p className="text-xs text-[#6b7280]">{child.gender}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}

        {siblings.length > 0 && (
          <Card className="mt-6">
            <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Siblings ({siblings.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {siblings.map((sibling) => (
                <Link 
                  key={sibling.id}
                  to={`/person/${sibling.id}`}
                  className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg hover:bg-[#2d3a4d] transition-colors"
                >
                  <div className="w-10 h-10 bg-[#d4af37]/20 rounded-full flex items-center justify-center">
                    <span className="text-[#d4af37] text-sm font-semibold">
                      {sibling.first_name[0]}{sibling.last_name[0]}
                    </span>
                  </div>
                  <div>
                    <p className="text-[#e8e8e8] font-medium">
                      {sibling.first_name} {sibling.last_name}
                    </p>
                    <p className="text-xs text-[#6b7280]">Gen {sibling.generation}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
