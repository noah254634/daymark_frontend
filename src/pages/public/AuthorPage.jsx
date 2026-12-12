import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getAuthorByIdOrSlug, getAuthorArticles } from '../../features/authors/services/authorApi';
import ArticleCard from '../../features/articles/components/ArticleCard';
import Avatar from '../../components/ui/Avatar';
import { ArticleCardSkeleton } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';
import { Globe, ExternalLink, Link2 } from 'lucide-react';
import SEOHead from '../../components/SEOHead';
import NotFoundPage from './NotFoundPage';

export default function AuthorPage() {
  const { slug } = useParams();
  const location = useLocation();

  const [author, setAuthor] = useState(null);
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
      getAuthorByIdOrSlug(slug),
      getAuthorArticles(slug, { page: 1, limit: 9 }),
    ])
      .then(([auth, art]) => {
        if (!isCurrent) return;
        setAuthor(auth);
        const items = Array.isArray(art) ? art : art?.articles ?? [];
        setArticles(items);
        setHasMore(items.length === 9);
        setPage(1);
      })
      .catch((err) => {
        if (!isCurrent) return;
        setAuthor(null);
        setArticles([]);
        setHasMore(false);
        if (err?.status === 404) setNotFound(true);
        else setError(err?.message || 'Could not load this author. Please try again.');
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
      const art = await getAuthorArticles(slug, { page: next, limit: 9 });
      const items = Array.isArray(art) ? art : art?.articles ?? [];
      setArticles((prev) => [...prev, ...items]);
      setHasMore(items.length === 9);
      setPage(next);
      setError('');
    } catch (err) {
      setError(err?.message || 'Could not load more stories. Please try again.');
    }
  };

  return (
    <>
      {!loading && author && (
        <SEOHead
          title={`${author.name} | Daymark`}
          description={author.biography || `Read reporting and analysis by ${author.name} on Daymark.`}
          url={`${window.location.origin}${location.pathname}`}
          image={author.profileImage?.publicUrl}
          imageAlt={author.profileImage?.altText || author.name}
          type="profile"
          structuredData={{
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            mainEntity: {
              '@type': 'Person',
              name: author.name,
              description: author.biography,
              url: `${window.location.origin}${location.pathname}`,
            },
          }}
        />
      )}
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Author profile */}
        {loading ? (
          <div className="flex gap-6 mb-10 pb-10 border-b border-gray-200">
            <div className="w-24 h-24 rounded-full bg-gray-200 animate-pulse shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-6 w-48 bg-gray-200 animate-pulse rounded-xs" />
              <div className="h-4 w-full bg-gray-200 animate-pulse rounded-xs" />
              <div className="h-4 w-3/4 bg-gray-200 animate-pulse rounded-xs" />
            </div>
          </div>
        ) : author ? (
          <div className="flex flex-col sm:flex-row gap-6 mb-10 pb-10 border-b border-gray-200">
            <Avatar
              src={author.profileImage?.publicUrl}
              name={author.name}
              size="xl"
            />
            <div>
              <h1 className="font-serif text-3xl font-bold text-[var(--color-ink)]">
                {author.name}
              </h1>
              {author.biography && (
                <p className="mt-2 text-gray-600 max-w-2xl leading-relaxed">{author.biography}</p>
              )}
              {/* Social links */}
              <div className="flex items-center gap-4 mt-4">
                {author.socialLinks?.website && (
                  <a href={author.socialLinks.website} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[var(--color-savanna)]">
                    <Globe size={18} />
                  </a>
                )}
                {author.socialLinks?.x && (
                  <a href={`https://x.com/${author.socialLinks.x}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[var(--color-savanna)]">
                    <ExternalLink size={18} />
                  </a>
                )}
                {author.socialLinks?.linkedin && (
                  <a href={author.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[var(--color-savanna)]">
                    <Link2 size={18} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {error && (
          <p className="mb-6 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        {/* Articles grid */}
        {!error && (
          <h2 className="font-serif text-xl font-semibold text-[var(--color-ink)] mb-6">
            Stories by {author?.name ?? 'this author'}
          </h2>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <ArticleCardSkeleton key={i} />)
            : articles.map((article) => (
              <ArticleCard key={article._id} article={article} layout="vertical" />
            ))}
        </div>

        {!loading && !error && articles.length === 0 && (
          <p className="text-center text-gray-400 py-16 text-sm">No published articles yet.</p>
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
