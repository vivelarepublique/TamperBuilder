// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { createAppElement, createDivAppElement, getMultiDivAppElement } from '../../src/common/utils/elementAdvanced';

describe('framework mount targets', () => {
    beforeEach(() => document.body.replaceChildren());

    it('stacks framework hosts in one rail, in the requested order', () => {
        createDivAppElement(['vue', 'react']);
        createAppElement('lit');
        createDivAppElement('svelte');
        const rail = document.getElementById('framework-test-launcher-rail');
        expect(rail?.parentElement).toBe(document.body);
        expect(Array.from(rail?.children ?? [], child => child.tagName === 'DIV' ? child.id : child.tagName)).toEqual(['vueApp', 'reactApp', 'LIT-APP', 'svelteApp']);
        expect(getMultiDivAppElement(['vue', 'react', 'svelte']).map(target => target.id)).toEqual(['vueApp', 'reactApp', 'svelteApp']);
    });
});
