const DEFAULT_BASE_URL = 'http://127.0.0.1:4567'
const DEFAULT_TOKEN = 'shopfloor-local-secret'

async function postCommand(path: string) {
  const response = await fetch(`${DEFAULT_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DEFAULT_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ source: 'digitalTwin.header' }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(body || `Agent request failed with ${response.status}`)
  }

  return response.json()
}

export function requestCloseBrowser() {
  return postCommand('/close-browser')
}

export function requestToggleBrowserMode() {
  return postCommand('/toggle-browser-mode')
}
