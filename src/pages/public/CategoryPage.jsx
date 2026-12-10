import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCategoryByIdOrSlug, getCategoryArticles } from '../../features/categories/services/categoryApi';
import ArticleCard from '../../features/articles/components/ArticleCard';
import { ArticleCardSkeleton } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';

export default function CategoryPage() {
  const { slug } = useParams();

  const [category, setCategory] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    Promise.all([
      getCategoryByIdOrSlug(slug),
      getCategoryArticles(slug, { page: 1, limit: 12 }),
    ])
      .then(([cat, art]) => {
        setCategory(cat);
        const items = Array.isArray(art) ? art : art?.articles ?? [];
        setArticles(items);
        setHasMore(items.length === 12);
        setPage(1);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const loadMore = async () => {
    const next = page + 1;
    const art = await getCategoryArticles(slug, { page: next, limit: 12 });
    const items = Array.isArray(art) ? art : art?.articles ?? [];
    setArticles((prev) => [...prev, ...items]);
    setHasMore(items.length === 12);
    setPage(next);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Category header */}
      <div className="mb-8 pb-6 border-b border-gray-200">
        {loading && !category ? (
          <div className="h-8 w-48 bg-gray-200 animate-pulse rounded-xs" />
        ) : (
          <>
            <h1 className="font-serif text-3xl font-bold text-[var(--color-ink)]">
              {category?.name}
            </h1>
            {category?.description && (
              <p className="mt-2 text-gray-500 max-w-2xl">{category.description}</p>
            )}
          </>
        )}
      </div>

      {/* Article grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <ArticleCardSkeleton key={i} />)
          : articles.map((article) => (
              <ArticleCard key={article._id} article={article} layout="vertical" />
            ))}
      </div>

      {!loading && articles.length === 0 && (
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
  );
}
