export type ChangeStatus = 'added' | 'modified' | 'deleted' | 'renamed' | 'copied' | 'typeChanged' | 'unmerged' | 'unknown';

export interface ChangedFile {
  status: ChangeStatus;
  /** Path after the change (repo-relative, forward slashes as git prints them). */
  path: string;
  /** Path before a rename or copy. */
  oldPath?: string;
}

const STATUS_BY_LETTER: Record<string, ChangeStatus> = {
  A: 'added',
  M: 'modified',
  D: 'deleted',
  R: 'renamed',
  C: 'copied',
  T: 'typeChanged',
  U: 'unmerged',
};

/**
 * Parses the output of `git diff --name-status -z`.
 *
 * `-z` separates fields with NUL instead of tabs/newlines, so paths containing
 * spaces, tabs or newlines survive intact. Renames and copies carry two paths:
 *   R100\0old/path.ts\0new/path.ts\0
 */
export function parseNameStatus(output: string): ChangedFile[] {
  const fields = output.split('\0');
  const files: ChangedFile[] = [];

  for (let i = 0; i < fields.length; ) {
    const code = fields[i++];
    if (!code) continue; // trailing empty field after the last NUL
    const status = STATUS_BY_LETTER[code[0]!] ?? 'unknown';

    if (status === 'renamed' || status === 'copied') {
      const oldPath = fields[i++];
      const path = fields[i++];
      if (oldPath === undefined || path === undefined) throw new Error(`Truncated git output after status "${code}"`);
      files.push({ status, path, oldPath });
    } else {
      const path = fields[i++];
      if (path === undefined) throw new Error(`Truncated git output after status "${code}"`);
      files.push({ status, path });
    }
  }
  return files;
}
