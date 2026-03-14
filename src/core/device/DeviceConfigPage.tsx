import { useState } from 'react'
import { AppHeader } from '@/shared/components/layout/AppHeader'
import { ScreenContainer } from '@/shared/components/layout/ScreenContainer'
import { Card } from '@/shared/components/surfaces/Card'
import { useDeviceId } from '@/core/device/useDeviceId'
import { createConfiguredDeviceIdentity, readDeviceIdentity, resolveDeviceIdentity, writeDeviceIdentity } from '@/core/device/device-service'

export function DeviceConfigPage() {
  const identity = useDeviceId()
  const [deviceId, setDeviceId] = useState(() => readDeviceIdentity()?.deviceId ?? '')

  async function handleRefresh() {
    const next = await resolveDeviceIdentity()
    setDeviceId(next.deviceId)
  }

  function handleSave() {
    const current = readDeviceIdentity()
    writeDeviceIdentity(createConfiguredDeviceIdentity(deviceId, current))
  }

  function handleReset() {
    const current = readDeviceIdentity()
    setDeviceId(current?.deviceId ?? '')
  }

  return (
    <>
      <AppHeader title="Device Config" />
      <ScreenContainer title="Device Config" subtitle="Configure and inspect the device identity used by ShopFloor.">
        <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
          <Card className="space-y-4">
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">Device ID</p>
              <input
                className="mt-2 w-full rounded-2xl border border-[var(--color-border)] px-4 py-3 text-base"
                value={deviceId}
                onChange={(event) => setDeviceId(event.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button className="rounded-xl bg-[var(--color-brand-primary)] px-4 py-2 text-sm font-semibold text-white" onClick={handleSave}>
                Save
              </button>
              <button className="rounded-xl border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold" onClick={handleReset}>
                Reset
              </button>
              <button className="rounded-xl border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold" onClick={() => void handleRefresh()}>
                Refresh Detection
              </button>
            </div>
          </Card>

          <Card className="space-y-3">
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">Current Device ID</p>
              <p className="mt-1 text-lg font-semibold">{identity?.deviceId ?? '-'}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">Machine Name</p>
              <p className="mt-1 text-base font-medium">{identity?.machineName ?? '-'}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">IP</p>
              <p className="mt-1 text-base font-medium">{identity?.ip ?? '-'}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">Source</p>
              <p className="mt-1 text-base font-medium">{identity?.source ?? '-'}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">Updated At</p>
              <p className="mt-1 text-base font-medium">{identity?.updatedAt ?? '-'}</p>
            </div>
          </Card>
        </div>
      </ScreenContainer>
    </>
  )
}
