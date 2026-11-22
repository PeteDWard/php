// A fetch wrapper that turns HTTP error statuses into exceptions.
export async function request(url: string, init?: RequestInit) {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  return response
}
