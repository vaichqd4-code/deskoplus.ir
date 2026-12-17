import { absoluteSocialTags, serializeJsonLd, type SeoHead } from './metadata';

export function applyClientHead(head: SeoHead, en: boolean): void {
  const tags = absoluteSocialTags(head);
  const setTag = (tag: 'meta' | 'link', keyAttr: 'name' | 'property' | 'rel', key: string, valueAttr: 'content' | 'href', value?: string) => {
    let el = document.head.querySelector(`${tag}[${keyAttr}="${key}"]`);
    if (value === undefined) {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement(tag);
      el.setAttribute(keyAttr, key);
      document.head.append(el);
    }
    el.setAttribute(valueAttr, value);
  };
  const meta = (attr: 'name' | 'property', key: string, value?: string) => setTag('meta', attr, key, 'content', value);
  document.title = tags.title;
  setTag('link', 'rel', 'canonical', 'href', tags.url);
  meta('name', 'robots', head.noindex ? 'noindex, nofollow' : undefined);
  meta('name', 'description', tags.description);
  meta('property', 'og:url', tags.url);
  meta('property', 'og:type', tags.type);
  meta('property', 'og:locale', en ? 'en_US' : 'fa_IR');
  meta('property', 'og:title', tags.title);
  meta('property', 'og:description', tags.description);
  meta('property', 'og:image', tags.image);
  meta('property', 'og:image:alt', tags.imageAlt);
  meta('name', 'twitter:title', tags.title);
  meta('name', 'twitter:description', tags.description);
  meta('name', 'twitter:image', tags.image);
  meta('name', 'twitter:image:alt', tags.imageAlt);

  let script = document.head.querySelector<HTMLScriptElement>('#deskoplus-route-jsonld');
  if (!head.schema) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = 'deskoplus-route-jsonld';
    script.type = 'application/ld+json';
    document.head.append(script);
  }
  script.textContent = serializeJsonLd(head.schema);
}
