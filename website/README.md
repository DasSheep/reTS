# reTS website

The project website, https://rets.dassheep.tech, is [Docusaurus](https://docusaurus.io/) in this folder.

```sh
npm ci
npm start          # live preview at http://localhost:3000
npm run build      # static output in build/
```

| Path | What it is |
|---|---|
| `src/pages/` | Home, status, roadmap, FAQ and legal pages. |
| `reference/` | The Engine Reference. |
| `docs/` | Guides for players, modders and contributors. |
| `blog/` | Devblog posts. |
| `src/data/status.json` | Status figures. Generated; do not edit by hand. |
| `../tools/sync_status.py` | Refreshes `status.json` from an engine checkout: `python tools/sync_status.py --rets <engine checkout>`. |
| `../tools/leak_check.py` | Content check of the built site against a pattern list supplied by the maintainer. |
| `../.github/workflows/deploy.yml` | Builds the site, runs the content check and publishes to GitHub Pages on every push to `main`. |

Publishing is GitHub Pages: every push to `main` that touches `website/` is built,
checked and deployed by the workflow. Pages serves the site once the repository
is public. Status figures are refreshed by a daily scheduled task that runs
`../tools/sync_status.py` against the engine repository and commits only
`website/src/data/status.json`.

## Content rules

Everything here is public. Site text describes what reTS does and how far along it
is, in plain language for players and modders. The deploy workflow runs a content
check on the built site and fails on any finding. New devblog posts are published
only after the maintainer approves them.
