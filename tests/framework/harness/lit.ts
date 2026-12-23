import { html, type LitElement } from 'lit';
import { createLit } from '../../../src/lit';
import '../../../src/lit/components/lit-composition-card';
import '../../../src/lit/components/lit-composition-lab';
import { createHarness, createTarget } from './createHarness';
import type { CompositionCase } from './types';

async function flushLit(): Promise<void> {
    await Promise.resolve();
    const elements = Array.from(document.querySelectorAll('*')).filter((element): element is LitElement => 'updateComplete' in element);
    await Promise.all(elements.map(element => element.updateComplete));
    await Promise.resolve();
}

export function createLitHarness() {
    return createHarness('lit', createLit, flushLit);
}

export const litCompositionCase: CompositionCase = {
    name: 'lit',
    async mountCard(onAction) {
        const target = createTarget();
        const card = document.createElement('lit-composition-card');
        card.header = html`<button type="button" data-sentinel="header">Header sentinel</button>`;
        card.body = html`<button type="button" data-sentinel="body">Body sentinel</button>`;
        card.details = html`<button type="button" data-sentinel="details">Details sentinel</button>`;
        card.actions = html`<button type="button" data-sentinel="actions" @click=${onAction}>Actions sentinel</button>`;
        target.appendChild(card);
        await flushLit();
        return { target, perform: async action => { action(); await flushLit(); }, unmount: async () => { target.remove(); await flushLit(); } };
    },
    async mountLab() {
        const target = createTarget();
        const lab = document.createElement('lit-composition-lab');
        lab.nickname = 'lit-composition';
        target.appendChild(lab);
        await flushLit();
        return { target, perform: async action => { action(); await flushLit(); }, unmount: async () => { target.remove(); await flushLit(); } };
    },
};
