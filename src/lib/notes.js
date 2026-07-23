import { supabase } from './supabaseClient'

export async function getNotes() {
  const { data, error } = await supabase
    .from('notes')
    .select('id, content, created_at')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createNote(content) {
  const { data, error } = await supabase
    .from('notes')
    .insert({ content })
    .select('id, content, created_at')
    .single()

  if (error) throw error
  return data
}

export async function updateNote(id, content) {
  const { data, error } = await supabase
    .from('notes')
    .update({ content })
    .eq('id', id)
    .select('id, content, created_at')
    .single()

  if (error) throw error
  return data
}

export async function deleteNote(id) {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)

  if (error) throw error
}
