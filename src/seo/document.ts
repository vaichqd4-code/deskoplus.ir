import { DEFAULT_BLOG_POSTS } from '../data/blogArticlesData.ts';
import { HOME_FAQ } from '../data/homeFaq.ts';
import { absoluteSocialTags, HOME_URL, isSeoTool, publicSeoHead, serializeJsonLd, SITE_URL, TOOL_META, type SeoHead } from './metadata.ts';

const START = '<!-- DESKO_SEO_START -->';
const END = '<!-- DESKO_SEO_END -->';

export function seoForRequest(requestUrl: string): SeoHead {
  const url = new URL(requestUrl, HOME_URL);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path.endsWith('/admin')) return publicSeoHead({ name: 'home' }, 'fa', undefined, [], true);
  if (path.endsWith('/resume-builder')) return publicSeoHead({ name: 'resume_builder' }, 'fa', undefined, []);
  if (path !== '/' && path !== '/index.html') return { title: 'دسکو پلاس', description: '', noindex: true };
  const slug = url.searchParams.get('article')?.trim();
  if (slug) {
    const post = DEFAULT_BLOG_POSTS.find((entry) => entry.id === slug);
    return publicSeoHead({ name: 'blog', slug }, 'fa', post, []);
  }
  const tool = url.searchParams.get('tool')?.trim();
  if (!url.searchParams.get('template')?.trim() && tool) {
    if (!isSeoTool(tool)) return { title: 'ابزار پیدا نشد | دسکو پلاس', description: '', noindex: true };
    return publicSeoHead({ name: 'tool', toolId: tool }, 'fa', undefined, []);
  }
  return publicSeoHead({ name: 'home' }, 'fa', undefined, HOME_FAQ);
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]!);

export function renderSeoTags(head: SeoHead): string {
  const tags = absoluteSocialTags(head);
  const text = escapeHtml;
  const meta = (attr: 'name' | 'property', key: string, value: string) => `<meta ${attr}="${key}" content="${text(value)}">`;
  return [
    `<title>${text(tags.title)}</title>`,
    meta('name', 'description', tags.description),
    ...(head.noindex ? [meta('name', 'robots', 'noindex, nofollow')] : []),
    ...(tags.url ? [`<link rel="canonical" href="${text(tags.url)}">`, meta('property', 'og:url', tags.url)] : []),
    meta('property', 'og:site_name', 'دسکو پلاس | DeskoPlus'),
    meta('property', 'og:locale', 'fa_IR'),
    meta('property', 'og:type', tags.type),
    meta('property', 'og:title', tags.title),
    meta('property', 'og:description', tags.description),
    meta('property', 'og:image', tags.image),
    meta('property', 'og:image:alt', tags.imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', tags.title),
    meta('name', 'twitter:description', tags.description),
    meta('name', 'twitter:image', tags.image),
    meta('name', 'twitter:image:alt', tags.imageAlt),
    ...(head.schema ? [`<script id="deskoplus-route-jsonld" type="application/ld+json">${serializeJsonLd(head.schema)}</script>`] : []),
  ].join('\n    ');
}

export function renderSeoDocument(html: string, head: SeoHead): string {
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start < 0 || end < start) return html;
  return `${html.slice(0, start + START.length)}\n    ${renderSeoTags(head)}\n    ${html.slice(end)}`;
}

export function renderSitemap(): string {
  const urls = [...new Set([
    HOME_URL,
    `${SITE_URL}/resume-builder`,
    ...Object.keys(TOOL_META).map((key) => `${HOME_URL}?tool=${encodeURIComponent(key)}`),
    ...DEFAULT_BLOG_POSTS.map(({ id }) => `${HOME_URL}?article=${encodeURIComponent(id)}`),
  ])];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc>${url === HOME_URL ? '<lastmod>2026-12-18</lastmod>' : ''}</url>`).join('\n')}\n</urlset>\n`;
}
