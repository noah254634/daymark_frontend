import ArticleFeed from '../../features/articles/components/ArticleFeed';
import SEOHead from '../../components/SEOHead';

export default function HomePage() {
  const url = `${window.location.origin}/`;

  return (
    <>
      <SEOHead
        title="Daymark — Global Perspectives, Grounded Truth"
        description="Independent reporting from Africa and around the world, with the context that matters."
        url={url}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Daymark',
          url,
        }}
      />
      <ArticleFeed />
    </>
  );
}
