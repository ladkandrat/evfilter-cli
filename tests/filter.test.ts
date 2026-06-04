import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFilters,
  chunkRange,
  formatFilterLine,
  normalizeAddress,
  normalizeTopics,
  parseRange,
  toHexBlock,
} from '../src/filter.ts';

test('parseRange accepts an inclusive block window', () => {
  assert.deepEqual(parseRange('18000000-18001000'), { from: 18000000, to: 18001000 });
});

test('parseRange rejects reversed windows', () => {
  assert.throws(() => parseRange('10-9'), /start must not exceed/);
});

test('parseRange rejects decimal fragments', () => {
  assert.throws(() => parseRange('10.5-20'), /invalid block number/);
});

test('chunkRange keeps the final chunk short', () => {
  assert.deepEqual(chunkRange({ from: 10, to: 14 }, 2), [
    { from: 10, to: 11 },
    { from: 12, to: 13 },
    { from: 14, to: 14 },
  ]);
});

test('chunkRange rejects a zero chunk', () => {
  assert.throws(() => chunkRange({ from: 1, to: 2 }, 0), /positive integer/);
});

test('toHexBlock converts block numbers', () => {
  assert.equal(toHexBlock(18000000), '0x112a880');
});

test('normalizeTopics lowercases and validates', () => {
  assert.deepEqual(normalizeTopics(['0xDD']), ['0xdd']);
  assert.throws(() => normalizeTopics(['dd']), /invalid topic/);
});

test('normalizeAddress enforces twenty byte addresses', () => {
  const address = '0x' + 'ab'.repeat(20);
  assert.equal(normalizeAddress(address.toUpperCase().replace('0X', '0x')), address);
  assert.throws(() => normalizeAddress('0x1234'), /invalid address/);
});

test('buildFilters carries address and topics', () => {
  const address = '0x' + 'cd'.repeat(20);
  const filters = buildFilters({ from: 16, to: 18 }, {
    chunkSize: 2,
    address,
    topics: ['0xDD'],
  });
  assert.deepEqual(filters, [
    { fromBlock: '0x10', toBlock: '0x11', address, topics: ['0xdd'] },
    { fromBlock: '0x12', toBlock: '0x12', address, topics: ['0xdd'] },
  ]);
});

test('formatFilterLine emits one JSON object', () => {
  const line = formatFilterLine({ fromBlock: '0x10', toBlock: '0x10' });
  assert.deepEqual(JSON.parse(line), { fromBlock: '0x10', toBlock: '0x10' });
});
