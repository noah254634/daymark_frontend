import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getCategoryByIdOrSlug, getCategoryArticles } from '../../features/categories/services/categoryApi';
import ArticleCard from '../../features/articles/components/ArticleCard';
import { ArticleCardSkeleton } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';
import SEOHead from '../../components/SEOHead';
import NotFoundPage from './NotFoundPage';

export default function CategoryPage() {
  const { slug } = useParams();
  const location = useLocation();

  const [category, setCategory] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let isCurrent = true;
    setLoading(true);
    setError('');
    setNotFound(false);

    Promise.all([
      getCategoryByIdOrSlug(slug),
      getCategoryArticles(slug, { page: 1, limit: 12 }),
    ])
      .then(([cat, art]) => {
        if (!isCurrent) return;
        setCategory(cat);
        const items = Array.isArray(art) ? art : art?.articles ?? [];
        setArticles(items);
        setHasMore(items.length === 12);
        setPage(1);
      })
      .catch((err) => {
        if (!isCurrent) return;
        setCategory(null);
        setArticles([]);
        setHasMore(false);
        if (err?.status === 404) setNotFound(true);
        else setError(err?.message || 'Could not load this section. Please try again.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [slug]);

  if (notFound) return <NotFoundPage />;

  const loadMore = async () => {
    const next = page + 1;
    try {
      const art = await getCategoryArticles(slug, { page: next, limit: 12 });
      const items = Array.isArray(art) ? art : art?.articles ?? [];
      setArticles((prev) => [...prev, ...items]);
      setHasMore(items.length === 12);
      setPage(next);
      setError('');
    } catch (err) {
      setError(err?.message || 'Could not load more stories. Please try again.');
    }
  };

  return (
    <>
      {!loading && category && (
        <SEOHead
          title={`${category.name} News | Daymark`}
          description={category.description || `The latest reporting and analysis in ${category.name} from Daymark.`}
          url={`${window.location.origin}${location.pathname}`}
          image={category.image?.publicUrl}
          imageAlt={category.image?.altText || `${category.name} — Daymark`}
          structuredData={[
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: `${category.name} News`,
              description: category.description || `The latest reporting and analysis in ${category.name} from Daymark.`,
              url: `${window.location.origin}${location.pathname}`,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Home',
                  item: `${window.location.origin}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: category.name,
                  item: `${window.location.origin}${location.pathname}`,
                },
              ],
            },
          ]}
        />
      )}
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Category header */}
        <div className="mb-8 pb-6 border-b border-gray-200">
          {loading ? (
            <div className="h-8 w-48 bg-gray-200 animate-pulse rounded-xs" />
          ) : category ? (
            <>
              <h1 className="font-serif text-3xl font-bold text-[var(--color-ink)]">
                {category?.name}
              </h1>
              {category?.description && (
                <p className="mt-2 text-gray-500 max-w-2xl">{category.description}</p>
              )}
            </>
          ) : null}
        </div>

        {error && (
          <p className="mb-6 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        {/* Article grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <ArticleCardSkeleton key={i} />)
            : articles.map((article) => (
                <ArticleCard key={article._id} article={article} layout="vertical" />
              ))}
        </div>

        {!loading && !error && articles.length === 0 && (
          <p className="text-center text-gray-400 py-20 text-sm">
            No articles published in this section yet.
          </p>
        )}

        {hasMore && !loading && (
          <div className="mt-10 text-center">
            <Button variant="outline" onClick={loadMore}>Load more</Button>
          </div>
        )}
      </div>
    </>
  );
}
