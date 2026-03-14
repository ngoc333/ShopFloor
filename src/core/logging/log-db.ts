import Dexie, { type Table } from 'dexie'
import type { LogEntry } from '@/core/logging/log-store'

class ShopFloorLogDb extends Dexie {
  logs!: Table<LogEntry, string>

  constructor() {
    super('ShopFloorLogsDb')
    this.version(1).stores({
      logs: 'id,timestampUtc,event,screenKey,level',
    })
  }
}

export const logDb = new ShopFloorLogDb()
