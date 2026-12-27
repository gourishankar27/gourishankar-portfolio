import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { readFileSync } from "node:fs";
import { resolve, basename } from "node:path";
export async function compile(preview: boolean) {
  const from = resolve(
    preview ? "src/app/globals.css" : "studio/client/styles.css",
  );
  const css = (
    await postcss([
      tailwind({ base: resolve(preview ? "src" : "studio/client") }),
    ]).process(readFileSync(from, "utf8"), { from })
  ).css;
  const bundler = await build({
    entryPoints: [
      preview ? "studio/client/preview.tsx" : "studio/client/main.tsx",
    ],
    platform: "browser",
    bundle: true,
    minify: true,
    write: false,
    jsx: "automatic",
    outfile: "view.js",
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.NEXT_PUBLIC_SITE_URL": "undefined",
    },
    loader: { ".woff": "dataurl", ".woff2": "dataurl", ".ttf": "dataurl" },
    plugins: preview
      ? [
          {
            name: "local-preview",
            setup(b) {
              b.onLoad(
                {
                  filter:
                    /[\\/](?:snapshot[\\/][^\\/]+|data[\\/]answers|content[\\/]published)\.json$/,
                },
                (args) => ({
                  contents:
                    "export default window.__records." +
                    basename(args.path, ".json"),
                }),
              );
              b.onResolve(
                { filter: /^next\/(link|navigation|dynamic|image|server)$/ },
                (a) => ({
                  path: resolve(
                    "studio/client/" + a.path.split("/")[1] + ".tsx",
                  ),
                }),
              );
            },
          },
        ]
      : [],
  });
  const js = bundler.outputFiles.find((f) => f.path.endsWith("js"))!.contents;
  return {
    js,
    css:
      css +
      "\n" +
      (bundler.outputFiles.find((f) => f.path.endsWith("css"))?.text ?? ""),
  };
}
