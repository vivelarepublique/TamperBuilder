import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import type { FrameworkMountHandle, FrameworkMountOptions } from '../../../src/common/components/frameworkMount';
import { createPreact } from '../../../src/preact';
import PreactCompositionLab, { CompositionCard } from '../../../src/preact/components/CompositionLab';
import { createHarness, createTarget } from './createHarness';
import type { CompositionCase } from './types';

async function mountPreact(target: HTMLElement, options: FrameworkMountOptions): Promise<FrameworkMountHandle> {
    let handle: FrameworkMountHandle | undefined;
    await act(() => { handle = createPreact(target, options); });
    if (handle === undefined) throw new Error('Preact did not return a mount handle.');
    return handle;
}

export function createPreactHarness() {
    return createHarness('preact', mountPreact, async () => {
        await act(async () => { await Promise.resolve(); });
    });
}

export const preactCompositionCase: CompositionCase = {
    name: 'preact',
    async mountCard(onAction) {
        const target = createTarget();
        await act(() => render(h(CompositionCard, {
            header: h('button', { type: 'button', 'data-sentinel': 'header' }, 'Header sentinel'),
            details: h('button', { type: 'button', 'data-sentinel': 'details' }, 'Details sentinel'),
            actions: h('button', { type: 'button', 'data-sentinel': 'actions', onClick: onAction }, 'Actions sentinel'),
        }, h('button', { type: 'button', 'data-sentinel': 'body' }, 'Body sentinel')), target));
        return { target, perform: async action => { await act(action); }, unmount: async () => { await act(() => render(null, target)); target.remove(); } };
    },
    async mountLab() {
        const target = createTarget();
        await act(() => render(h(PreactCompositionLab, { nickname: 'preact-composition' }), target));
        return { target, perform: async action => { await act(action); }, unmount: async () => { await act(() => render(null, target)); target.remove(); } };
    },
};
