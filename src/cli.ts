import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { buildFilters, formatFilterLine, parseRange } from './filter.ts';

const USAGE = `Usage: evfilter <from>-<to> [options]

Build eth_getLogs filters for a block window.

Options:
  --topic <hex>      Topic to match; repeat for multiple topics
  --address <hex>    Contract address to match
  --chunk <blocks>   Blocks per request (default: 1000)
  --help             Show this help
`;

export function run(argv: string[], write: (line: string) => void = console.log): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        topic: { type: 'string', multiple: true },
        address: { type: 'string' },
        chunk: { type: 'string' },
        help: { type: 'boolean' },
      },
    });
  } catch (error) {
    write(error instanceof Error ? error.message : String(error));
    return 2;
  }

  const { values, positionals } = parsed;
  if (values.help) {
    write(USAGE.trimEnd());
    return 0;
  }
  if (positionals.length !== 1) {
    write('expected exactly one block range');
    return 2;
  }

  try {
    const window = parseRange(positionals[0]);
    const chunkSize = values.chunk === undefined ? 1000 : Number(values.chunk);
    const filters = buildFilters(window, {
      chunkSize,
      address: values.address,
      topics: values.topic,
    });
    for (const filter of filters) {
      write(formatFilterLine(filter));
    }
    return 0;
  } catch (error) {
    write(error instanceof Error ? error.message : String(error));
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = run(process.argv.slice(2));
}
