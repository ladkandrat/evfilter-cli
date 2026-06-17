# evfilter-cli

Build `eth_getLogs` filter ranges from a block window and topic list. The command prints one JSON object per line so you can pipe the stream into an RPC client or a queue.

```sh
node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd --chunk 500
```

```json
{"fromBlock":"0x112a880","toBlock":"0x112aaf3","topics":["0xdd"]}
{"fromBlock":"0x112aaf4","toBlock":"0x112ad68","topics":["0xdd"]}
```

The window is inclusive. `--chunk` controls how many blocks each filter covers; the last filter in the stream may be shorter. Addresses and topics are normalized to lowercase before output.

## How it works

`evfilter` parses the block range, normalizes the optional address and topics, then splits the window into inclusive chunks. Each chunk becomes one filter object with hex-encoded block numbers. Topics must be `0x`-prefixed hex strings. Addresses must be twenty-byte hex values.

The output is JSONL: one complete filter per line, no array wrapper. That keeps memory flat when a wide block range is split into many RPC requests. The command does not call the network; it only builds request payloads.

## Options

| Flag | Default | Description |
| --- | --- | --- |
| `--chunk <blocks>` | `1000` | Maximum blocks per emitted filter |
| `--topic <hex>` | none | Topic to match; repeat the flag for multiple topics |
| `--address <hex>` | none | Contract address to match |
| `--help` | none | Print usage and exit |

Positional argument is required and must use the form `<from>-<to>`.

## Output format

Each line has this shape:

```json
{"fromBlock":"0x10","toBlock":"0x11","address":"0x...","topics":["0xdd"]}
```

Fields appear only when they are set. The filter is ready to pass as the `params` entry of an `eth_getLogs` request. For a full block scan, send each line to your RPC endpoint and merge the results.

## Examples

Split a one-thousand-block window into two requests:

```sh
node --experimental-strip-types src/cli.ts 18000000-18000999 --chunk 500 --topic 0xdd
```

Filter by contract address as well:

```sh
node --experimental-strip-types src/cli.ts 18000000-18001000 --address 0x1234567890abcdef1234567890abcdef12345678
```

## Project layout

```
src/filter.ts   range parsing, chunking, filter construction
src/cli.ts      argument handling and JSONL writer
tests/          node:test coverage for parsing, filters, and CLI errors
```

## Development and tests

```sh
node --experimental-strip-types --check src/cli.ts
node --test --experimental-strip-types tests/*.test.ts
```

The project uses only Node built-ins. There is no build step and no npm dependency tree.

## Limitations and license

Topic values are passed through after hex validation; the command does not verify that a topic is a full 32-byte event signature. RPC providers may impose their own maximum block span, so choose `--chunk` to match the endpoint's limits. Released under the MIT license.
