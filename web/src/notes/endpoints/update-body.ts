import type { JSONContent } from '@tiptap/react'
import { request } from '../../shared/http'

export async function updateNoteBody(id: number, body: JSONContent) {
  await request(`/api/notes/${id}/body`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  })
}
