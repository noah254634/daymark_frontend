import ArticleFeed from '../../features/articles/components/ArticleFeed';
import SEOHead from '../../components/SEOHead';

export default function HomePage() {
  const origin = window.location.origin;
  const url = `${origin}/`;
  const description =
    'Independent reporting from Africa and around the world, with the context that matters.';

  const publisherSchema = {
    '@type': 'NewsMediaOrganization',
    name: 'Daymark',
    url,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/logo.png`,
    },
  };

  return (
    <>
      <SEOHead
        title="Daymark — Global Perspectives, Grounded Truth"
        description={description}
        url={url}
        image={`${origin}/og-default.png`}
        imageAlt="Daymark — Global Perspectives, Grounded Truth"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Daymark',
            url,
            description,
            publisher: publisherSchema,
            potentialAction: {
              '@type': 'SearchAction',
              target: `${origin}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          {
            '@context': 'https://schema.org',
            ...publisherSchema,
          },
        ]}
      />
      <ArticleFeed />
    </>
  );
}
