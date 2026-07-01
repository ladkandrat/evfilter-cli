import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../src/cli.ts';

function capture(): { lines: string[]; write: (line: string) => void } {
  const lines: string[] = [];
  return {
    lines,
    write: (line: string) => {
      lines.push(line);
    },
  };
}

test('run prints one filter per chunk', () => {
  const out = capture();
  const code = run(['16-18', '--chunk', '2', '--topic', '0xDD'], out.write);
  assert.equal(code, 0);
  assert.equal(out.lines.length, 2);
  assert.deepEqual(JSON.parse(out.lines[0]), { fromBlock: '0x10', toBlock: '0x11', topics: ['0xdd'] });
  assert.deepEqual(JSON.parse(out.lines[1]), { fromBlock: '0x12', toBlock: '0x12', topics: ['0xdd'] });
});

test('run reports a missing range', () => {
  const out = capture();
  assert.equal(run([], out.write), 2);
  assert.deepEqual(out.lines, ['expected exactly one block range']);
});

test('run reports invalid chunk values', () => {
  const out = capture();
  assert.equal(run(['1-2', '--chunk', 'zero'], out.write), 2);
  assert.match(out.lines[0], /positive integer/);
});

test('run prints help without a range', () => {
  const out = capture();
  assert.equal(run(['--help'], out.write), 0);
  assert.match(out.lines[0], /Usage: evfilter/);
});
