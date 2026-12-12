import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getArticles } from '../../features/articles/services/articleApi';
import ArticleCard from '../../features/articles/components/ArticleCard';
import { ArticleCardSkeleton } from '../../components/ui/Skeleton';
import useDebounce from '../../hooks/useDebounce';
import { Search } from 'lucide-react';
import SEOHead from '../../components/SEOHead';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const tag = searchParams.get('tag')?.trim() ?? '';
  const debouncedQuery = useDebounce(query, 350);

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    const searchText = debouncedQuery.trim();
    if (!searchText && !tag) {
      setArticles([]);
      setTotal(0);
      setError('');
      setLoading(false);
      return () => {
        isCurrent = false;
      };
    }

    setLoading(true);
    setError('');
    getArticles({
      ...(searchText ? { search: searchText } : {}),
      ...(tag ? { tag } : {}),
      limit: 20,
    })
      .then((res) => {
        if (!isCurrent) return;
        const items = Array.isArray(res) ? res : res?.articles ?? [];
        setArticles(items);
        setTotal(res?.meta?.total ?? items.length);
      })
      .catch((err) => {
        if (!isCurrent) return;
        setArticles([]);
        setTotal(0);
        setError(err?.message || 'Search is temporarily unavailable. Please try again.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery, tag]);

  const handleInput = (e) => {
    const val = e.target.value;
    setSearchParams({
      ...(tag ? { tag } : {}),
      ...(val ? { q: val } : {}),
    });
  };

  const resultContext = [
    debouncedQuery.trim() ? `"${debouncedQuery.trim()}"` : '',
    tag ? `#${tag}` : '',
  ].filter(Boolean).join(' and ');

  return (
    <>
      <SEOHead
        title="Search Daymark"
        description="Search Daymark's latest reporting and analysis."
        url={`${window.location.origin}${window.location.pathname}`}
        robots="noindex,follow"
      />
      <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-savanna)]">
          Archive &amp; Topics
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[var(--color-ink)]">
          Search Daymark
        </h1>
      </div>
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

      {error && (
        <p className="text-sm text-red-700 mb-6" role="alert">
          {error}
        </p>
      )}

      {/* Results summary */}
      {resultContext && !loading && !error && (
        <p className="text-sm text-gray-500 mb-6">
          {total > 0
            ? `${total} result${total !== 1 ? 's' : ''} for ${resultContext}`
            : `No results found for ${resultContext}`}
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

      {/* Empty — no search or tag filter yet */}
      {!debouncedQuery && !tag && !loading && (
        <div className="text-center py-24 text-gray-400">
          <Search size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-base">Start typing to search all Daymark stories</p>
        </div>
      )}
      </div>
    </>
  );
}
