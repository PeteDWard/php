import { request } from '../../shared/http'
import type { Note } from '../models/note'

export async function getNotes(): Promise<Note[]> {
  const response = await request('/api/notes')
  return response.json()
}
