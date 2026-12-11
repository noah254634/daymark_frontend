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
const PAGE_SIZE = 50;

export default function ModerationPage() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [acting, setActing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    commentApi.getAllComments({ status: filter, page, limit: PAGE_SIZE })
      .then((res) => {
        if (!isCurrent) return;
        const items = Array.isArray(res) ? res : res?.comments ?? [];
        setComments(items);
        setMeta(res?.meta ?? items.meta ?? null);
      })
      .catch((err) => {
        if (isCurrent) setError(err?.message || 'Could not load comments.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [filter, page]);

  const changeStatus = async (id, status) => {
    setActing(id);
    setError('');
    try {
      await commentApi.updateCommentStatus(id, status);
      const remaining = comments.filter((comment) => comment._id !== id);
      setComments(remaining);
      setMeta((current) => current
        ? { ...current, total: Math.max(0, current.total - 1) }
        : current);
      if (remaining.length === 0 && page > 1) setPage((current) => current - 1);
    } catch (err) {
      setError(err?.message || 'Could not update comment status.');
    } finally {
      setActing(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">Comment Moderation</h1>
        <p className="mt-1 text-sm text-gray-500">New reader comments require approval before appearing publicly.</p>
      </header>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['PENDING', 'APPROVED', 'REJECTED', 'SPAM'].map((s) => (
          <button
            key={s}
            onClick={() => {
              if (filter === s) return;
              setLoading(true);
              setError('');
              setPage(1);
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

      {error && (
        <p className="rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-gray-100 animate-pulse rounded-xs" />
            ))}
          </div>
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
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        On:{' '}
                        {c.article.slug ? (
                          <a
                            href={`/article/${c.article.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--color-savanna)] hover:underline"
                          >
                            {c.article.title}
                          </a>
                        ) : c.article.title || String(c.article)}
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

      {!loading && meta && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            {meta.total.toLocaleString()} {filter.toLowerCase()} comments · Page {meta.page} of {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasPrevPage}
              onClick={() => {
                setLoading(true);
                setPage((current) => Math.max(1, current - 1));
              }}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasNextPage}
              onClick={() => {
                setLoading(true);
                setPage((current) => current + 1);
              }}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
