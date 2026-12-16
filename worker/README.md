# Email sign-up Worker

A Cloudflare Worker with a D1 database. It keeps the email addresses people choose to share in
Alex or on GetHiredWithAlex.com, as `legal/privacy.md` describes ("Your email"). No emails are
sent from here.

- `POST /signup` with `{ email, consent_version, source: "app" | "site", locale, turnstile? }`
  stores one row per address and returns `{ token }`. The site must send a Turnstile token.
- `POST /delete` with `{ token }` deletes that address.
- Each IP address gets at most 10 requests a minute. The IP address is never stored.

The code is tested with the app's tests: `pnpm test tests/unit/email-worker.test.ts`.

## Set it up (once)

You need a Cloudflare account with the gethiredwithalex.com zone. Run each command from this
folder with `npx wrangler`.

1. Sign in: `npx wrangler login`.
2. Create the database: `npx wrangler d1 create alex-signups`, and put the id it prints into
   `database_id` in `wrangler.toml`.
3. Create the tables: `npx wrangler d1 migrations apply alex-signups --remote`.
4. Create a Turnstile widget for gethiredwithalex.com in the Cloudflare dashboard. Put its secret
   key in the Worker with `npx wrangler secret put TURNSTILE_SECRET`. The site key is public; it
   goes into `site/src/config.ts`.
5. Deploy: `npx wrangler deploy`. The Worker answers at https://api.gethiredwithalex.com.

## Read or export the list

- In the dashboard: Workers & Pages → D1 → alex-signups → Console.
- As CSV:

  ```sh
  npx wrangler d1 execute alex-signups --remote --json \
    --command "select email, consented_at, consent_text_version, source, locale from signups" \
    | node -e "const [{results}]=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(['email','consented_at','consent_text_version','source','locale'].join(','));for(const r of results)console.log([r.email,new Date(r.consented_at).toISOString(),r.consent_text_version,r.source,r.locale].join(','))" \
    > signups.csv
  ```

- A full backup: `npx wrangler d1 export alex-signups --remote --output signups.sql`.

Keep exported files private, and delete them when you no longer need them.

## Before the first email is ever sent

Choose an email service, add a postal address and an unsubscribe link to every email, and email
only rows whose `consent_text_version` includes "We may occasionally email you" (every version so
far, starting with `1`).

## Removing someone by hand

When someone asks by email:

```sh
npx wrangler d1 execute alex-signups --remote --command \
  "delete from delete_tokens where email = 'their@address'; delete from signups where email = 'their@address'"
```
