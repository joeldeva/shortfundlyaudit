# shortfundly-audit-sdk

Minimal standalone SDK package included inside the main repo.

This package targets the official Shortfundly open film feed:

- `https://sfapi.shortfundly.com/film/`
- no public API key is required for the default open-feed flow
- `recent`, `trending`, `toprated`, `most_viewed`, and `most_liked` are derived from the live feed metadata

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
