-- Local Studio staging. Snapshot export remains the only public content path.
create table public.studio_projects (
 id text primary key check(id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(length(title) between 1 and 160),
 revision integer not null default 1 check(revision>0),
 status text not null default 'draft' check(status in ('draft','published')),
 published_at timestamptz, check (status='draft' or published_at is not null)
);
create index studio_public on public.studio_projects(published_at) where status='published';
create table public.studio_skills (
 id text primary key check(length(id) between 1 and 80),
 label text not null check(length(label)>0),
 approved boolean not null default false
);
create table public.studio_links (
 project_id text references public.studio_projects on delete cascade,
 skill_id text references public.studio_skills on delete restrict,
 source_anchor text not null check(source_anchor ~ '^[a-z0-9-]+$'),
 primary key(project_id,skill_id)
);
create index studio_skill_links on public.studio_links(skill_id);
create table public.studio_demos (
 project_id text primary key references public.studio_projects on delete cascade,
 challenge text unique not null check(challenge ~ '^[a-z0-9-]+$'),
 version integer not null check(version>0),
 model text unique not null check(model in ('sphere','arm','city','memory','rfq','drone','goalie','forecast')),
 approved boolean not null default false
);
create table public.studio_evidence (
 id text primary key,
 project_id text not null references public.studio_projects on delete cascade,
 kind text not null check(kind in ('example','simulation','hardware','evaluation','source')),
 conditions text not null check(length(conditions)>0),
 source_anchor text not null check(source_anchor ~ '^[a-z0-9-]+$'),
 media_path text check(media_path ~ '^/(projects|images|figures)/[A-Za-z0-9_./-]+$' and position('..' in media_path)=0),
 caption text,
 approved boolean not null default false,
 check(media_path is null or coalesce(length(caption),0)>0)
);
create index studio_evidence_project on public.studio_evidence(project_id);
do $migration$
declare t text;
begin
 foreach t in array array['studio_projects','studio_skills','studio_links','studio_demos','studio_evidence'] loop
   execute format('alter table public.%I enable row level security',t);
   execute format('alter table public.%I force row level security',t);
   execute format('revoke all on public.%I from public, anon, authenticated',t);
   execute format('grant select on public.%I to anon, authenticated',t);
   execute format('grant insert,update,delete on public.%I to authenticated',t);
   execute format('create policy editor on public.%I for all to authenticated using ((select portfolio_private.can_edit())) with check ((select portfolio_private.can_edit()))',t);
 end loop;
end $migration$;
create policy visible on public.studio_projects for select to anon,authenticated
 using(status='published' and published_at<=now());
create policy visible on public.studio_skills for select to anon,authenticated using(approved);
create policy visible on public.studio_links for select to anon,authenticated using(
 exists(select from public.studio_projects p where p.id=project_id) and
 exists(select from public.studio_skills s where s.id=skill_id));
create policy visible on public.studio_demos for select to anon,authenticated using(
 approved and exists(select from public.studio_projects p where p.id=project_id));
create policy visible on public.studio_evidence for select to anon,authenticated using(
 approved and exists(select from public.studio_projects p where p.id=project_id));
