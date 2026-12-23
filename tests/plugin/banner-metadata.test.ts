import { describe, expect, it } from 'vitest';
import { loadBannerConfig } from '../../config/getParameters';
import { bannerTemplate } from '../../plugin/vite-plugin-tamper-banner-and-css-injection/utilities';
import { generateNewVersionId } from '../../plugin/vite-plugin-tamper-banner-and-css-injection/utilities/id';

describe('userscript metadata', () => {
    it('renders only explicitly validated grants and connect hosts', () => {
        const metadata = bannerTemplate(loadBannerConfig());
        const version = metadata.match(/^\/\/ @version\s+(\S+)$/m)?.[1];

        expect(version).toBe(generateNewVersionId({ format: 'x.y.z', generateWay: 'manual' }));
        expect(metadata.replace(/^\/\/ @version\s+\S+$/m, '// @version      <generated>')).toMatchSnapshot();
        expect(metadata).toContain('// @grant        GM_xmlhttpRequest');
        expect(metadata).toContain('// @grant        unsafeWindow');
        const connectHosts = [...metadata.matchAll(/^\/\/ @connect\s+(\S+)$/gm)].map((match) => match[1]);
        expect(connectHosts).toEqual(['dailybing.com', 'global.bing.com']);
        expect(metadata).not.toContain('window.onurlchange');
        expect(metadata).not.toMatch(/(?:vuejs|reactjs|preactjs|lit\.dev|svelte|solidjs)\./);
    });
});
