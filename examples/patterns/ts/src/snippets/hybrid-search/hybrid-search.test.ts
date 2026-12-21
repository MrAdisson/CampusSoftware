import { describe, expect, it } from 'vitest';
import { fuseRanks, hybridSearch, type Search } from './hybrid-search';

const byWords = ['part-dh-204', 'manual-dh-204'];
const byMeaning = ['guide-derailleur', 'manual-dh-204'];
const returns =
  (ids: string[]): Search =>
  async () =>
    ids;
const fails: Search = async () => {
  throw new Error('embedding service down');
};

describe('fuseRanks', () => {
  it('puts first the document that both searches like (the table of the page)', () => {
    expect(fuseRanks([byWords, byMeaning])).toEqual([
      'manual-dh-204',
      'part-dh-204',
      'guide-derailleur',
    ]);
    expect((1 / 62 + 1 / 62).toFixed(4)).toBe('0.0323');
    expect((1 / 61).toFixed(4)).toBe('0.0164');
  });

  it('counts a document once per list', () => {
    expect(fuseRanks([['a', 'b', 'b', 'b'], ['a']])).toEqual(['a', 'b']);
    expect(fuseRanks([['x', 'b', 'b', 'b'], ['y', 'x']])[0]).toBe('x');
  });
});

describe('hybridSearch', () => {
  it('finds a document ranked twelfth by both searches', async () => {
    const list = (prefix: string) => [
      ...Array.from({ length: 11 }, (_, i) => `${prefix}${i}`),
      'both',
    ];
    const cut =
      (ids: string[]): Search =>
      async (_, limit) =>
        ids.slice(0, limit);
    const searches = [cut(list('w')), cut(list('m'))];
    expect((await hybridSearch('q', searches))[0]).toBe('both');
    expect(await hybridSearch('q', searches, { window: 5 })).not.toContain('both');
  });

  it('still answers when one search is down, and says so', async () => {
    const failures: unknown[] = [];
    const found = await hybridSearch('DH-204', [returns(byWords), fails], {
      onFailure: (reason) => failures.push(reason),
    });
    expect(found).toEqual(byWords);
    expect(failures).toHaveLength(1);
  });

  it('fails when no search answers', async () => {
    await expect(hybridSearch('q', [fails, fails])).rejects.toThrow('Aucune recherche');
  });
});
