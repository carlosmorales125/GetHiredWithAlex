// Development only: writes src/shared/countries/address-data.json, the bundled address layouts.
// Run with `pnpm tsx scripts/address-data.ts`. The app never fetches this data (rule 9): it
// imports the committed snapshot.
//
// Source: Google's address metadata, the data of libaddressinput
//   https://github.com/google/libaddressinput (served from https://chromium-i18n.appspot.com/ssl-address/data/<CC>)
// License: the data is CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/); the library's code is
// Apache-2.0. Both are compatible with AGPL-3.0. Credit: Settings -> About -> open-source licenses
// (scripts/lib/licenses.mjs). Checked 2026-12-16 in the repository README ("Data licensed under the CC-BY 4.0").
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = 'https://chromium-i18n.appspot.com/ssl-address/data/';
const OUT = join(import.meta.dirname, '../src/shared/countries/address-data.json');

interface Raw {
  fmt?: string;
  lfmt?: string;
  require?: string;
  zip?: string;
  state_name_type?: string;
  sublocality_name_type?: string;
  zip_name_type?: string;
  sub_keys?: string;
  sub_names?: string;
  sub_lnames?: string;
}

/** What the snapshot keeps per country; short keys keep the file small. */
export interface AddressEntry {
  f?: string; // fmt (the country's own order)
  l?: string; // lfmt (Latin-script order)
  r?: string; // require
  z?: string; // zip pattern
  s?: string; // state_name_type
  a?: string; // sublocality_name_type
  p?: string; // zip_name_type
  k?: string[][]; // regions: [key, ...other names]
}

const split = (text: string | undefined) => (text ? text.split('~') : []);

function entryOf(raw: Raw): AddressEntry {
  const keys = split(raw.sub_keys);
  const names = split(raw.sub_names);
  const lnames = split(raw.sub_lnames);
  const entry: AddressEntry = {};
  if (raw.fmt) entry.f = raw.fmt;
  if (raw.lfmt) entry.l = raw.lfmt;
  if (raw.require) entry.r = raw.require;
  if (raw.zip) entry.z = raw.zip;
  if (raw.state_name_type) entry.s = raw.state_name_type;
  if (raw.sublocality_name_type) entry.a = raw.sublocality_name_type;
  if (raw.zip_name_type) entry.p = raw.zip_name_type;
  if (keys.length > 0) {
    entry.k = keys.map((key, i) => {
      const all = [key, names[i], lnames[i]].filter((n): n is string => !!n && n !== key);
      return [key, ...new Set(all)];
    });
  }
  return entry;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fetches one address, trying up to three times; a run that still fails stops the script. */
async function getJson(url: string): Promise<unknown> {
  let last = '';
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await wait(1000 * attempt);
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
      last = `HTTP ${response.status}`;
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
  }
  throw new Error(`${url}: ${last} after 3 tries`);
}

// Every country Google's data lists, not only the ones Alex has a language for.
const index = (await getJson(SOURCE.replace(/\/$/, ''))) as { countries?: string };
const codes = (index.countries ?? '').split('~').filter(Boolean).sort();
if (codes.length < 230)
  throw new Error(`Only ${codes.length} countries listed; expected about 240.`);
const snapshot: Record<string, AddressEntry> = {};
for (const code of codes) {
  snapshot[code] = entryOf((await getJson(`${SOURCE}${code}`)) as Raw);
  await wait(300);
}
writeFileSync(OUT, `${JSON.stringify(snapshot)}\n`);
console.log(`Wrote ${Object.keys(snapshot).length} countries to ${OUT}.`);
