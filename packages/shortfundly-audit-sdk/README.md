# shortfundly-audit-sdk

Minimal standalone SDK package included inside the main repo.

## What it exports

- `createShortfundlyClient()`
- `auditMediaItem()`
- `auditMediaLibrary()`

## Example

```js
import { createShortfundlyClient } from "shortfundly-audit-sdk";

const client = createShortfundlyClient({
  apiKey: process.env.SHORTFUNDLY_PUBLIC_API_KEY,
});

const items = await client.fetchFeed("trending");
const audited = client.auditMediaLibrary(items);
console.log(audited[0]);
```
