-- A question through Contact (A10, ARCHITECTUUR 3.23). The sign-up for the pilot stays in
-- pilot_applications (A10a). submit-contact writes the row and then sends the two mails, so a
-- question is not lost when a mail does not arrive.
create table contact_messages (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null,
  company_name  text,
  message       text not null check (length(message) between 1 and 4000),
  locale        text not null default 'nl',
  state         text not null default 'new' check (state in ('new', 'answered')),
  handled_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index on contact_messages (state, created_at desc);

-- On purpose without a single policy: only the functions (service role) read and write here.
alter table contact_messages enable row level security;
