import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Person, Branch, SubBranch, Chapter, Parish, EducationLevel, Profession } from '../types'

export function useBranches() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('branch').select('*').order('name')
      .then(({ data, error }) => {
        if (!error && data) setBranches(data as Branch[])
        setLoading(false)
      })
  }, [])

  return { branches, loading }
}

export function useSubBranches(branchId?: string) {
  const [subBranches, setSubBranches] = useState<SubBranch[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let query = supabase.from('sub_branch').select('*').order('name')
    if (branchId) {
      query = query.eq('branch_id', branchId)
    }
    query.then(({ data, error }) => {
      if (!error && data) setSubBranches(data as SubBranch[])
      setLoading(false)
    })
  }, [branchId])

  return { subBranches, loading }
}

export function useChapters() {
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('chapter').select('*').order('name')
      .then(({ data, error }) => {
        if (!error && data) setChapters(data as Chapter[])
        setLoading(false)
      })
  }, [])

  return { chapters, loading }
}

export function useParishes() {
  const [parishes, setParishes] = useState<Parish[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('parish').select('*').order('name')
      .then(({ data, error }) => {
        if (!error && data) setParishes(data as Parish[])
        setLoading(false)
      })
  }, [])

  return { parishes, loading }
}

export function useEducationLevels() {
  const [levels, setLevels] = useState<EducationLevel[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('education_level').select('*').order('name')
      .then(({ data, error }) => {
        if (!error && data) setLevels(data as EducationLevel[])
        setLoading(false)
      })
  }, [])

  return { levels, loading }
}

export function useProfessions() {
  const [professions, setProfessions] = useState<Profession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('profession').select('*').order('name')
      .then(({ data, error }) => {
        if (!error && data) setProfessions(data as Profession[])
        setLoading(false)
      })
  }, [])

  return { professions, loading }
}

export function usePerson(personId?: string) {
  const [person, setPerson] = useState<Person | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!personId) {
      setLoading(false)
      return
    }

    supabase.from('person').select('*').eq('id', personId).single()
      .then(({ data, error }) => {
        if (!error && data) setPerson(data as Person)
        setLoading(false)
      })
  }, [personId])

  return { person, loading }
}

export function useSearchPeople(query: string) {
  const [results, setResults] = useState<Person[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([])
      return
    }

    setLoading(true)
    supabase.from('person').select('id, first_name, last_name, generation, branch_id').or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%`).limit(20)
      .then(({ data, error }) => {
        if (!error && data) setResults(data as Person[])
        setLoading(false)
      })
  }, [query])

  return { results, loading }
}
