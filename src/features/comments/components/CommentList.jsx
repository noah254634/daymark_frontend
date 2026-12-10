import { useEffect, useState } from 'react';
import { commentApi } from '../services/commentApi';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import { SkeletonText } from '../../../components/ui/Skeleton';

export default function CommentList({ articleId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    commentApi.getArticleComments(articleId)
      .then((data) => {
        if (!isCurrent) return;
        setComments(Array.isArray(data) ? data : data?.comments ?? []);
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
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 py-10 border-t border-gray-200 mt-10">
      <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink)] mb-8">
        Comments {!loading && comments.length > 0 && `(${comments.length})`}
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
    </section>
  );
}
