-- Email addresses people chose to share with Quanhex (legal/privacy.md, "Your email").
-- Each sign-up is its own row and consent record, removable only with the token it returned:
-- whoever types an address that is already here can neither change nor delete the earlier rows.
-- The same address can therefore appear more than once; exports list it once (worker/README.md).
create table signups (
  id integer primary key,
  email text not null,
  consented_at integer not null,
  consent_text_version text not null,
  source text not null check (source in ('app', 'site')),
  locale text not null,
  -- SHA-256 of the token; the token itself is never stored.
  token_hash text not null unique
);
create index signups_email on signups (email);
