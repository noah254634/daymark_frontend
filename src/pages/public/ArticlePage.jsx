import { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams, Navigate } from 'react-router-dom';
import { getArticleByIdOrSlug } from '../../features/articles/services/articleApi';
import ArticleReader from '../../features/articles/components/ArticleReader';
import { ArticleEngagementTracker } from '../../features/articles/hooks/useArticleEngagement';
import CommentList from '../../features/comments/components/CommentList';
import NewsletterBox from '../../features/newsletter/components/NewsletterBox';
import { HeroSkeleton } from '../../components/ui/Skeleton';

export default function ArticlePage() {
  const { slug } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(null);
  const loading = result?.slug !== slug;
  const article = loading ? null : result.article;
  const notFound = !loading && result.notFound;
  const error = !loading ? result.error : '';

  const handleEngagementMetrics = useCallback((articleId, metrics) => {
    if (!metrics?.counted) return;
    setResult((current) => {
      if (current?.article?._id !== articleId) return current;
      const viewCount = metrics.viewCount ?? current.article.viewCount;
      if (viewCount === current.article.viewCount) return current;
      return {
        ...current,
        article: { ...current.article, viewCount },
      };
    });
  }, []);

  useEffect(() => {
    if (!slug) return;
    let isCurrent = true;

    getArticleByIdOrSlug(slug)
      .then((data) => {
        if (isCurrent) setResult({ slug, article: data, notFound: false, error: '' });
      })
      .catch((err) => {
        if (!isCurrent) return;
        const missing = err?.response?.status === 404 || err?.message === 'Article not found';
        setResult({
          slug,
          article: null,
          notFound: missing,
          error: missing ? '' : err?.message || 'Could not load this article.',
        });
      })
    return () => {
      isCurrent = false;
    };
  }, [slug]);

  if (notFound) return <Navigate to="/" replace />;

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <HeroSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xs" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!article) return null;

  return (
    <>
      <ArticleEngagementTracker
        key={`${article._id}:${location.key}`}
        articleId={article._id}
        onMetrics={handleEngagementMetrics}
      />
      <ArticleReader article={article} />

      {/* Mid-article newsletter box */}
      <div className="max-w-3xl mx-auto px-4">
        <NewsletterBox />
      </div>

      {/* Comments */}
      <CommentList key={article._id} articleId={article._id} />
    </>
  );
}
