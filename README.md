# TamperBuilder

- Use any Javascript/Typescript framework to create Tampermonkey script example.
- No longer need to use native JavaScript or jQuery.
- Use TypeScript with any framework you like.

## Core concepts

- In most cases, we use a TamperMonkey script to modify a web page to achieve 2 functions:

 1. Modify or listen to the content of the web page is already there;
 2. Add part of the content to extend more functionality.

- If you only need implement the first function, you only need native JavaScript code to realize the function you want. Of course, if you want to refer to the current project's code, its main code is in the directory `src/common/utils`.

- But if you want to add some new functionality th the page that requires adding a lot of DOM(e.g. a little button in the corner that when you click on it opens up a new interface at the top level), it's a better choice to use a JavaScript framework to create the content.
- The above is reason why I created this code repository.

## Native JS Content

- All runtime functions are written in [TypeScript](https://github.com/microsoft/TypeScript).
- Extended some DOM manipulation methods.
- Wraps some Tampermonkey-specific APIs.
- Some common utility functions (refer to [lodash](https://github.com/lodash/lodash)).

## Supported framework

- [Vue](https://github.com/vuejs/vue) ( Include [Pinia](https://github.com/vuejs/pinia) )
- [React](https://github.com/facebook/react) ( Include [Zustand](https://github.com/pmndrs/zustand) )
  > The original version was redux, but I've currently migrated to zustand, check out the [details of why](https://github.com/vivelarepublique/TamperBuilder/blob/main/documentation/about-redux.md).
- [Preact](https://github.com/preactjs/preact) ( Include `@preact/signals`)
- [Lit](https://github.com/lit/lit) ( Include `@lit/context` )
- [Svelte](https://github.com/sveltejs/svelte)
- [Solid](https://github.com/solidjs/solid)

The default `config/global-configuration.yaml` deliberately selects all six frameworks as a showcase.

## Component Lab showcase

Each selected framework mounts the same **Component Lab** UX: a compact top-left launcher rail shows six framework-color indicators, then smoothly reveals the framework logos and labels when the rail is hovered or receives keyboard focus. Every launcher opens a native modal dialog with five framework-native Labs in the fixed order **Task → Render → Page Bridge → Composition → Lifecycle**. Apart from each framework logo and its existing animation, the six implementations intentionally share the same copy, section-level DOM structure, controls, responsive layout, focus behavior, and accessibility semantics.

| Framework | Framework-native idioms demonstrated |
| --- | --- |
| Vue | Composition API refs/computed state, Pinia setup stores, `v-model`, keyed `v-for`, and lifecycle hooks |
| React | Per-root Zustand vanilla stores, Context, controlled fields, memoized derivations, functional updates, and effect cleanup |
| Preact | Per-root Signals, computed values, batching, hooks, Context, and keyed rendering |
| Lit | Light DOM web components, reactive properties, subscribed context, typed bubbling commands, and `repeat()` keys |
| Svelte | Svelte 5 rune factories, `$derived`, `bind:value`, keyed `each`, `tick`, and lifecycle cleanup |
| Solid | Root-owned signals/memos, batching, Context, `<For>`/`<Show>`, and owner cleanup |

The five Labs demonstrate complementary component patterns:

- **Task** starts with the same three rows and exercises native form submission, Unicode-aware validation, search/filter derivation, CRUD focus recovery, progress, and structural reset.
- **Render** runs the same deterministic warm-up plus create/update/remove scenario for 250, 1,000, or 2,000 rows, with cancellation, timeout, hidden-page, error, and stale-result guards.
- **Page Bridge** demonstrates safe framework-to-native-DOM interaction using only an injected root and the exact supported Baidu, Bing, or Google search selector. Input values stay in memory and escaped text nodes; the Lab performs no network, storage, history, URL, fallback-DOM, or value-logging operation. Observers, listeners, highlight timers, and token-owned highlight state are synchronously released on every exit path.
- **Composition** builds one preview card through each framework's native projection API—slots, children, snippets, JSX composition, or light-DOM templates—without raw HTML rendering.
- **Lifecycle** runs one deterministic cancellable four-stage task and demonstrates native state, cleanup, abort, stale-callback, malformed-runner, and bounded-log handling.

All panels except the root-owned Task collection reset when they are left or closed. Every tab switch, dialog exit, and application unmount synchronously deactivates the active resource-owning panel before replacement.

Render timings describe one interaction on the current page, device, and build. They are **not a scientific cross-framework benchmark**, must not be used to rank frameworks, and have no fixed performance threshold.

## Building Tool

- [Vite](https://github.com/vitejs/vite)
- [Webpack](https://github.com/webpack/webpack)
  > Deprecated, for more information please see [Legacy Build Support](https://github.com/vivelarepublique/TamperBuilder/blob/main/archive/Legacy%20Build%20Support.md).

## Prerequisite

- [Node.js](https://nodejs.org/en/) `^22.22.2 || ^24.15.0 || >=26.0.0`
- npm `11.19.0`

The known-good local default in `.nvmrc` is Node 24.20.0. The CI quality gate evaluates the minimum maintained Node 22 and Node 24 versions (22.22.2 and 24.15.0). Odd-numbered Node 23 and 25 releases are not supported or promised by this project.

## Usage

```bash
git clone https://github.com/vivelarepublique/TamperBuilder
cd TamperBuilder
nvm use
npm ci
npm run customize
```

The customization CLI lists Vue, React, Preact, Lit, Svelte, and Solid. Choose one or more by number or name, separated by commas or spaces. Review the framework-specific files that will be deleted, then confirm the destructive change. The CLI removes unselected source, configuration, test adapter, and direct dependency files, rewrites the selected-framework registries, and synchronizes `package-lock.json` and `node_modules`.

For automation or a reproducible initial setup, pass a comma-separated selection and skip the confirmation prompt:

```bash
npm run customize -- --frameworks vue,react,svelte --yes
```

for development (the server binds only to `127.0.0.1`):

```bash
npm run dev
```

for build:

```bash
npm run build
```

Run the complete local quality gate with:

```bash
npm run check
```

This audits dependencies, lints and type-checks the project, runs unit tests, verifies framework selection with real builds, exercises Lit-only and Vue+React+Svelte customization in disposable copies, and checks all three supported build modes. A successful Vite build proves only generated-file and module-graph contracts; it does not prove behavior in a browser or Tampermonkey.

## Explicit userscript permissions

`config/banner.yaml` is the only authority for generated `@grant` and `@connect` metadata. The default sample explicitly declares exactly the APIs and hosts it currently uses:

```yaml
grant:
    - GM_xmlhttpRequest
    - unsafeWindow
connect:
    - dailybing.com
    - global.bing.com
```

Grants must be from the project's approved list, and connect entries must be explicit hostnames. Wildcards, URL schemes, paths, ports, inferred bundle references, `window.onurlchange`, and framework documentation hosts are rejected or ignored rather than added automatically.

## Framework selection

Use `npm run customize` once after cloning to turn the six-framework showcase into a project template containing only the frameworks you intend to develop. You can retain one framework or any multi-framework combination. The CLI removes every unselected framework's source directory, logo, declaration, TypeScript configuration, test adapter and fixture, plus direct runtime and tooling dependencies that no selected framework owns. React and Preact keep their shared lint dependencies whenever either framework remains. It then runs npm install so `package.json`, `package-lock.json`, and `node_modules` agree.

After customization, `config/global-configuration.yaml` remains the advanced build-selection control for the retained frameworks. Each record needs a supported, unique framework name, a unique DOM nickname, and an existing component directory. For example, a retained Vue project can use:

```yaml
- framework: vue
  nickname: vue
  componentsFilesPaths: src/vue/components
```

The generated virtual entry statically imports only selected application sources. Vite loads only selected framework transforms, and the build fails if an unselected framework source or runtime enters the application module graph. Lit does not require a framework Vite plugin. Editing YAML can choose among frameworks retained by customization, but it does not restore deleted framework files or dependencies.

Verify the retained framework module graphs with:

```bash
npm run verify:frameworks
```

Template maintainers can validate the complete destructive customization flow without changing their checkout. This command creates disposable Lit-only and Vue+React+Svelte copies, installs each pruned lockfile, and runs each copy's complete quality gate. The six-framework template's `npm run check` includes this maintainer verification; customization removes that recursive maintainer step from the retained project's `check` script while preserving its audit, lint, type checks, tests, framework graph checks, and builds:

```bash
npm run verify:template
```

## External CSS integrity

Remote stylesheet links in `index.html` must use an exact HTTPS URL, a valid `sha256-...` integrity attribute, and `crossorigin="anonymous"`. Downloads are restricted by `config/external-css.yaml`; redirects, response size, MIME type, UTF-8 decoding, digest verification, and atomic cache writes all fail the build when unsafe or invalid. Cache keys include the normalized origin, path, and query, and cached raw bytes are reverified before every use.

Normal tests and quality builds never download CSS: their build scripts set `TAMPER_BUILDER_CSS_ENTRY` to `tests/fixtures/css/safe.min.css`. See [the external CSS integrity audit](documentation/external-css-integrity.md) before renewing the pinned Bulma resource or allowing a redirect origin.

## Customization Guide

1. After cloning and running `npm ci`, run `npm run customize` and select every framework the project should retain. This deletion is intended for clone-time setup; use version control to recover a framework removed by mistake.
2. Modify project metadata such as name, description, version, and author in `package.json` and `config/banner.yaml`.
3. If needed, edit `config/global-configuration.yaml` to adjust nicknames or choose among the retained frameworks for a particular build.
4. Declare required userscript permissions explicitly in `config/banner.yaml`.
5. Customize retained framework components and shared utilities under `src`.
6. Run `npm run check` before using the generated userscript. Run `npm run verify:template` when changing the template customization machinery itself.

## Ongoing plans

- [ - ] Working: More frontend framework support
- [ X ] Repackaged JavaScript Functions
- [ X ] Detailed documentation
- [ X ] Performance testing and comparison

## License

MIT

## Author

[vivelarepublique](https://github.com/vivelarepublique)

<!-- ## Contributing

Contributions are welcome! Please read the [contribution guidelines](https://github.com/vivelarepublique/vue-or-react-create-tampermonkey-script-template/blob/main/CONTRIBUTING.md) first -->

## Your support

Give a ⭐️ if you like this project!
