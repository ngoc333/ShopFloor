export interface DeviceIdentity {
  deviceId: string
  machineName?: string | null
  ip?: string | null
  source: 'shopfloor-run' | 'configured-web' | 'web-fallback'
  configured: boolean
  updatedAt: string
}

const DEVICE_IDENTITY_STORAGE_KEY = 'shopfloor.device-identity'
const DEVICE_UID_STORAGE_KEY = 'shopfloor.device-uid'

function formatLocalTimestamp(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

function getOrCreateUid() {
  const current = localStorage.getItem(DEVICE_UID_STORAGE_KEY)
  if (current) {
    return current
  }

  const next = crypto.randomUUID().slice(0, 8).toUpperCase()
  localStorage.setItem(DEVICE_UID_STORAGE_KEY, next)
  return next
}

export function buildUnknownDeviceId() {
  return `UNKNOWN-DEVICE-${getOrCreateUid()}`
}

export function readDeviceIdentity(): DeviceIdentity | null {
  const raw = localStorage.getItem(DEVICE_IDENTITY_STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as DeviceIdentity
  } catch {
    return null
  }
}

export function writeDeviceIdentity(identity: DeviceIdentity) {
  localStorage.setItem(DEVICE_IDENTITY_STORAGE_KEY, JSON.stringify(identity))
}

export function getStoredDeviceId() {
  return readDeviceIdentity()?.deviceId ?? 'UNKNOWN-DEVICE'
}

export function createConfiguredDeviceIdentity(deviceId: string, existing?: DeviceIdentity | null): DeviceIdentity {
  return {
    deviceId: deviceId.trim() || buildUnknownDeviceId(),
    machineName: existing?.machineName ?? null,
    ip: existing?.ip ?? null,
    source: 'configured-web',
    configured: true,
    updatedAt: formatLocalTimestamp(new Date()),
  }
}

async function fetchJson<T>(url: string) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return (await response.json()) as T
}

async function resolveIpFromServer() {
  try {
    const data = await fetchJson<{ ip?: string | null }>(`${import.meta.env.VITE_API_BASE_URL ?? ''}/api/client-ip`)
    return data.ip ?? null
  } catch {
    return null
  }
}

interface ShopFloorRunHealth {
  deviceId?: string | null
  machineName?: string | null
  ip?: string | null
}

async function resolveFromShopFloorRun(): Promise<DeviceIdentity | null> {
  try {
    const data = await fetchJson<ShopFloorRunHealth>('http://127.0.0.1:4567/health')
    const deviceId = data.deviceId?.trim() || data.machineName?.trim()
    if (!deviceId) {
      return null
    }

    return {
      deviceId,
      machineName: data.machineName ?? null,
      ip: data.ip ?? null,
      source: 'shopfloor-run',
      configured: false,
      updatedAt: formatLocalTimestamp(new Date()),
    }
  } catch {
    return null
  }
}

export async function resolveDeviceIdentity(): Promise<DeviceIdentity> {
  const existing = readDeviceIdentity()
  if (existing?.configured && existing.deviceId) {
    return existing
  }

  const fromRun = await resolveFromShopFloorRun()
  if (fromRun) {
    writeDeviceIdentity(fromRun)
    return fromRun
  }

  const ip = await resolveIpFromServer()
  const fallback: DeviceIdentity = {
    deviceId: existing?.deviceId || buildUnknownDeviceId(),
    machineName: existing?.machineName ?? null,
    ip,
    source: 'web-fallback',
    configured: existing?.configured ?? false,
    updatedAt: formatLocalTimestamp(new Date()),
  }
  writeDeviceIdentity(fallback)
  return fallback
}
