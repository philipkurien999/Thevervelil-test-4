import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useBranches } from '../hooks/useData'
import type { Person } from '../types'
import { Button, Input, Select, Card } from '../components/ui'

interface PersonWithBranch extends Person {
  branch_name?: string
}

export default function DirectoryPage() {
  const { branches } = useBranches()
  
  const [people, setPeople] = useState<PersonWithBranch[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBranch, setSelectedBranch] = useState('')
  const [selectedGeneration, setSelectedGeneration] = useState('')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  
  const pageSize = 20

  useEffect(() => {
    fetchPeople()
  }, [searchQuery, selectedBranch, selectedGeneration, page])

  const fetchPeople = async () => {
    setLoading(true)
    
    let query = supabase
      .from('person')
      .select('*, branch:branch_id(name)', { count: 'exact' })
      .order('first_name')
      .order('last_name')
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (searchQuery) {
      query = query.or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%`)
    }

    if (selectedBranch) {
      query = query.eq('branch_id', selectedBranch)
    }

    if (selectedGeneration) {
      query = query.eq('generation', parseInt(selectedGeneration))
    }

    const { data, count, error } = await query

    if (!error && data) {
      const peopleWithBranch = data.map((p: any) => ({
        ...p,
        branch_name: p.branch?.name
      }))
      setPeople(peopleWithBranch)
      setTotalCount(count || 0)
    }
    setLoading(false)
  }

  const totalPages = Math.ceil(totalCount / pageSize)

  const generationOptions = [
    { value: '', label: 'All Generations' },
    ...Array.from({ length: 10 }, (_, i) => ({
      value: String(i + 1),
      label: `Generation ${i + 1}`
    }))
  ]

  const branchOptions = [
    { value: '', label: 'All Branches' },
    ...branches.map(b => ({ value: b.id, label: b.name }))
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchPeople()
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedBranch('')
    setSelectedGeneration('')
    setPage(1)
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">Family Directory</h1>
          <p className="text-[#9ca3af]">Browse and discover members of the Thevervelil family</p>
        </div>

        <Card className="mb-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                options={branchOptions}
              />
              <Select
                value={selectedGeneration}
                onChange={(e) => setSelectedGeneration(e.target.value)}
                options={generationOptions}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit">Search</Button>
              <Button type="button" variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          </form>
        </Card>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
          </div>
        ) : people.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-[#9ca3af]">No family members found matching your criteria.</p>
            <Button variant="outline" className="mt-4" onClick={clearFilters}>
              Clear Filters
            </Button>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {people.map((person) => (
                <Link key={person.id} to={`/person/${person.id}`}>
                  <Card className="hover:border-[#2d5a8a] transition-colors h-full">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-[#d4af37]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-[#d4af37] font-semibold">
                          {person.first_name[0]}{person.last_name[0]}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-[#e8e8e8] truncate">
                          {person.first_name} {person.last_name}
                        </h3>
                        {person.branch_name && (
                          <p className="text-sm text-[#9ca3af] truncate">
                            {person.branch_name}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-1 text-xs text-[#6b7280]">
                          {person.generation && (
                            <span>Gen {person.generation}</span>
                          )}
                          {person.gender && (
                            <span className="capitalize">{person.gender}</span>
                          )}
                          {person.place_of_birth && (
                            <span className="truncate">{person.place_of_birth}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="text-[#9ca3af] px-4">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
