import { useEffect, useState, type FormEvent } from 'react'
import { createNote } from './endpoints/create'
import { deleteNote } from './endpoints/delete'
import { getNotes } from './endpoints/get'
import { toggleNote } from './endpoints/toggle'
import type { Note } from './models/note'

// Holds the state and actions for the notes view, so view.tsx only renders.
export function useNotesViewState() {
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Runs an API call, then refetches the list so the page matches the database.
  async function run(action?: () => Promise<void>) {
    try {
      await action?.()
      setNotes(await getNotes())
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong')
    }
  }

  useEffect(() => {
    void run()
  }, [])

  async function add(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    await run(() => createNote(title))
    setTitle('')
  }

  return {
    notes,
    title,
    setTitle,
    error,
    add,
    toggle: (id: number) => run(() => toggleNote(id)),
    remove: (id: number) => run(() => deleteNote(id)),
  }
}
