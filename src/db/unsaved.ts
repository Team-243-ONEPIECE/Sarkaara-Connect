// Store only a warning marker, never the draft's personal details.
export type DirtySchemes = Record<string, boolean>;
const key='saarkara-unsaved-documents';
export function readDirty(storage:Pick<Storage,'getItem'>):DirtySchemes { try { const data=JSON.parse(storage.getItem(key) ?? '{}'); return {gruha:data.gruha===true,scholarship:data.scholarship===true}; } catch { return {}; } }
export function writeDirty(storage:Pick<Storage,'setItem'>,value:DirtySchemes):void {try {storage.setItem(key,JSON.stringify({gruha:!!value.gruha,scholarship:!!value.scholarship}));}catch { /* The in-memory warning still works. */ }}
