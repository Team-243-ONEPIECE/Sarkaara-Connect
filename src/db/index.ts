import Dexie, { type Table } from 'dexie';
export type LedgerEntry = { id?: number; schemeId: string; month: string; status: 'received' | 'not_received' | 'unknown'; sample?: boolean };
class AppDB extends Dexie {
  settings!: Table<{ key: string; value: string | boolean }, string>;
  ledger!: Table<LedgerEntry, number>;
  constructor() {
    super('saarkara-connect');
    this.version(1).stores({ settings: 'key', ledger: '++id, schemeId, month' });
    // Keep the newest entry if an older database contains duplicates.
    this.version(2).stores({ ledger: '++id, schemeId, month' }).upgrade(async tx => {
      const table = tx.table<LedgerEntry, number>('ledger');
      const entries = await table.orderBy('id').reverse().toArray();
      const seen = new Set<string>();
      for (const entry of entries) {
        const key = JSON.stringify([entry.schemeId, entry.month]);
        if (seen.has(key) && entry.id !== undefined) await table.delete(entry.id);
        else seen.add(key);
      }
    });
    this.version(3).stores({ ledger: '++id, schemeId, month, &[schemeId+month]' });
  }
}
export const db = new AppDB();
