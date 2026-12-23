import { appendElement, createElementWithAttributes, getElement } from './elementBasic';
import type { ScriptOptions, LinkOptions } from '../interface/element';
import { body, head } from '../alias';

const launcherRailId = 'framework-test-launcher-rail';

function launcherRail(): HTMLElement {
    const existingRail = document.getElementById(launcherRailId);
    if (existingRail) return existingRail;
    const rail = createElementWithAttributes('div', { props: { id: launcherRailId } });
    appendElement(body, rail);
    return rail;
}

export function createDivAppElement(id: string | string[]): void {
    const rail = launcherRail();
    const nicknames = Array.isArray(id) ? id : [id];
    for (const nickname of nicknames) {
        appendElement(rail, createElementWithAttributes('div', { props: { id: `${nickname}App` } }));
    }
}

export function createAppElement(name: string | string[]): void {
    const rail = launcherRail();
    const names = Array.isArray(name) ? name : [name];
    for (const elementName of names) {
        appendElement(rail, createElementWithAttributes(`${elementName}-app`));
    }
}

export function createScriptElement(options: ScriptOptions | ScriptOptions[]): void {
    if (Array.isArray(options)) options.forEach(o => appendElement(head, createElementWithAttributes('script', { props: o })));
    else appendElement(head, createElementWithAttributes('script', { props: options }));
}

export function createLinkElement(options: LinkOptions | LinkOptions[]): void {
    if (Array.isArray(options)) options.forEach(o => appendElement(head, createElementWithAttributes('link', { props: o })));
    else appendElement(head, createElementWithAttributes('link', { props: options }));
}

export function getMultiDivAppElement(id: string[]): HTMLElement[] {
    return id.map(i => getElement(`div#${i}App`)!);
}
