import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Person } from '../types'
import { Card, Select } from '../components/ui'

interface TreePerson extends Person {
  children?: TreePerson[]
  expanded?: boolean
}

export default function TreePage() {
  const { id } = useParams<{ id: string }>()
  const [rootPerson, setRootPerson] = useState<TreePerson | null>(null)
  const [ancestors, setAncestors] = useState<TreePerson[]>([])
  const [descendants, setDescendants] = useState<TreePerson[]>([])
  const [loading, setLoading] = useState(true)
  const [generations, setGenerations] = useState(3)

  useEffect(() => {
    if (id) {
      fetchTreeData()
    }
  }, [id, generations])

  const fetchTreeData = async () => {
    if (!id) return
    setLoading(true)

    const { data: person } = await supabase
      .from('person')
      .select('*')
      .eq('id', id)
      .single()

    if (person) {
      setRootPerson(person as TreePerson)
      await fetchAncestors(person.id)
      await fetchDescendants(person.id)
    }
    setLoading(false)
  }

  const fetchAncestors = async (personId: string) => {
    const ancestorsList: TreePerson[] = []
    let currentId: string | null = personId
    let gen = 0

    while (currentId && gen < generations) {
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
          ancestorsList.push(father as TreePerson)
          currentId = father.id
        } else {
          currentId = null
        }
      } else {
        currentId = null
      }
      gen++
    }

    setAncestors(ancestorsList)
  }

  const fetchDescendants = async (personId: string) => {
    const descendantsList: TreePerson[] = []
    let queue = [personId]
    let currentGen = 0
    const maxGen = generations

    while (queue.length > 0 && currentGen < maxGen) {
      const nextQueue: string[] = []
      
      for (const pid of queue) {
        const { data } = await supabase
          .from('person')
          .select('*')
          .eq('father_id', pid)

        if (data) {
          for (const child of data) {
            descendantsList.push(child as TreePerson)
            nextQueue.push(child.id)
          }
        }
      }
      
      queue = nextQueue
      currentGen++
    }

    setDescendants(descendantsList)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!rootPerson) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-[#e8e8e8] mb-4">Person Not Found</h1>
          <Link to="/directory">
            <Card>
              <p className="text-[#9ca3af]">Go to Directory</p>
            </Card>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/directory" className="text-[#2d5a8a] hover:underline flex items-center gap-2 mb-2">
              ← Back to Directory
            </Link>
            <h1 className="text-3xl font-bold text-[#e8e8e8] mb-2">Family Tree</h1>
            <p className="text-[#9ca3af]">
              Viewing tree for {rootPerson.first_name} {rootPerson.last_name}
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <Select
              value={String(generations)}
              onChange={(e) => setGenerations(Number(e.target.value))}
              options={[
                { value: '2', label: '2 Generations' },
                { value: '3', label: '3 Generations' },
                { value: '5', label: '5 Generations' },
                { value: '10', label: '10 Generations' },
              ]}
            />
            <Link to={`/relationship?id1=${rootPerson.id}`}>
              <button className="px-4 py-2 border border-[#2d5a8a] text-[#2d5a8a] rounded-lg hover:bg-[#2d5a8a]/10 transition-colors">
                Find Relationship
              </button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-[#e8e8e8]">Ancestors</h2>
              <span className="text-sm text-[#9ca3af]">{ancestors.length} found</span>
            </div>
            {ancestors.length === 0 ? (
              <p className="text-[#9ca3af]">No ancestors found in the tree.</p>
            ) : (
              <div className="space-y-2">
                {ancestors.map((ancestor, index) => (
                  <div key={ancestor.id} className="relative">
                    <div className="absolute left-4 top-8 bottom-0 w-px bg-[#2d3a4d]" />
                    <Link
                      to={`/tree/${ancestor.id}`}
                      className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg hover:bg-[#2d3a4d] transition-colors relative z-10"
                    >
                      <div className="w-10 h-10 bg-[#d4af37]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-[#d4af37] text-sm font-semibold">
                          {ancestor.first_name[0]}{ancestor.last_name[0]}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-[#e8e8e8] font-medium">
                          {ancestor.first_name} {ancestor.last_name}
                        </p>
                        <p className="text-xs text-[#6b7280]">
                          Generation {ancestor.generation} • {ancestor.gender}
                        </p>
                      </div>
                      <div className="text-xs text-[#9ca3af]">
                        ↑ {index + 1}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-[#e8e8e8]">Descendants</h2>
              <span className="text-sm text-[#9ca3af]">{descendants.length} found</span>
            </div>
            {descendants.length === 0 ? (
              <p className="text-[#9ca3af]">No descendants found in the tree.</p>
            ) : (
              <div className="space-y-2">
                {descendants.map((descendant, index) => (
                  <div key={descendant.id} className="relative">
                    <div className="absolute left-4 top-8 bottom-0 w-px bg-[#2d3a4d]" />
                    <Link
                      to={`/tree/${descendant.id}`}
                      className="flex items-center gap-3 p-3 bg-[#141d2b] rounded-lg hover:bg-[#2d3a4d] transition-colors relative z-10"
                    >
                      <div className="w-10 h-10 bg-[#2d5a8a]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-[#2d5a8a] text-sm font-semibold">
                          {descendant.first_name[0]}{descendant.last_name[0]}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-[#e8e8e8] font-medium">
                          {descendant.first_name} {descendant.last_name}
                        </p>
                        <p className="text-xs text-[#6b7280]">
                          Generation {descendant.generation} • {descendant.gender}
                        </p>
                      </div>
                      <div className="text-xs text-[#9ca3af]">
                        ↓ {index + 1}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
