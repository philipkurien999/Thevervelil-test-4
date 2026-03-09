import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Person } from '../types'
import { Card, Input } from '../components/ui'

interface PersonWithDepth extends Person {
  depth?: number
  path?: string
}

function calculateRelationship(person1: PersonWithDepth, person2: PersonWithDepth, ancestors1: PersonWithDepth[], ancestors2: PersonWithDepth[]): string {
  if (person1.id === person2.id) {
    return 'Same person'
  }

  const ancestorMap1 = new Map(ancestors1.map(a => [a.id, a]))
  const ancestorMap2 = new Map(ancestors2.map(a => [a.id, a]))

  let lca: PersonWithDepth | null = null

  for (const ancestor of ancestors1) {
    if (ancestorMap2.has(ancestor.id)) {
      lca = ancestor
      break
    }
  }

  if (!lca) {
    for (const ancestor of ancestors2) {
      if (ancestorMap1.has(ancestor.id)) {
        lca = ancestor
        break
      }
    }
  }

  if (!lca) {
    const gen1 = person1.generation || 0
    const gen2 = person2.generation || 0
    
    if (gen1 === gen2 && person1.father_id === person2.father_id) {
      return 'Sibling'
    }
    
    if (person1.father_id === person2.id) {
      return 'Parent/Child'
    }
    if (person2.father_id === person1.id) {
      return 'Parent/Child'
    }

    return 'No direct relationship found'
  }

  const genDiff = (person1.generation || 0) - (lca.generation || 0)
  const genDiff2 = (person2.generation || 0) - (lca.generation || 0)

  if (genDiff === 1 && genDiff2 === 1) {
    return 'Sibling'
  }

  if (genDiff === 1 && genDiff2 > 1) {
    const relation = getCousinDescription(genDiff2 - 1)
    return `Uncle/Aunt (${relation})`
  }

  if (genDiff > 1 && genDiff2 === 1) {
    const relation = getCousinDescription(genDiff - 1)
    return `Niece/Nephew (${relation})`
  }

  if (genDiff > 0 && genDiff2 > 0) {
    const removed = Math.abs(genDiff - genDiff2)
    const level = Math.min(genDiff, genDiff2) - 1
    if (removed === 0) {
      return `${getCousinDescription(level)} Cousin`
    } else {
      return `${getCousinDescription(level)} Cousin, ${removed} time(s) removed`
    }
  }

  return `Connected through ${lca.first_name} ${lca.last_name}`
}

function getCousinDescription(level: number): string {
  const cousins = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth']
  return cousins[level] || `${level}th`
}

export default function RelationshipPage() {
  const [searchParams] = useSearchParams()
  const [search1, setSearch1] = useState('')
  const [search2, setSearch2] = useState('')
  const [results1, setResults1] = useState<Person[]>([])
  const [results2, setResults2] = useState<Person[]>([])
  const [selected1, setSelected1] = useState<PersonWithDepth | null>(null)
  const [selected2, setSelected2] = useState<PersonWithDepth | null>(null)
  const [ancestors1, setAncestors1] = useState<PersonWithDepth[]>([])
  const [ancestors2, setAncestors2] = useState<PersonWithDepth[]>([])
  const [relationship, setRelationship] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const id1 = searchParams.get('id1')
    const id2 = searchParams.get('id2')
    if (id1 && id2) {
      loadPerson(id1, 1)
      loadPerson(id2, 2)
    }
  }, [searchParams])

  const loadPerson = async (id: string, num: 1 | 2) => {
    const { data } = await supabase
      .from('person')
      .select('*')
      .eq('id', id)
      .single()

    if (data) {
      if (num === 1) {
        setSelected1(data as PersonWithDepth)
        fetchAncestors(data.id, 1)
      } else {
        setSelected2(data as PersonWithDepth)
        fetchAncestors(data.id, 2)
      }
    }
  }

  const fetchAncestors = async (personId: string, num: 1 | 2) => {
    const ancestors: PersonWithDepth[] = []
    let currentId: string | null = personId
    let depth = 0

    while (currentId) {
      const { data }: { data: Person | null } = await supabase
        .from('person')
        .select('*')
        .eq('id', currentId)
        .single()

      if (data && data.father_id) {
        const { data: father }: { data: Person | null } = await supabase
          .from('person')
          .select('*')
          .eq('id', data.father_id)
          .single()

        if (father) {
          ancestors.push({ ...father, depth })
          currentId = father.id
          depth++
        } else {
          currentId = null
        }
      } else {
        currentId = null
      }
    }

    if (num === 1) {
      setAncestors1(ancestors)
    } else {
      setAncestors2(ancestors)
    }
  }

  useEffect(() => {
    if (search1.length >= 2) {
      supabase
        .from('person')
        .select('id, first_name, last_name, generation')
        .or(`first_name.ilike.%${search1}%,last_name.ilike.%${search1}%`)
        .limit(10)
        .then(({ data }) => {
          if (data) setResults1(data as Person[])
        })
    } else {
      setResults1([])
    }
  }, [search1])

  useEffect(() => {
    if (search2.length >= 2) {
      supabase
        .from('person')
        .select('id, first_name, last_name, generation')
        .or(`first_name.ilike.%${search2}%,last_name.ilike.%${search2}%`)
        .limit(10)
        .then(({ data }) => {
          if (data) setResults2(data as Person[])
        })
    } else {
      setResults2([])
    }
  }, [search2])

  useEffect(() => {
    if (selected1 && selected2 && ancestors1.length >= 0 && ancestors2.length >= 0) {
      setLoading(true)
      setTimeout(() => {
        const rel = calculateRelationship(selected1, selected2, ancestors1, ancestors2)
        setRelationship(rel)
        setLoading(false)
      }, 100)
    }
  }, [selected1, selected2, ancestors1, ancestors2])

  const selectPerson1 = (person: Person) => {
    setSelected1({ ...person, depth: 0 })
    setSearch1('')
    setResults1([])
    fetchAncestors(person.id, 1)
  }

  const selectPerson2 = (person: Person) => {
    setSelected2({ ...person, depth: 0 })
    setSearch2('')
    setResults2([])
    fetchAncestors(person.id, 2)
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link to="/directory" className="text-[#2d5a8a] hover:underline flex items-center gap-2 mb-2">
            ← Back to Directory
          </Link>
          <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">Relationship Discovery</h1>
          <p className="text-[#9ca3af]">Find how any two family members are related</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card>
            <h2 className="text-lg font-semibold text-[#e8e8e8] mb-4">Person A</h2>
            {selected1 ? (
              <div className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg">
                <div className="w-10 h-10 bg-[#d4af37]/20 rounded-full flex items-center justify-center">
                  <span className="text-[#d4af37] text-sm font-semibold">
                    {selected1.first_name[0]}{selected1.last_name[0]}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-[#e8e8e8] font-medium">
                    {selected1.first_name} {selected1.last_name}
                  </p>
                  <p className="text-xs text-[#6b7280]">Generation {selected1.generation}</p>
                </div>
                <button
                  onClick={() => { setSelected1(null); setAncestors1([]); setRelationship(null) }}
                  className="text-[#9ca3af] hover:text-red-400"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="relative">
                <Input
                  placeholder="Search for person..."
                  value={search1}
                  onChange={(e) => setSearch1(e.target.value)}
                />
                {results1.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-[#141d2b] border border-[#2d3a4d] rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {results1.map(person => (
                      <button
                        key={person.id}
                        onClick={() => selectPerson1(person)}
                        className="w-full px-4 py-2 text-left text-[#e8e8e8] hover:bg-[#2d3a4d] transition-colors"
                      >
                        {person.first_name} {person.last_name} (Gen {person.generation})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-[#e8e8e8] mb-4">Person B</h2>
            {selected2 ? (
              <div className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg">
                <div className="w-10 h-10 bg-[#2d5a8a]/20 rounded-full flex items-center justify-center">
                  <span className="text-[#2d5a8a] text-sm font-semibold">
                    {selected2.first_name[0]}{selected2.last_name[0]}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-[#e8e8e8] font-medium">
                    {selected2.first_name} {selected2.last_name}
                  </p>
                  <p className="text-xs text-[#6b7280]">Generation {selected2.generation}</p>
                </div>
                <button
                  onClick={() => { setSelected2(null); setAncestors2([]); setRelationship(null) }}
                  className="text-[#9ca3af] hover:text-red-400"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="relative">
                <Input
                  placeholder="Search for person..."
                  value={search2}
                  onChange={(e) => setSearch2(e.target.value)}
                />
                {results2.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-[#141d2b] border border-[#2d3a4d] rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {results2.map(person => (
                      <button
                        key={person.id}
                        onClick={() => selectPerson2(person)}
                        className="w-full px-4 py-2 text-left text-[#e8e8e8] hover:bg-[#2d3a4d] transition-colors"
                      >
                        {person.first_name} {person.last_name} (Gen {person.generation})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {selected1 && selected2 && (
          <Card className={loading ? 'opacity-50' : ''}>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-[#e8e8e8] mb-4">Relationship</h2>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
                </div>
              ) : relationship ? (
                <div className="py-6">
                  <div className="text-3xl font-bold text-[#d4af37] mb-2">
                    {relationship}
                  </div>
                  <p className="text-[#9ca3af]">
                    {selected1.first_name} {selected1.last_name} and{' '}
                    {selected2.first_name} {selected2.last_name}
                  </p>
                </div>
              ) : (
                <p className="text-[#9ca3af] py-6">Calculating...</p>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
