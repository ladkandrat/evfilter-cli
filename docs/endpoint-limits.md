# RPC endpoint span limits

Providers often cap `eth_getLogs` ranges. A common cap is a few thousand blocks, but the exact value depends on the endpoint and the query shape.

Use `--chunk` to stay below the cap. For example, a 10,000 block window with `--chunk 500` emits twenty filters. Send them sequentially or with a small concurrency limit so the endpoint does not throttle the client.

The filter builder does not retry or split failed requests. If a provider returns a range error, reduce `--chunk` and rebuild the stream.
