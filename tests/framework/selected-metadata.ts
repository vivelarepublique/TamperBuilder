// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
export const selectedFrameworks = [
    { id: 'vue', sourceName: 'vue', displayName: 'Vue', launcherColor: 'rgb(66, 184, 131)', lintPath: 'src/vue/App.vue', lintRule: 'vue/attribute-hyphenation', compositionPaths: ['src/vue/components/CompositionCard.vue', 'src/vue/components/CompositionLab.vue'] },
    { id: 'react', sourceName: 'react', displayName: 'React', launcherColor: 'rgb(97, 218, 251)', lintPath: 'src/react/App.tsx', lintRule: 'react/jsx-key', compositionPaths: ['src/react/components/CompositionLab.tsx'] },
    { id: 'preact', sourceName: 'preact', displayName: 'Preact', launcherColor: 'rgb(103, 58, 184)', lintPath: 'src/preact/App.tsx', lintRule: 'react/no-unknown-property', compositionPaths: ['src/preact/components/CompositionLab.tsx'] },
    { id: 'lit', sourceName: 'lit', displayName: 'Lit', launcherColor: 'rgb(50, 79, 255)', lintPath: 'src/lit/index.ts', lintRule: 'lit/no-invalid-html', compositionPaths: ['src/lit/components/lit-composition-card.ts', 'src/lit/components/lit-composition-lab.ts'] },
    { id: 'svelte', sourceName: 'svelte', displayName: 'Svelte', launcherColor: 'rgb(255, 62, 0)', lintPath: 'src/svelte/App.svelte', lintRule: 'svelte/no-at-html-tags', compositionPaths: ['src/svelte/components/CompositionCard.svelte', 'src/svelte/components/CompositionLab.svelte'] },
    { id: 'solid-js', sourceName: 'solid', displayName: 'Solid', launcherColor: 'rgb(118, 179, 225)', lintPath: 'src/solid/index.tsx', lintRule: 'solid/no-react-deps', compositionPaths: ['src/solid/components/CompositionLab.tsx'] },
] as const;

export const frameworkIdentities = selectedFrameworks.map(framework => framework.sourceName);
