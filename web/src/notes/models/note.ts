// Matches the JSON the API returns. Keep in step with the server's Note model.
export type Note = {
  id: number
  title: string
  done: boolean
  createdAt: string
}
