import { describe, expect, it } from 'vitest';
import { parseNameStatus } from '../src/index.js';

describe('parseNameStatus', () => {
  it('returns an empty list for no changes', () => {
    expect(parseNameStatus('')).toEqual([]);
  });

  it('parses added, modified and deleted files', () => {
    const out = 'A\0src/new.ts\0M\0src/money.ts\0D\0src/old.ts\0';
    expect(parseNameStatus(out)).toEqual([
      { status: 'added', path: 'src/new.ts' },
      { status: 'modified', path: 'src/money.ts' },
      { status: 'deleted', path: 'src/old.ts' },
    ]);
  });

  it('parses renames with a similarity score and keeps both paths', () => {
    expect(parseNameStatus('R087\0src/a.ts\0src/b.ts\0')).toEqual([
      { status: 'renamed', path: 'src/b.ts', oldPath: 'src/a.ts' },
    ]);
  });

  it('keeps paths with spaces and tabs intact', () => {
    expect(parseNameStatus('M\0docs/my file\twith tab.md\0')).toEqual([
      { status: 'modified', path: 'docs/my file\twith tab.md' },
    ]);
  });

  it('throws on truncated output instead of guessing', () => {
    expect(() => parseNameStatus('R100\0src/a.ts')).toThrow(/Truncated/);
  });
});
