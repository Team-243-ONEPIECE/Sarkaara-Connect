import { describe, expect, it } from 'vitest';
import { db } from './index';
describe('database schema', () => { it('defines local settings and ledger tables', () => { expect(db.tables.map(table => table.name)).toEqual(['settings', 'ledger', 'documents', 'followups']); }); });
