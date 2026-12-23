import { createApp, h, nextTick } from 'vue';
import { createVue } from '../../../src/vue';
import VueCompositionCard from '../../../src/vue/components/CompositionCard.vue';
import VueCompositionLab from '../../../src/vue/components/CompositionLab.vue';
import { createHarness, createTarget } from './createHarness';
import type { CompositionCase } from './types';

export function createVueHarness() {
    return createHarness('vue', createVue, async () => {
        await nextTick();
        await nextTick();
    });
}

export const vueCompositionCase: CompositionCase = {
    name: 'vue',
    async mountCard(onAction) {
        const target = createTarget();
        const app = createApp({
            render: () => h(VueCompositionCard, null, {
                header: ({ region }: { region: string }) => h('button', { type: 'button', key: region, 'data-sentinel': 'header' }, 'Header sentinel'),
                default: ({ region }: { region: string }) => h('button', { type: 'button', key: region, 'data-sentinel': 'body' }, 'Body sentinel'),
                details: ({ region }: { region: string }) => h('button', { type: 'button', key: region, 'data-sentinel': 'details' }, 'Details sentinel'),
                actions: ({ region }: { region: string }) => h('button', { type: 'button', key: region, 'data-sentinel': 'actions', onClick: onAction }, 'Actions sentinel'),
            }),
        });
        app.mount(target);
        await nextTick();
        return { target, perform: async action => { action(); await nextTick(); }, unmount: () => { app.unmount(); target.remove(); } };
    },
    async mountLab() {
        const target = createTarget();
        const app = createApp({ render: () => h(VueCompositionLab, { nickname: 'vue-composition' }) });
        app.mount(target);
        await nextTick();
        return { target, perform: async action => { action(); await nextTick(); }, unmount: () => { app.unmount(); target.remove(); } };
    },
};
