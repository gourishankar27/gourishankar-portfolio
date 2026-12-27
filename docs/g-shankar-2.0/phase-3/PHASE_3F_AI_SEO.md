# 3F • Private writing, public retrieval and SEO

[Writing assistant](http://localhost:3300/#write) can work manually without a model. For a local model session, use a separate PowerShell window. Leave the existing 11434 service alone.

```powershell
$env:OLLAMA_HOST='127.0.0.1:3315'
$env:OLLAMA_NO_CLOUD='1'
$env:OLLAMA_KEEP_ALIVE='0'
ollama.exe serve
```

Stop only this foreground process with Ctrl+C. Use Find local models. The connector accepts installed qwen3:4b or qwen3:8b on the specified loopback port and rejects remote model records and redirects. No automatic downloads. Verify license and [cloud-disabled mode](https://docs.ollama.com/faq) before use. Inspect the existing 11434 binding separately if desired. It was listening on a wildcard address before Studio and has not been changed.

Choose scratch text or a document field and a task. Suggestions require an explicit request and return a constrained JSON string. New numeric strings are checked heuristically. All other claims, omissions and qualifications still require human fact checking. Edit, reject or accept into a private draft. An isolated qwen3:4b server successfully corrected a synthetic grammar sentence after structured output was added. The first unstructured answer was rejected. No private text was used for that model test.

[Assistant](http://localhost:3300/#knowledge) rebuilds the approved corpus in memory. Check matched terms, ranked responses and linked projects and evidence. Search uses existing deterministic rules. No visitor queries are collected. The strict dashboard comparison matched 23 of 25 answer sets exactly. For spacecraft attitude and ASU education, the requested answer ranked first with one extra result. The broader Phase 2 regression checks passed. Further alias tuning is optional.

[SEO](http://localhost:3300/#seo) previews canonical paths, descriptions, search snippets, Open Graph fields and representative structured data. New dynamic paths can have overrides. Existing schema templates still govern production JSON-LD. [Content health](http://localhost:3300/#health) checks links, assets, evidence and metadata. System health accepts a manual JSON observation, for example {"source":"Lighthouse","date":"2026-12-27","metric":"Performance","value":100}. This is a schema example. No provider credentials or traffic tracking are used.
