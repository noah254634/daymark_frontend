import { useEffect, useState } from 'react';
import { commentApi } from '../../features/comments/services/commentApi';
import { formatRelativeTime } from '../../utils/formatDate';
import Button from '../../components/ui/Button';

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  SPAM: 'bg-gray-200 text-gray-500',
};

export default function ModerationPage() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('APPROVED');
  const [acting, setActing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    commentApi.getAllComments({ status: filter, limit: 50 })
      .then((res) => {
        if (isCurrent) setComments(Array.isArray(res) ? res : res?.comments ?? []);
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
  }, [filter]);

  const changeStatus = async (id, status) => {
    setActing(id);
    try {
      await commentApi.updateCommentStatus(id, status);
      setComments((prev) => prev.filter((c) => c._id !== id));
    } catch {
      alert('Could not update comment status.');
    } finally {
      setActing(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">Comment Moderation</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['PENDING', 'APPROVED', 'REJECTED', 'SPAM'].map((s) => (
          <button
            key={s}
            onClick={() => {
              if (filter === s) return;
              setLoading(true);
              setError('');
              setFilter(s);
            }}
            className={[
              'px-4 py-1.5 text-xs font-medium rounded-full border transition-colors',
              filter === s
                ? 'bg-[var(--color-ink)] text-white border-[var(--color-ink)]'
                : 'border-gray-300 text-gray-500 hover:border-gray-400',
            ].join(' ')}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-gray-100 animate-pulse rounded-xs" />
            ))}
          </div>
        ) : error ? (
          <p className="p-8 text-sm text-center text-red-600" role="alert">{error}</p>
        ) : comments.length === 0 ? (
          <p className="p-8 text-sm text-center text-gray-400">
            No {filter.toLowerCase()} comments.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {comments.map((c) => {
              const author = c.user
                ? c.user.name || 'Daymark reader'
                : c.guestName || 'Anonymous';

              return (
                <div key={c._id} className="p-4 flex gap-4 items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-semibold text-[var(--color-ink)]">{author}</span>
                      {c.guestEmail && (
                        <span className="text-xs text-gray-400">{c.guestEmail}</span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[c.status]}`}>
                        {c.status}
                      </span>
                      <span className="text-xs text-gray-400">{formatRelativeTime(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">{c.body}</p>
                    {c.article && (
                      <p className="text-xs text-gray-400 mt-1 truncate">
                        On: {c.article?.title ?? c.article}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {c.status !== 'APPROVED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={acting === c._id}
                        onClick={() => changeStatus(c._id, 'APPROVED')}
                      >
                        Approve
                      </Button>
                    )}
                    {c.status !== 'REJECTED' && (
                      <Button
                        size="sm"
                        variant={c.status === 'APPROVED' ? 'danger' : 'ghost'}
                        disabled={acting === c._id}
                        onClick={() => changeStatus(c._id, 'REJECTED')}
                      >
                        {c.status === 'APPROVED' ? 'Remove' : 'Reject'}
                      </Button>
                    )}
                    {c.status !== 'SPAM' && (
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={acting === c._id}
                        onClick={() => changeStatus(c._id, 'SPAM')}
                      >
                        Spam
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
