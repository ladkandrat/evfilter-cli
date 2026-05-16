export type BlockWindow = {
  from: number;
  to: number;
};

export type FilterOptions = {
  chunkSize?: number;
  address?: string;
  topics?: string[];
};

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  address?: string;
  topics?: string[];
};

const TOPIC_RE = /^0x[0-9a-fA-F]{2,64}$/;
const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

export function parseRange(input: string): BlockWindow {
  const parts = input.split('-');
  if (parts.length !== 2) {
    throw new Error('range must look like 18000000-18001000');
  }
  const from = parseBlock(parts[0]);
  const to = parseBlock(parts[1]);
  if (from > to) {
    throw new Error('range start must not exceed range end');
  }
  return { from, to };
}

function parseBlock(value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new Error(`invalid block number: ${value}`);
  }
  const block = Number(value);
  if (!Number.isSafeInteger(block) || block < 0) {
    throw new Error(`block out of range: ${value}`);
  }
  return block;
}

export function toHexBlock(block: number): string {
  if (!Number.isSafeInteger(block) || block < 0) {
    throw new Error(`block out of range: ${block}`);
  }
  return `0x${block.toString(16)}`;
}

export function chunkRange(window: BlockWindow, chunkSize: number): BlockWindow[] {
  if (!Number.isSafeInteger(chunkSize) || chunkSize <= 0) {
    throw new Error('chunk size must be a positive integer');
  }
  const chunks: BlockWindow[] = [];
  for (let from = window.from; from <= window.to; from += chunkSize) {
    const to = Math.min(from + chunkSize - 1, window.to);
    chunks.push({ from, to });
  }
  return chunks;
}

export function normalizeTopics(topics: string[]): string[] {
  return topics.map((topic) => {
    if (!TOPIC_RE.test(topic)) {
      throw new Error(`invalid topic: ${topic}`);
    }
    return topic.toLowerCase();
  });
}

export function normalizeAddress(address: string): string {
  if (!ADDRESS_RE.test(address)) {
    throw new Error(`invalid address: ${address}`);
  }
  return address.toLowerCase();
}

export function buildFilters(window: BlockWindow, options: FilterOptions = {}): LogFilter[] {
  const chunkSize = options.chunkSize ?? 1000;
  const topics = normalizeTopics(options.topics ?? []);
  const address = options.address ? normalizeAddress(options.address) : undefined;
  return chunkRange(window, chunkSize).map((chunk) => {
    const filter: LogFilter = {
      fromBlock: toHexBlock(chunk.from),
      toBlock: toHexBlock(chunk.to),
    };
    if (address) {
      filter.address = address;
    }
    if (topics.length > 0) {
      filter.topics = topics;
    }
    return filter;
  });
}

export function formatFilterLine(filter: LogFilter): string {
  return JSON.stringify(filter);
}
