import { request } from '../../shared/http'

export async function deleteNote(id: number) {
  await request(`/api/notes/${id}`, { method: 'DELETE' })
}
