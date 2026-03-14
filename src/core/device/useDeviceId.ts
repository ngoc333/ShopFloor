import { useEffect, useState } from 'react'
import { readDeviceIdentity, resolveDeviceIdentity, type DeviceIdentity } from '@/core/device/device-service'

export function useDeviceId() {
  const [identity, setIdentity] = useState<DeviceIdentity | null>(() => readDeviceIdentity())

  useEffect(() => {
    let mounted = true

    async function load() {
      const resolved = await resolveDeviceIdentity()
      if (mounted) {
        setIdentity(resolved)
      }
    }

    void load()

    return () => {
      mounted = false
    }
  }, [])

  return identity
}
