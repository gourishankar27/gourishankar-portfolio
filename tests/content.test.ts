import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleBody } from "../src/content/ArticleBody";
import { checkSnapshot } from "../src/content/schema";
import {
  exportSnapshot,
  localSource,
  supabaseSource,
} from "../src/content/adapter";

const fixture = {
  slug: "sample",
  title: "Sample",
  status: "published",
  body: "## Method\n\n$y=x^2$\n\n~~~js\nconst x=2\n~~~\n\n![Arm](/images/avatar.jpg) [1](#ref-1)\n\n<script>alert(1)</script>",
  summary: "Fixture",
  topics: ["lab"],
  sources: ["/projects/event-based-star-tracking"],
  projectIds: ["event-based-star-tracking"],
  author: "Test",
  revision: 1,
  publishedAt: "2025-02-02T00:00:00Z",
  updatedAt: "2025-02-02T00:00:00Z",
};
const last = checkSnapshot([fixture]);
test("Math, images, citations and code without embedded scripts", () => {
  const html = renderToStaticMarkup(
    createElement(ArticleBody, { article: last[0] }),
  );
  for (const marker of ["katex", "language-js", "<img", "ref-1"])
    assert(html.includes(marker));
  assert(!html.includes("<script"));
});
test("Reviewed journal components, heading IDs and syntax highlighting", () => {
  const render = (body: string) =>
    renderToStaticMarkup(
      createElement(ArticleBody, { article: { ...last[0], body } }),
    );
  const html = render("## Setup\n\n<Experiment />\n\n~~~js\nconst x=1\n~~~");
  for (const marker of [
    "section-1",
    "hljs-keyword",
    "Open interactive laboratory",
    "min read",
  ])
    assert(html.includes(marker), marker);
  assert.throws(() => render("<Experiment onClick={evil()} />"));
});
test("Invalid slugs, private fields, duplicate documents and drafts", () => {
  for (const change of [
    { status: "draft" },
    { internal: "hidden" },
    { projectIds: ["other"] },
    { publishedAt: null },
    { slug: "../bad" },
    { sources: ["javascript:alert()"] },
    { body: "![x](https://example.org/a)" },
  ])
    assert.throws(() => checkSnapshot([{ ...fixture, ...change }]));
  assert.throws(() => checkSnapshot([fixture, fixture]));
  assert.throws(() => checkSnapshot([fixture], ["sample"]));
});
test("Local fallback, withdrawal, outage, stale revisions and partial snapshots", async () => {
  const source = (data: unknown[], count = data.length) =>
    supabaseSource(async () => ({ data, count, error: null }));
  assert.deepEqual(await exportSnapshot(source([fixture]), last, []), last);
  assert.deepEqual(
    await exportSnapshot(source([fixture]), last, ["sample"]),
    [],
  );
  await assert.rejects(exportSnapshot(source([], 1), last, []));
  await assert.rejects(exportSnapshot(source([]), last, []));
  await assert.rejects(
    exportSnapshot(source([fixture]), [{ ...last[0], revision: 2 }], []),
  );
  await assert.rejects(
    exportSnapshot(
      supabaseSource(async () => {
        throw Error("paused");
      }),
      last,
      [],
    ),
  );
  assert.equal(last[0].revision, 1);
  const { body, ...header } = fixture;
  const draft =
    "---\n" +
    JSON.stringify({ ...header, status: "draft", publishedAt: null }) +
    "\n---\n" +
    body;
  assert.deepEqual(await exportSnapshot(localSource([draft]), [], []), []);
});
test("In-memory PostgreSQL denies anonymous and non-editor edits and draft reads", async () => {
  const pg = new PGlite();
  try {
    const owner = "00000000-0000-0000-0000-000000000001",
      stranger = "00000000-0000-0000-0000-000000000002";
    await pg.exec(
      "create role anon;create role authenticated;create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select current_setting('app.test_uid',true)::uuid $$;insert into auth.users values ('" +
        owner +
        "'),('" +
        stranger +
        "');",
    );
    await pg.exec(
      readFileSync("supabase/migrations/0001_articles.sql", "utf8"),
    );
    const add =
      "insert into public.portfolio_articles(slug,title,author,summary,body,\"projectIds\",topics,sources) values('a','A','A','A','A','{one}','{}','{ref}')";
    await pg.exec(
      "insert into portfolio_private.editors values ('" +
        owner +
        "');set role authenticated;set app.test_uid='" +
        owner +
        "'",
    );
    await pg.exec(add);
    const count = async () =>
      (await pg.query("select * from public.portfolio_articles")).rows.length;
    assert.equal(await count(), 1);
    for (const role of ["anon", "authenticated"]) {
      await pg.exec(
        "reset role;set role " + role + ";set app.test_uid='" + stranger + "'",
      );
      assert.equal(await count(), 0);
      await assert.rejects(pg.exec(add.replace("'a'", "'b'")));
      await assert.rejects(pg.exec("select * from portfolio_private.editors"));
    }
    await pg.exec(
      "set app.test_uid='" +
        owner +
        '\';update public.portfolio_articles set status=\'published\',"publishedAt"=now(),"updatedAt"=now()',
    );
    await pg.exec("set app.test_uid='" + stranger + "'");
    assert.equal(await count(), 1);
    assert.equal(
      (await pg.query("update public.portfolio_articles set body='x'"))
        .affectedRows,
      0,
    );
    await pg.exec("reset role;set role anon");
    assert.equal(await count(), 1);
    await assert.rejects(
      pg.exec("update public.portfolio_articles set body='x'"),
    );
  } finally {
    await pg.close();
  }
});
