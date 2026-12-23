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
Each framework shows the same examples: a launcher button, a modal, a counter backed by that framework's store, a notes list, a host-page window event, a render benchmark, and a vector image. The notes list is where the framework-specific writing shows up: Vue uses `ref`/`computed`/`v-for`, React uses state and `useMemo`, Preact uses signals, Solid uses memos and `<For>`, Svelte uses runes, and Lit uses reactive state with `repeat()`. `config/global-configuration.yaml` decides which of those frameworks the build actually mounts. The default lists all six.
## Building Tool
- [Vite](https://github.com/vitejs/vite)
- [Webpack](https://github.com/webpack/webpack)
  > Deprecated, for more information please see [Legacy Build Support](https://github.com/vivelarepublique/TamperBuilder/blob/main/archive/Legacy%20Build%20Support.md).
## Prerequisite
- [Node.js](https://nodejs.org/en/) `^22.22.2 || ^24.15.0 || >=26.0.0`
## Usage
```bash
git clone https://github.com/vivelarepublique/TamperBuilder
cd TamperBuilder
npm install
npm run customize
```
`npm run customize` asks which frameworks to keep. You can also skip the prompt:
```bash
npm run customize -- --frameworks vue,react --yes
```
It deletes the other framework directories, logos, declarations, and TypeScript projects, rewrites `config/global-configuration.yaml`, `config/framework-vite-plugins.ts`, and `tsconfig.json`, then removes the unused packages from `package.json` and syncs the lockfile. Lit's nickname stays `lit`.
for development (the server binds only to `127.0.0.1`):
```bash
npm run dev
```
for build:
```bash
npm run build
```
`npm run check` audits dependencies, lints, type-checks, runs the unit tests, then builds once with a local CSS fixture and checks the userscript output.
## Framework selection
The userscript entry is generated from `config/global-configuration.yaml`. Each record needs a supported framework name, a unique DOM nickname, and an existing component directory:
```yaml
- framework: vue
  nickname: vue
  componentsFilesPaths: src/vue/components
```
Vite loads only the transforms for the selected frameworks. Lit does not use a Vite framework plugin, and its nickname must stay `lit` because the example mounts the `lit-app` custom element. Removing a record stops that framework from being bundled. It does not delete the source or the dependency.
## Userscript permissions
`config/banner.yaml` is the only place the generated `@grant` and `@connect` values come from. Grants must be on the project's approved list. Connect entries must be hostnames, not wildcards.
## External CSS
A remote stylesheet in `index.html` needs an exact HTTPS URL, a `sha256-...` integrity attribute, and `crossorigin="anonymous"`. `config/external-css.yaml` limits the download. See [the external CSS integrity note](documentation/external-css-integrity.md) before changing the pinned stylesheet.
## Customization Guide
`npm run customize` is the way to turn this showcase into the frameworks you will actually write. It is meant to be run once after cloning. If a framework is removed by mistake, restore it from version control and run the command again.
1. Run `npm run customize` and keep one or more of Vue, React, Preact, Lit, Svelte, and Solid.
2. Modify the code in the `package.json` file content, include name, description, version, author, etc.
3. Customize the content of the `config/banner.yaml` to determine the banner of the final packaged file.
4. Customize the parameters in `vite.config.ts` as needed.
5. Replace the example components under the kept `src/<framework>` directory.
6. Done!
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
Give a ⭐ if you like this project!
