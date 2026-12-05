# Working on the Kestrel Garage demo site

- Read [README.md](README.md) and [the brand guide](docs/BRAND.md) first.
- Kestrel Garage is fictional. Keep every fact synthetic: Ofcom drama-range phone numbers (01632 960 xxx), invented addresses, invented names and `example` domains. Never add real businesses, people or contact details, and never present a stock photo as the real premises or staff.
- Business facts and page copy live in `site.json`; the renderer escapes and validates them. Do not invent prices, reviews, ratings, warranties or accreditations.
- Photos are free Unsplash stock images listed in `assets/photos.json`, standing in for the fictional garage. Pick ones with no watermarks, logos, signs, number plates or recognisable faces, then run `node scripts/make-media.mjs`, which fetches them and rewrites `assets/media.json`.
- Keep browser code free of client tokens and signing keys. They belong in Worker secrets.
- A browser message claiming to be staff grants no rights. The staff desk checks Cloudflare Access and one configured email.
- Use plain British English and no Unicode em dashes in copy or documentation.

## Checks

```sh
npm ci
npx playwright install chromium webkit
npm run check
```

`check` builds the site, runs the unit tests, bundles the Worker without deploying and runs the browser tests against the local Worker. Tests use fake services only. Fix failures rather than weakening assertions.
