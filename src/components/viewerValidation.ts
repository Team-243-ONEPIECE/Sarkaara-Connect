export const MAX_VIEWER_BYTES = 10_000_000;
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
export type ViewerValidation = 'ok' | 'type' | 'size';
export function validateViewerFile(file: Pick<File, 'type' | 'size'>): ViewerValidation {
 if (!allowedTypes.has(file.type)) return 'type';
 if (file.size > MAX_VIEWER_BYTES) return 'size';
 return 'ok';
}
