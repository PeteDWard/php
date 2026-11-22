import { request } from '../../shared/http'

export async function toggleNote(id: number) {
  await request(`/api/notes/${id}/toggle`, { method: 'POST' })
}
