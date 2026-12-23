// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
import { createLitHarness, litCompositionCase } from './harness/lit';
import { createPreactHarness, preactCompositionCase } from './harness/preact';
import { createReactHarness, reactCompositionCase } from './harness/react';
import { createSolidHarness, solidCompositionCase } from './harness/solid';
import { createSvelteHarness, svelteCompositionCase } from './harness/svelte';
import { createVueHarness, vueCompositionCase } from './harness/vue';

export { frameworkIdentities, selectedFrameworks } from './selected-metadata';

export const harnessFactories = [createVueHarness, createReactHarness, createPreactHarness, createLitHarness, createSvelteHarness, createSolidHarness];
export const compositionCases = [vueCompositionCase, reactCompositionCase, preactCompositionCase, litCompositionCase, svelteCompositionCase, solidCompositionCase];