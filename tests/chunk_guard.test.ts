import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFilters } from '../src/filter.ts';

test('buildFilters rejects a zero chunk before producing output', () => {
  assert.throws(() => buildFilters({ from: 1, to: 5 }, { chunkSize: 0 }), /positive integer/);
});

test('buildFilters keeps a single block window intact', () => {
  assert.deepEqual(buildFilters({ from: 42, to: 42 }), [
    { fromBlock: '0x2a', toBlock: '0x2a' },
  ]);
});
