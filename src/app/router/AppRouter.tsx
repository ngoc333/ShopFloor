import { Route, Routes } from 'react-router-dom'
import { RuntimeRoutes } from '@/core/routes/RuntimeRoutes'
import { AppShell } from '@/app/shell/AppShell'
import { LogsPage } from '@/core/logging/LogsPage'
import { DeviceConfigPage } from '@/core/device/DeviceConfigPage'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/__logs" element={<LogsPage />} />
        <Route path="/device-config" element={<DeviceConfigPage />} />
        <Route path="*" element={<RuntimeRoutes />} />
      </Route>
    </Routes>
  )
}
