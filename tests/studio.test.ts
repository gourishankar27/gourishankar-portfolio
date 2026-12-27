import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
test("Studio restricts child records and media to reviewed public parents", async () => {
  const pg = new PGlite();
  try {
    await pg.exec(
      "create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid stable language sql as $$select current_setting('app.uid',true)::uuid$$;insert into auth.users values ('00000000-0000-0000-0000-000000000001')",
    );
    for (const migration of ["0001_articles", "0002_studio"])
      await pg.exec(
        readFileSync("supabase/migrations/" + migration + ".sql", "utf8"),
      );
    const editor =
      "reset role; set role authenticated;set app.uid='00000000-0000-0000-0000-000000000001';";
    await pg.exec(
      "insert into portfolio_private.editors select id from auth.users;" +
        editor +
        `
 insert into studio_projects(id,title) values('car','Car');
 insert into studio_skills values('ros','ROS 2',true);
 insert into studio_links values('car','ros','navigation');
 insert into studio_demos values('car','detour',1,'city',true);
 insert into studio_evidence values ('trial','car','example','grid','demo','/figures/car.svg','map',true),('draft','car','source','test','results',null,null,false);`,
    );
    await assert.rejects(
      pg.exec("update studio_evidence set media_path='/images/../private'"),
    );
    await assert.rejects(pg.exec("update studio_demos set version=0"));
    for (const stage of ["draft", "future", "published"]) {
      await pg.exec(editor);
      if (stage !== "draft")
        await pg.exec(
          "update studio_projects set status='published',published_at=now()" +
            (stage === "future" ? "+interval '1 day'" : ""),
        );
      for (const role of ["authenticated", "anon"]) {
        await pg.exec(
          "reset role; set role " +
            role +
            ";set app.uid='00000000-0000-0000-0000-000000000002'",
        );
        for (const table of [
          "studio_projects",
          "studio_links",
          "studio_evidence",
          "studio_demos",
        ]) {
          assert.equal(
            (await pg.query("select * from " + table)).rows.length,
            stage === "published" ? 1 : 0,
          );
          if (role === "anon")
            await assert.rejects(pg.exec("delete from " + table));
          else
            assert.equal(
              (await pg.query("delete from " + table)).affectedRows,
              0,
            );
        }
        await assert.rejects(
          pg.exec("insert into studio_skills values ('new','New',true)"),
        );
      }
    }
  } finally {
    await pg.close();
  }
});
