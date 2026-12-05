import { db } from './index';
import type { AreaSignal } from '../engine/triage';
// The promise also prevents a navigation from reading a signal while its removal is pending.
let pending:Promise<void>=Promise.resolve();
export function invalidateSampleSignal():Promise<void> { pending=pending.then(()=>db.settings.delete('sampleAreaSignal')); return pending; }
export async function readSampleSignal():Promise<AreaSignal|undefined> { await pending; const entry=await db.settings.get('sampleAreaSignal'); if(typeof entry?.value!=='string') return; try {return JSON.parse(entry.value) as AreaSignal;} catch {return;} }
