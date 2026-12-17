import { backupSchema, type BackupFile } from '../schemas/finance';

export type BackupParseResult = { ok: true; backup: BackupFile } | { ok: false; error: string };

/**
 * Parses and validates a backup JSON document before anything is restored.
 * Validation failures include the first Zod issue path so users/support can
 * identify which field is malformed without exposing raw file contents.
 */
export function parseBackupJson(raw: string): BackupParseResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  const result = backupSchema.safeParse(json);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join('.');
    const message = issue?.message ?? 'Invalid backup format.';
    return { ok: false, error: path ? `${path}: ${message}` : message };
  }

  return { ok: true, backup: result.data };
}
