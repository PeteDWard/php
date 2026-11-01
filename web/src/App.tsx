import { useEffect, useState, type FormEvent } from 'react'
import { addNote, deleteNote, listNotes, toggleNote, type Note } from './api'

export function App() {
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Runs an API call, then refetches the list so the page matches the database.
  async function run(action?: () => Promise<void>) {
    try {
      await action?.()
      setNotes(await listNotes())
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong')
    }
  }

  useEffect(() => {
    void run()
  }, [])

  async function handleAdd(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    await run(() => addNote(title))
    setTitle('')
  }

  return (
    <main>
      <h1>Notes</h1>

      <form onSubmit={handleAdd}>
        <input
          aria-label="New note"
          placeholder="Add a note"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {error && <p role="alert">{error}</p>}

      {notes?.length === 0 && <p>No notes yet.</p>}

      {notes && notes.length > 0 && (
        <ul>
          {notes.map((note) => (
            <li key={note.id}>
              <label className={note.done ? 'done' : undefined}>
                <input
                  type="checkbox"
                  checked={note.done}
                  onChange={() => run(() => toggleNote(note.id))}
                />
                {note.title}
              </label>
              <button type="button" onClick={() => run(() => deleteNote(note.id))}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
