export type Note = {
  id: number
  title: string
  done: boolean
  createdAt: string
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`/api/notes${path}`, init)
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  return response
}

export async function listNotes(): Promise<Note[]> {
  const response = await request('')
  return response.json()
}

export async function addNote(title: string) {
  await request('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
}

export async function toggleNote(id: number) {
  await request(`/${id}/toggle`, { method: 'POST' })
}

export async function deleteNote(id: number) {
  await request(`/${id}`, { method: 'DELETE' })
}
