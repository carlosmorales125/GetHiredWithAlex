-- Email addresses people chose to share with Quanhex (legal/privacy.md, "Your email").
create table signups (
  email text primary key,
  consented_at integer not null,
  consent_text_version text not null,
  source text not null check (source in ('app', 'site')),
  locale text not null
);

-- A token lets the computer that shared an address remove it. Only its SHA-256 is kept.
create table delete_tokens (
  token_hash text primary key,
  email text not null references signups (email) on delete cascade
);
create index delete_tokens_email on delete_tokens (email);
