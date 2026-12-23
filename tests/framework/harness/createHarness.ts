import type { FrameworkMountHandle, FrameworkMountOptions } from '../../../src/common/components/frameworkMount';
import type { ComponentLabHarness, HarnessMountOptions } from './types';

export function createTarget(): HTMLElement {
    const target = document.createElement('div');
    document.body.appendChild(target);
    return target;
}

export function sentinel(name: string, onAction?: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.sentinel = name;
    button.textContent = `${name} sentinel`;
    if (onAction !== undefined) button.addEventListener('click', onAction);
    return button;
}

export function createHarness(
    framework: string,
    mountFramework: (target: HTMLElement, options: FrameworkMountOptions) => FrameworkMountHandle | Promise<FrameworkMountHandle>,
    flushFramework: () => Promise<void>,
    performFramework: (action: () => void) => Promise<void> = async action => {
        action();
        await flushFramework();
    },
): ComponentLabHarness {
    let handle: FrameworkMountHandle | null = null;
    let target: HTMLElement | null = null;
    let latestOptions: HarnessMountOptions = {};

    async function unmount(): Promise<void> {
        const mountedHandle = handle;
        const mountedTarget = target;
        handle = null;
        target = null;
        if (mountedHandle !== null) await mountedHandle.unmount();
        mountedTarget?.remove();
    }

    async function mount(options: HarnessMountOptions = {}): Promise<void> {
        if (handle !== null) await unmount();
        latestOptions = options;
        target = document.createElement('div');
        target.id = `${options.nickname ?? framework}App`;
        document.body.appendChild(target);
        handle = await mountFramework(target, {
            dependencies: options.dependencies,
            pageBridgeEnvironment: options.pageBridgeEnvironment,
            lifecycleDependencies: options.lifecycleDependencies,
        });
        await flushFramework();
    }

    return {
        framework,
        mount,
        perform: performFramework,
        flush: flushFramework,
        async resetState() {
            await unmount();
            await mount(latestOptions);
        },
        unmount,
        getTarget() {
            if (target === null) throw new Error(`${framework} harness is not mounted.`);
            return target;
        },
    };
}
