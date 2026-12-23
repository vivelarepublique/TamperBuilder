import path from 'node:path';
import type { ConfigEnv, PluginOption, UserConfig } from 'vite';

import { createSelectedFrameworkPlugins } from './config/framework-vite-plugins.ts';
import linkCssTreeShaking from './plugin/vite-plugin-link-css-tree-shaking/index.ts';
import tamperBannerAndCssInjection from './plugin/vite-plugin-tamper-banner-and-css-injection/index.ts';
import frameworkEntry, { FRAMEWORK_ENTRY_ID } from './plugin/vite-plugin-framework-entry/index.ts';
import { getProjectRoot, loadBannerConfig, loadExternalCssConfig, loadFrameworkConfig } from './config/getParameters.ts';

export default function configure({ command, mode }: ConfigEnv): UserConfig {
    const rootDirectory = getProjectRoot();
    const bannerConfig = loadBannerConfig({ rootDirectory });
    const externalCssPolicy = loadExternalCssConfig({ rootDirectory });
    const globalConfig = loadFrameworkConfig({
        rootDirectory,
        frameworkPath: process.env.TAMPER_BUILDER_FRAMEWORK_CONFIG,
    });
    const isBuild = command === 'build';
    const primitive = mode === 'primitive';
    const minify = mode === 'minify';
    const selectedFrameworkPlugins = createSelectedFrameworkPlugins(globalConfig);

    const buildPlugins: PluginOption[] = isBuild
        ? [
              linkCssTreeShaking({
                  manualEntry: process.env.TAMPER_BUILDER_CSS_ENTRY,
                  externalCssPolicy,
                  componentsFilesPath: globalConfig.map(config => path.resolve(rootDirectory, config.componentsFilesPaths)),
                  replaceVariableDeclarations: true,
              }),
              tamperBannerAndCssInjection({
                  beautifulCss: true,
                  bannerConfig,
              }),
          ]
        : [];

    return {
        root: rootDirectory,
        server: {
            host: '127.0.0.1',
            port: 5267,
            open: true,
            proxy: {},
        },
        build: {
            target: 'esnext',
            outDir: 'release',
            assetsInlineLimit: 16384,
            chunkSizeWarningLimit: 2048,
            minify: 'terser',
            terserOptions: {
                compress: !primitive,
                mangle: !primitive,
                format: { beautify: !minify },
            },
            rolldownOptions: {
                input: FRAMEWORK_ENTRY_ID,
                output: { entryFileNames: `${bannerConfig.name}.user.js` },
            },
        },
        plugins: [
            frameworkEntry({
                frameworks: globalConfig,
                moduleGraphReportPath: process.env.TAMPER_BUILDER_MODULE_REPORT,
            }),
            ...selectedFrameworkPlugins,
            ...buildPlugins,
        ],
    };
}
