import { createComponent } from 'solid-js';
import { render } from 'solid-js/web';
import { createSolid } from '../../../src/solid';
import SolidCompositionLab, { CompositionCard } from '../../../src/solid/components/CompositionLab';
import { createHarness, createTarget, sentinel } from './createHarness';
import type { CompositionCase } from './types';

export function createSolidHarness() {
    return createHarness('solid', createSolid, async () => {
        await Promise.resolve();
        await new Promise(resolve => setTimeout(resolve, 0));
        await Promise.resolve();
    });
}

export const solidCompositionCase: CompositionCase = {
    name: 'solid',
    mountCard(onAction) {
        const target = createTarget();
        const dispose = render(() => createComponent(CompositionCard, {
            header: sentinel('header'),
            children: sentinel('body'),
            details: sentinel('details'),
            actions: sentinel('actions', onAction),
        }), target);
        return { target, perform: async action => { action(); await Promise.resolve(); }, unmount: () => { dispose(); target.remove(); } };
    },
    mountLab() {
        const target = createTarget();
        const dispose = render(() => createComponent(SolidCompositionLab, { nickname: 'solid-composition' }), target);
        return { target, perform: async action => { action(); await Promise.resolve(); }, unmount: () => { dispose(); target.remove(); } };
    },
};
