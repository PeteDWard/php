import { request } from '../../shared/http'

export async function createNote(title: string) {
  await request('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
}
