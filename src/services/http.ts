// fetch não lança em 4xx/5xx; o TanStack Query precisa de um throw para marcar erro.
export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)

  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${url} → ${res.status}`)

  return res.json()
}

export const postJson = <T>(url: string, body: unknown) =>
  fetchJson<T>(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
