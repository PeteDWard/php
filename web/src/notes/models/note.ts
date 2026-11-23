import type { JSONContent } from '@tiptap/react'

// Matches the JSON the API returns. Keep in step with the server's Note model.
export type Note = {
  id: number
  title: string
  done: boolean
  createdAt: string
  // The TipTap editor's document. Null until the note is first edited.
  body: JSONContent | null
}
