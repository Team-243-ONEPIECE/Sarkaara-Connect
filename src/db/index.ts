import Dexie, { type Table } from 'dexie';
export type LedgerEntry = { id?: number; schemeId: string; month: string; status: 'received' | 'not_received' | 'unknown'; sample?: boolean };
class AppDB extends Dexie {
  settings!: Table<{ key: string; value: string | boolean }, string>;
  ledger!: Table<LedgerEntry, number>;
  documents!: Table<DocumentRecord, string>;
  followups!: Table<FollowUp, string>;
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
    this.version(4).stores({ documents: 'schemeId' });
    this.version(5).stores({ followups: 'schemeId' });
  }
}
export const db = new AppDB();

export type DocumentKind = 'aadhaar' | 'ration' | 'passbook' | 'portal';
export type DocumentFields = { name: string; dob: string; address: string };
export type Answer = 'yes' | 'no' | 'unsure';
export type ScholarshipStage = 'defective' | 'pending_institute' | 'pending_officer' | 'success_no_credit' | 'failed' | 'beneficiary_type_error' | 'sanctioned_not_initiated' | 'not_sure';
export type DocumentRecord = { scholarshipStage?: ScholarshipStage; schemeId: string; documents: Partial<Record<DocumentKind, DocumentFields>>; answers: { active: Answer; seeded: Answer; head: Answer }; sample: boolean };

export type FollowUp = { sample?:boolean; schemeId:string; outcome: '' | 'yes' | 'no' | 'not_yet'; wrongRule: string };
