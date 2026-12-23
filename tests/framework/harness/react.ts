import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import type { FrameworkMountHandle, FrameworkMountOptions } from '../../../src/common/components/frameworkMount';
import { createReact } from '../../../src/react';
import ReactCompositionLab, { CompositionCard } from '../../../src/react/components/CompositionLab';
import { createHarness, createTarget } from './createHarness';
import type { CompositionCase } from './types';

function mountReact(target: HTMLElement, options: FrameworkMountOptions): FrameworkMountHandle {
    let handle: FrameworkMountHandle | undefined;
    act(() => { handle = createReact(target, options); });
    if (handle === undefined) throw new Error('React did not return a mount handle.');
    const mountedHandle = handle;
    return { unmount() { act(() => { void mountedHandle.unmount(); }); } };
}

async function flushReact(): Promise<void> {
    await act(async () => { await Promise.resolve(); });
}

export function createReactHarness() {
    return createHarness('react', mountReact, flushReact, async action => {
        act(action);
        await flushReact();
    });
}

export const reactCompositionCase: CompositionCase = {
    name: 'react',
    mountCard(onAction) {
        const target = createTarget();
        const root = createRoot(target);
        act(() => root.render(createElement(CompositionCard, {
            header: createElement('button', { type: 'button', 'data-sentinel': 'header' }, 'Header sentinel'),
            details: createElement('button', { type: 'button', 'data-sentinel': 'details' }, 'Details sentinel'),
            actions: createElement('button', { type: 'button', 'data-sentinel': 'actions', onClick: onAction }, 'Actions sentinel'),
        }, createElement('button', { type: 'button', 'data-sentinel': 'body' }, 'Body sentinel'))));
        return { target, perform: action => { act(action); }, unmount: () => { act(() => root.unmount()); target.remove(); } };
    },
    mountLab() {
        const target = createTarget();
        const root = createRoot(target);
        act(() => root.render(createElement(ReactCompositionLab, { nickname: 'react-composition' })));
        return { target, perform: action => { act(action); }, unmount: () => { act(() => root.unmount()); target.remove(); } };
    },
};
