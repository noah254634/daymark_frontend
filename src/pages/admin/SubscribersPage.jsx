import { useEffect, useState } from 'react';
import { Mail, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { newsletterApi } from '../../features/newsletter/services/newsletterApi';
import Button from '../../components/ui/Button';
import { formatDate } from '../../utils/formatDate';
import useDebounce from '../../hooks/useDebounce';

const PAGE_SIZE = 25;

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-800',
  ACTIVE: 'bg-green-100 text-green-800',
  UNSUBSCRIBED: 'bg-gray-100 text-gray-700',
};

export default function SubscribersPage() {
  const { isAdmin } = useAuth();
  const [subscribers, setSubscribers] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;

    newsletterApi.getSubscribers({
      page,
      limit: PAGE_SIZE,
      ...(status ? { status } : {}),
      ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
    })
      .then((result) => {
        if (!isCurrent) return;
        const rows = Array.isArray(result) ? result : result?.subscribers ?? [];
        setSubscribers(rows);
        setMeta(result?.meta ?? rows.meta ?? null);
        setError('');
      })
      .catch((err) => {
        if (isCurrent) setError(err?.message || 'Could not load email signups.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [debouncedSearch, page, status]);

  const updateStatus = async (subscriber, nextStatus) => {
    setActingId(subscriber._id);
    setError('');
    try {
      await newsletterApi.updateSubscriberStatus(subscriber._id, nextStatus);
      setSubscribers((current) => current.map((item) =>
        item._id === subscriber._id
          ? {
              ...item,
              status: nextStatus,
              confirmedAt: nextStatus === 'PENDING' ? null : item.confirmedAt,
              unsubscribedAt: nextStatus === 'UNSUBSCRIBED' ? new Date().toISOString() : null,
            }
          : item
      ));
    } catch (err) {
      setError(err?.message || 'Could not update this signup.');
    } finally {
      setActingId(null);
    }
  };

  const removeSubscriber = async (subscriber) => {
    if (!window.confirm(`Permanently remove ${subscriber.email} from the signup list?`)) return;

    setActingId(subscriber._id);
    setError('');
    try {
      await newsletterApi.deleteSubscriber(subscriber._id);
      const remaining = subscribers.filter((item) => item._id !== subscriber._id);
      setSubscribers(remaining);
      setMeta((current) => current
        ? { ...current, total: Math.max(0, current.total - 1) }
        : current);
      if (remaining.length === 0 && page > 1) {
        setLoading(true);
        setPage((current) => current - 1);
      }
    } catch (err) {
      setError(err?.message || 'Could not remove this signup.');
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-savanna)]">
            Audience
          </p>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
            Email signups
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review signup addresses and status. Email delivery is not configured.
          </p>
        </div>
        <p className="text-sm text-gray-600" aria-live="polite">
          {loading ? 'Loading signups…' : `${(meta?.total ?? subscribers.length).toLocaleString()} total`}
        </p>
      </header>

      <section className="bg-white border border-gray-200 rounded-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" aria-label="Filter signups by status">
            {[
              { value: '', label: 'All' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'UNSUBSCRIBED', label: 'Unsubscribed' },
            ].map((option) => (
              <button
                key={option.value || 'all'}
                type="button"
                aria-pressed={status === option.value}
                onClick={() => {
                  if (status === option.value) return;
                  setLoading(true);
                  setError('');
                  setStatus(option.value);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                  status === option.value
                    ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                    : 'border-gray-300 text-gray-600 hover:border-gray-400'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="relative block w-full lg:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setLoading(true);
                setError('');
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search email address"
              aria-label="Search signups by email"
              className="w-full rounded-xs border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-[var(--color-savanna)] focus:outline-hidden"
            />
          </label>
        </div>

        {error && (
          <p className="m-4 rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className="space-y-3 p-5" role="status" aria-label="Loading signups">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-12 animate-pulse rounded bg-gray-100" />
            ))}
          </div>
        ) : subscribers.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">
            {error ? 'Signups could not be loaded.' : 'No signups match these filters.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Email</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Source</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Signed up</th>
                  {isAdmin && <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Controls</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {subscribers.map((subscriber) => (
                  <tr key={subscriber._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-[var(--color-ink)]">
                      <a href={`mailto:${subscriber.email}`} className="hover:text-[var(--color-savanna)] hover:underline">
                        {subscriber.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[subscriber.status] || STATUS_STYLES.PENDING}`}>
                        {subscriber.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{subscriber.source || 'Website'}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(subscriber.subscribedAt || subscriber.createdAt)}</td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <select
                            aria-label={`Set status for ${subscriber.email}`}
                            value={subscriber.status}
                            disabled={actingId === subscriber._id}
                            onChange={(event) => updateStatus(subscriber, event.target.value)}
                            className="rounded-xs border border-gray-300 px-2 py-1 text-xs disabled:opacity-50"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="ACTIVE">Active</option>
                            <option value="UNSUBSCRIBED">Unsubscribed</option>
                          </select>
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            disabled={actingId === subscriber._id}
                            onClick={() => removeSubscriber(subscriber)}
                            aria-label={`Remove ${subscriber.email}`}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500">
              Page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!meta.hasPrevPage}
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setPage((current) => Math.max(1, current - 1));
                }}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!meta.hasNextPage}
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setPage((current) => current + 1);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      <div className="flex items-start gap-2 text-xs text-gray-500">
        <Mail size={15} className="mt-0.5 shrink-0" />
        <p>
          Status changes manage the signup record only; they do not send or confirm emails.
          Editors can review the list. Only admins can change status or remove records.
        </p>
      </div>
    </div>
  );
}
