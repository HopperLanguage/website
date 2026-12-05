import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Hopper';
export const extensionUrl =
  process.env.NEXT_PUBLIC_EXTENSION_URL ??
  'https://github.com/HopperLanguage/hopper-language-support';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';
export const compilerUrl =
  process.env.NEXT_PUBLIC_COMPILER_URL ?? 'https://github.com/HopperLanguage/hopper';

const getContentUrl = createGetUrl(docsContentRoute);

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'content.md'];

  return { segments, url: getContentUrl(segments, page.locale) };
}

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
