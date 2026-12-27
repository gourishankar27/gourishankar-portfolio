-- Local migration only. Seed the owner UUID in the private schema as an administrator.
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;
create table portfolio_private.editors(user_id uuid primary key references auth.users(id));
alter table portfolio_private.editors enable row level security;
create function portfolio_private.can_edit() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from portfolio_private.editors where user_id=(select auth.uid()))
$$;
revoke all on function portfolio_private.can_edit() from public, anon;
grant usage on schema portfolio_private to authenticated;
grant execute on function portfolio_private.can_edit() to authenticated;

create table public.portfolio_articles (
 slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(length(title) between 1 and 160),
 author text not null, summary text not null, body text not null,
 "projectIds" text[] not null check(cardinality("projectIds")>0),
 topics text[] not null, sources text[] not null check(cardinality(sources)>0),
 status text not null default 'draft' check(status in ('draft','published')),
 revision integer not null default 1 check(revision>0),
 "updatedAt" timestamptz not null default now(), "publishedAt" timestamptz,
 check(status='draft' or ("publishedAt" is not null and "updatedAt">="publishedAt"))
);
create index by_publication on public.portfolio_articles("publishedAt") where status='published';
alter table public.portfolio_articles enable row level security;
alter table public.portfolio_articles force row level security;
revoke all on public.portfolio_articles from public,anon,authenticated;
grant select on public.portfolio_articles to anon,authenticated;
grant insert,update,delete on public.portfolio_articles to authenticated;
create policy published on public.portfolio_articles for select to anon,authenticated
using(status='published' and "publishedAt"<=now());
create policy editor on public.portfolio_articles for all to authenticated
using((select portfolio_private.can_edit())) with check((select portfolio_private.can_edit()));
