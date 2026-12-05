import Dexie, { type Table } from 'dexie';
export type LedgerEntry = { id?: number; schemeId: string; month: string; status: 'received' | 'not_received' | 'unknown' };
class AppDB extends Dexie {
  settings!: Table<{ key: string; value: string | boolean }, string>;
  ledger!: Table<LedgerEntry, number>;
  constructor() { super('saarkara-connect'); this.version(1).stores({ settings: 'key', ledger: '++id, schemeId, month' }); }
}
export const db = new AppDB();
