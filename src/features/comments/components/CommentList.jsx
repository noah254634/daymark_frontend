import { useEffect, useState } from 'react';
import { commentApi } from '../services/commentApi';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import { SkeletonText } from '../../../components/ui/Skeleton';
import Button from '../../../components/ui/Button';

export default function CommentList({ articleId }) {
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [loadMoreError, setLoadMoreError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    commentApi.getArticleComments(articleId, { page: 1, limit: 10 })
      .then((data) => {
        if (!isCurrent) return;
        const items = Array.isArray(data) ? data : data?.comments ?? [];
        setComments(items);
        setTotal(data?.meta?.total ?? items.meta?.total ?? items.length);
        setError('');
      })
      .catch(() => {
        if (isCurrent) setError('Could not load comments.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [articleId]);

  const handleNewComment = (comment) => {
    if (comment.status !== 'APPROVED') return;

    if (comment.parentComment) {
      setComments((prev) =>
        prev.map((c) =>
          c._id === comment.parentComment
            ? { ...c, replies: [...(c.replies || []), comment] }
            : c
        )
      );
    } else {
      setComments((prev) => [comment, ...prev]);
      setTotal((prev) => prev + 1);
    }
  };

  const loadOlderComments = async () => {
    setLoadingMore(true);
    setLoadMoreError('');
    const nextPage = page + 1;
    try {
      const data = await commentApi.getArticleComments(articleId, {
        page: nextPage,
        limit: 10,
      });
      const items = Array.isArray(data) ? data : data?.comments ?? [];
      setComments((current) => {
        const currentIds = new Set(current.map((comment) => comment._id));
        return [...current, ...items.filter((comment) => !currentIds.has(comment._id))];
      });
      setPage(nextPage);
      setTotal((current) => data?.meta?.total ?? items.meta?.total ?? current);
    } catch (err) {
      setLoadMoreError(err?.message || 'Could not load more comments.');
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 py-10 border-t border-gray-200 mt-10">
      <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)] mb-8">
        Comments {!loading && `(${total})`}
      </h2>

      {/* New comment form */}
      <div className="mb-10">
        <CommentForm articleId={articleId} onSuccess={handleNewComment} />
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse shrink-0" />
              <SkeletonText lines={3} className="flex-1" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {/* Empty */}
      {!loading && !error && comments.length === 0 && (
        <p className="text-sm text-gray-400 italic">
          No comments yet. Be the first to share your thoughts.
        </p>
      )}

      {/* Comment thread */}
      {!loading && !error && comments.length > 0 && (
        <div className="space-y-8">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              articleId={articleId}
              onReplyPosted={handleNewComment}
            />
          ))}
        </div>
      )}

      {!loading && comments.length < total && (
        <div className="mt-8 text-center">
          {loadMoreError && (
            <p className="mb-3 text-sm text-red-600" role="alert">{loadMoreError}</p>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={loadingMore}
            onClick={loadOlderComments}
          >
            {loadingMore ? 'Loading…' : 'Load older comments'}
          </Button>
        </div>
      )}
    </section>
  );
}
