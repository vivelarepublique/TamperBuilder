// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { compositionCases } from './selected';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function byRole<T extends Element>(root: ParentNode, role: string): T {
    const element = root.querySelector<T>(`[data-ft-role="${role}"]`);
    if (element === null) throw new Error(`Missing data-ft-role=${role}`);
    return element;
}

for (const framework of compositionCases) {
    describe(`${framework.name} Composition Card`, () => {
        it('projects four standalone sentinel groups into fixed regions', async () => {
            const onAction = vi.fn();
            const mounted = await framework.mountCard(onAction);
            try {
                const article = byRole<HTMLElement>(mounted.target, 'composition-card');
                expect(Array.from(article.children, child => `${child.tagName.toLowerCase()}:${child.getAttribute('data-ft-role')}`)).toEqual([
                    'header:composition-card-header',
                    'div:composition-card-body',
                    'div:composition-card-details',
                    'footer:composition-card-footer',
                ]);
                const regions = [
                    ['composition-card-header', 'header'],
                    ['composition-card-body', 'body'],
                    ['composition-card-details', 'details'],
                    ['composition-card-footer', 'actions'],
                ] as const;
                for (const [role, name] of regions) expect(byRole(article, role).querySelector(`[data-sentinel="${name}"]`)).not.toBeNull();
                for (const button of article.querySelectorAll<HTMLButtonElement>('[data-sentinel]')) await mounted.perform(() => button.click());
                expect(onAction).toHaveBeenCalledOnce();
            } finally {
                await mounted.unmount();
            }
        });

        it('renders the shared product contract and local interactions', async () => {
            const mounted = await framework.mountLab();
            try {
                const root = mounted.target;
                expect(byRole(root, 'composition-description').textContent).toBe('Compose one preview card from projected content and local actions.');
                expect(byRole(root, 'composition-title').textContent).toBe('Deployment preview');
                expect(byRole(root, 'composition-body').textContent).toBe('Preview the next Component Lab release.');
                expect(byRole(root, 'composition-badge').textContent).toBe('Ready');
                expect(byRole(root, 'composition-action-count').textContent?.replace(/\s+/gu, ' ').trim()).toBe('Actions: 0');
                expect(byRole(root, 'composition-status').textContent).toBe('No preview actions yet.');
                expect(byRole(root, 'composition-details-content').childElementCount).toBe(0);

                const toggle = byRole<HTMLButtonElement>(root, 'composition-details-toggle');
                const run = byRole<HTMLButtonElement>(root, 'composition-run');
                const reset = byRole<HTMLButtonElement>(root, 'composition-reset');
                expect([toggle.textContent, toggle.getAttribute('aria-expanded'), reset.disabled]).toEqual(['Show details', 'false', true]);
                expect(toggle.getAttribute('aria-controls')).toBe(byRole(root, 'composition-details-content').id);

                await mounted.perform(() => toggle.click());
                expect([toggle.textContent, toggle.getAttribute('aria-expanded')]).toEqual(['Hide details', 'true']);
                expect(Array.from(byRole(root, 'composition-details-list').querySelectorAll('dt,dd'), element => element.textContent)).toEqual([
                    'Environment', 'Preview', 'Change', 'Five-tab component lab',
                ]);
                await mounted.perform(() => run.click());
                expect(byRole(root, 'composition-badge').textContent).toBe('Updated');
                expect(byRole(root, 'composition-action-count').textContent?.replace(/\s+/gu, ' ').trim()).toBe('Actions: 1');
                expect(byRole(root, 'composition-status').textContent).toBe('Preview action recorded. 1 total.');
                expect(reset.disabled).toBe(false);

                await mounted.perform(() => reset.click());
                expect([toggle.textContent, toggle.getAttribute('aria-expanded'), byRole(root, 'composition-badge').textContent]).toEqual(['Show details', 'false', 'Ready']);
                expect(byRole(root, 'composition-details-content').childElementCount).toBe(0);
                expect(byRole(root, 'composition-action-count').textContent?.replace(/\s+/gu, ' ').trim()).toBe('Actions: 0');
                expect(byRole(root, 'composition-status').textContent).toBe('No preview actions yet.');
                expect(reset.disabled).toBe(true);
            } finally {
                await mounted.unmount();
            }
        });
    });
}
