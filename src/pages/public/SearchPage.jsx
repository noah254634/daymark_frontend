import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getArticles } from '../../features/articles/services/articleApi';
import ArticleCard from '../../features/articles/components/ArticleCard';
import { ArticleCardSkeleton } from '../../components/ui/Skeleton';
import useDebounce from '../../hooks/useDebounce';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const debouncedQuery = useDebounce(query, 350);

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setArticles([]);
      setTotal(0);
      return;
    }

    setLoading(true);
    getArticles({ search: debouncedQuery, limit: 20, status: 'PUBLISHED' })
      .then((res) => {
        const items = Array.isArray(res) ? res : res?.articles ?? [];
        setArticles(items);
        setTotal(res?.meta?.total ?? items.length);
      })
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const handleInput = (e) => {
    const val = e.target.value;
    if (val) setSearchParams({ q: val });
    else setSearchParams({});
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Search bar */}
      <div className="relative max-w-2xl mb-10">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="search"
          value={query}
          onChange={handleInput}
          placeholder="Search Daymark News…"
          autoFocus
          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-sm text-[var(--color-ink)] focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] focus:border-transparent text-base"
        />
      </div>

      {/* Results summary */}
      {debouncedQuery && !loading && (
        <p className="text-sm text-gray-500 mb-6">
          {total > 0
            ? `${total} result${total !== 1 ? 's' : ''} for "${debouncedQuery}"`
            : `No results found for "${debouncedQuery}"`}
        </p>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <ArticleCardSkeleton key={i} />)
          : articles.map((article) => (
              <ArticleCard key={article._id} article={article} layout="vertical" />
            ))}
      </div>

      {/* Empty — no search yet */}
      {!debouncedQuery && !loading && (
        <div className="text-center py-24 text-gray-400">
          <Search size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-base">Start typing to search all Daymark stories</p>
        </div>
      )}
    </div>
  );
}
