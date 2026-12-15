<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp run typecheck`, `vp check` and `vp run test` to type check, format, lint and test changes. `vp check` alone does not type check `.astro` files.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

# This repository

An Astro copy of the landing page whose live site is built from the `daiane-fernandes` repository. It is for comparison and is never deployed to the live domain. See [docs/design.md](docs/design.md) and [docs/deploy.md](docs/deploy.md).

Things that trip people up:

- **Type check with `vp run typecheck`.** It runs `astro sync`, `tsrs -b` and `tsrs -p tsconfig.astro.json --runExternalCode`. `vp check` formats and lints `.astro` files but does not type check them.
- **The `.astro` content mapper is configured in `tsconfig.astro.json`,** not `tsconfig.json` or `tsconfig.app.json`: `vp check` fails on a config that names a content mapper.
- **Tests sit next to the code, and page tests go in `src/components/`.** Astro treats every `.ts` file in `src/pages/` as a route, so a test there would become one.
- **`vp run dev` starts the dev server in the background when an agent runs it.** It listens on port 4321. Stop it with `vp exec astro dev stop`; `vp exec astro dev status` and `vp exec astro dev logs` show its state. The dev server sends no security policy and never loads analytics, so check policy changes against `vp run build`.
- **Keep `vite.build.cssTarget` in `astro.config.ts`.** Without it the minifier folds `animation-timeline` into the `animation` shorthand, which browsers reject and the scroll-driven animation is lost. Only the browser tests notice.
- **`scopedStyleStrategy: 'where'` makes Astro add `astro-*` classes to elements,** not `data-astro-cid-*` attributes. Write selectors and tests with that in mind.
- **The Content Security Policy allows styles and scripts by hash only.** So: no `style` attributes (use classes), no executable `is:inline` scripts (a bundled `<script>` is hashed; `type="application/ld+json"` is data), and no `layout` option on images, which writes inline styles.
- **No adapter and no `wrangler.jsonc`.** `cf deploy dist` takes the built directory. Do not deploy: this copy has not been, and the live site comes from the other repository.
- **Page text is Brazilian Portuguese** and lives in `src/content/site.ts`. Documentation and code comments are in English.

# Git workflow

This is a solo project and does not use pull requests. Commit directly to `main`; do not create feature branches or open pull requests unless asked. Do not push unless asked.
