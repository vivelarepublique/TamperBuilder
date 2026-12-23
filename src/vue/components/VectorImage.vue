<template>
    <div class="block framework-test-text-align">
        <div class="subtitle is-2 header-framework-test-vue">Vue Test Vector Image</div>

        <div class="box">
            <div class="columns">
                <div class="column is-6">
                    <div>
                        <img src="../../assets/svg/vue.svg" class="framework-test-logo framework-test-logo-animation" alt="Vue logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-vue" href="https://vuejs.org" target="_blank" rel="noopener">Vue</a>
                    </div>
                </div>
                <div class="column is-6">
                    <div>
                        <img src="../../assets/svg/react.svg" class="framework-test-logo" alt="React logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-react" href="https://react.dev" target="_blank" rel="noopener">React</a>
                    </div>
                </div>
            </div>
        </div>
        <div class="box">
            <div class="columns">
                <div class="column is-3">
                    <div>
                        <img src="../../assets/svg/preact.svg" class="framework-test-logo" alt="Preact logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-preact" href="https://preactjs.com" target="_blank" rel="noopener">Preact</a>
                    </div>
                </div>
                <div class="column is-3">
                    <div>
                        <img src="../../assets/svg/lit.svg" class="framework-test-logo" alt="Lit logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-lit" href="https://lit.dev" target="_blank" rel="noopener">Lit</a>
                    </div>
                </div>
                <div class="column is-3">
                    <div>
                        <img src="../../assets/svg/svelte.svg" class="framework-test-logo" alt="Svelte logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-svelte" href="https://svelte.dev" target="_blank" rel="noopener">Svelte</a>
                    </div>
                </div>
                <div class="column is-3">
                    <div>
                        <img src="../../assets/svg/solid.svg" class="framework-test-logo" alt="Solid logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-solid" href="https://www.solidjs.com" target="_blank" rel="noopener">Solid</a>
                    </div>
                </div>
            </div>
        </div>
        <div class="box">
            <div class="columns">
                <div class="column is-4">
                    <div>
                        <img src="../../assets/svg/less.svg" class="framework-test-logo framework-test-less-logo" alt="Less logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-less" href="https://lesscss.org" target="_blank" rel="noopener">Less</a>
                    </div>
                </div>
                <div class="column is-4">
                    <div>
                        <img src="../../assets/svg/sass.svg" class="framework-test-logo framework-test-sass-logo" alt="Sass logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-sass" href="https://sass-lang.com" target="_blank" rel="noopener">Sass</a>
                    </div>
                </div>
                <div class="column is-4">
                    <div>
                        <img src="../../assets/svg/stylus.svg" class="framework-test-logo framework-test-stylus-logo" alt="Stylus logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-stylus" href="https://stylus-lang.com" target="_blank" rel="noopener">Stylus</a>
                    </div>
                </div>
            </div>
        </div>
        <div class="box">
            <div class="columns">
                <div class="column is-4">
                    <div>
                        <img src="../../assets/svg/nodejs.svg" class="framework-test-logo" alt="Nodejs logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-nodejs" href="https://nodejs.org" target="_blank" rel="noopener">Nodejs</a>
                    </div>
                </div>
                <div class="column is-4">
                    <div>
                        <img src="../../assets/svg/typescript.svg" class="framework-test-logo" alt="Typescript logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-typescript" href="https://www.typescriptlang.org" target="_blank" rel="noopener">Typescript</a>
                    </div>
                </div>
                <div class="column is-4">
                    <div>
                        <img src="../../assets/svg/vite.svg" class="framework-test-logo" alt="Vite logo" />
                    </div>
                    <div>
                        <a class="framework-test-a-vite" href="https://vitejs.dev" target="_blank" rel="noopener">Vite</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <p class="ft-kicker">Source</p>
    <pre class="ft-code"><code class="hljs" v-html="sampleHtml"></code></pre>
</template>

<script setup lang="ts">
    import source from './VectorImage.vue?raw'
    import { highlightSample } from '../../common/components/codeSample'
    const sampleHtml = highlightSample(source, 'xml')
</script>
