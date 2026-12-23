import { mount, tick, unmount } from 'svelte';
import { createSvelte } from '../../../src/svelte';
import SvelteCompositionLab from '../../../src/svelte/components/CompositionLab.svelte';
import SvelteCompositionCardFixture from '../fixtures/SvelteCompositionCardFixture.svelte';
import { createHarness, createTarget } from './createHarness';
import type { CompositionCase } from './types';

async function flushSvelte(): Promise<void> {
    await tick();
    await Promise.resolve();
    await new Promise(resolve => setTimeout(resolve, 0));
    await tick();
}

export function createSvelteHarness() {
    return createHarness('svelte', createSvelte, flushSvelte);
}

export const svelteCompositionCase: CompositionCase = {
    name: 'svelte',
    async mountCard(onAction) {
        const target = createTarget();
        const instance = mount(SvelteCompositionCardFixture, { target, props: { onAction } });
        await tick();
        return { target, perform: async action => { action(); await tick(); }, unmount: async () => { await unmount(instance); target.remove(); } };
    },
    async mountLab() {
        const target = createTarget();
        const instance = mount(SvelteCompositionLab, { target, props: { nickname: 'svelte-composition' } });
        await tick();
        return { target, perform: async action => { action(); await tick(); }, unmount: async () => { await unmount(instance); target.remove(); } };
    },
};
