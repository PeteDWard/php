import { NoteEditor } from './editor'
import { useNotesViewState } from './viewstate'

export function NotesView() {
  const { notes, title, setTitle, error, add, toggle, remove } = useNotesViewState()

  return (
    <main>
      <h1>Notes</h1>

      <form onSubmit={add}>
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
                <input type="checkbox" checked={note.done} onChange={() => toggle(note.id)} />
                {note.title}
              </label>
              <button type="button" onClick={() => remove(note.id)}>
                Delete
              </button>
              <NoteEditor id={note.id} body={note.body} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
