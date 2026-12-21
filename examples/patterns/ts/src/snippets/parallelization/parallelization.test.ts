import { describe, expect, it } from 'vitest';
import { inParallel, reviewLease } from './sectioning';
import { vote } from './voting';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('sectioning', () => {
  it('never runs more than the limit at once, and keeps the order', async () => {
    let running = 0;
    let most = 0;
    const results = await inParallel(
      [30, 5, 20, 1, 10],
      async (ms) => {
        most = Math.max(most, ++running);
        await wait(ms);
        running--;
        return ms;
      },
      2,
    );
    expect(most).toBe(2);
    expect(results.map((r) => r.status === 'fulfilled' && r.value)).toEqual([30, 5, 20, 1, 10]);
  });

  it('says which check is missing', async () => {
    const ask = async (prompt: string) => {
      if (prompt.includes('charges')) throw new Error('timeout');
      return 'ok';
    };
    expect(await reviewLease('…', ['dépôt', 'charges'], ask)).toEqual({
      report: [
        { check: 'dépôt', answer: 'ok' },
        { check: 'charges', answer: null },
      ],
      complete: false,
    });
    expect((await reviewLease('…', ['dépôt'], ask)).complete).toBe(true);
  });
});

describe('voting', () => {
  const answers = (...list: string[]) => {
    const left = [...list];
    return async () => {
      const answer = left.shift()!;
      if (answer === 'down') throw new Error(answer);
      return answer;
    };
  };

  it.each([
    [['yes', ' Yes\n', 'no'], 2, 'yes'],
    [['yes', 'no', 'no'], 2, 'no'],
    [['yes', 'no', 'no'], 1, 'yes'],
    [['yes', 'down', 'no'], 2, 'unsure'],
    [['yes', 'it depends', 'no'], 2, 'unsure'],
    [['no', 'no', 'down'], 2, 'no'],
    [['down', 'down', 'down'], 2, 'unsure'],
  ])('%j with %i needed gives %s', async (list, needed, expected) => {
    expect(await vote('?', answers(...list), { needed })).toBe(expected);
  });

  it('the majority figures of the page', () => {
    const p = 0.8;
    const three = p ** 3 + 3 * p ** 2 * (1 - p);
    const five = p ** 5 + 5 * p ** 4 * (1 - p) + 10 * p ** 3 * (1 - p) ** 2;
    expect(Math.round(three * 100)).toBe(90);
    expect(Math.round(five * 100)).toBe(94);
  });
});
