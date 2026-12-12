import { useEffect } from 'react';

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!content) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setArticleTagMetas(tags = []) {
  document.head
    .querySelectorAll('meta[property="article:tag"]')
    .forEach((node) => node.remove());

  for (const tag of tags) {
    if (!tag) continue;
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'article:tag');
    meta.setAttribute('content', tag);
    document.head.appendChild(meta);
  }
}

export default function SEOHead({
  title,
  description,
  keywords,
  url,
  image,
  imageAlt,
  type = 'website',
  robots = 'index,follow',
  publishedTime,
  modifiedTime,
  section,
  articleTags = [],
  structuredData,
}) {
  const serializedTags = articleTags.join('\u0000');
  const serializedSchema = structuredData ? JSON.stringify(structuredData) : '';

  useEffect(() => {
    const origin = window.location.origin;
    const resolvedImage = image || `${origin}/og-default.png`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords);
    setMeta('name', 'robots', robots);

    setMeta('property', 'og:site_name', 'Daymark');
    setMeta('property', 'og:locale', 'en_US');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', resolvedImage);
    setMeta('property', 'og:image:alt', imageAlt || title);

    setMeta('property', 'article:published_time', type === 'article' ? publishedTime : null);
    setMeta('property', 'article:modified_time', type === 'article' ? modifiedTime : null);
    setMeta('property', 'article:section', type === 'article' ? section : null);
    setArticleTagMetas(type === 'article' ? (serializedTags ? serializedTags.split('\u0000') : []) : []);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', resolvedImage);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (url) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    } else {
      canonical?.remove();
    }

    let schema = document.head.querySelector('script[data-seo-schema]');
    if (serializedSchema) {
      if (!schema) {
        schema = document.createElement('script');
        schema.type = 'application/ld+json';
        schema.dataset.seoSchema = 'true';
        document.head.appendChild(schema);
      }
      schema.textContent = serializedSchema;
    } else {
      schema?.remove();
    }

    return () => {
      document.head
        .querySelectorAll('meta[property="article:tag"]')
        .forEach((node) => node.remove());
      setMeta('property', 'article:published_time', null);
      setMeta('property', 'article:modified_time', null);
      setMeta('property', 'article:section', null);
      setMeta('name', 'keywords', null);
      document.head.querySelector('script[data-seo-schema]')?.remove();
    };
  }, [
    description,
    image,
    imageAlt,
    keywords,
    modifiedTime,
    publishedTime,
    robots,
    section,
    serializedSchema,
    serializedTags,
    title,
    type,
    url,
  ]);

  return null;
}
