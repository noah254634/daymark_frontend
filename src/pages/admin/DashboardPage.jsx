import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Eye,
  FileText,
  Image,
  Mail,
  MessageSquare,
  PenLine,
  PlusCircle,
  Archive,
  Users,
} from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { articleApi } from '../../features/articles/services/articleApi';
import { dashboardApi } from '../../features/dashboard/services/dashboardApi';
import Button from '../../components/ui/Button';
import { formatRelativeTime } from '../../utils/formatDate';

const EMPTY_STATS = { total: 0, published: 0, drafts: 0, inReview: 0 };

const STATUS_STYLES = {
  DRAFT: 'bg-yellow-100 text-yellow-800',
  IN_REVIEW: 'bg-blue-100 text-blue-800',
  SCHEDULED: 'bg-purple-100 text-purple-800',
  PUBLISHED: 'bg-green-100 text-green-800',
  ARCHIVED: 'bg-gray-100 text-gray-700',
};

function StatCard({ icon, label, value, detail, to }) {
  const content = (
    <div className="bg-white border border-gray-200 rounded-sm p-4 sm:p-5 flex items-start gap-3">
      <div className="p-2 bg-[var(--color-savanna)]/10 rounded-xs text-[var(--color-savanna)]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl sm:text-2xl font-bold font-serif text-[var(--color-ink)]">
          {value}
        </p>
        <p className="text-sm text-gray-600">{label}</p>
        {detail && <p className="text-xs text-gray-400 mt-0.5">{detail}</p>}
      </div>
    </div>
  );
  return to
    ? <Link to={to} className="block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-savanna)]">{content}</Link>
    : content;
}

function ArticleStatus({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.ARCHIVED}`}>
      {status?.replace('_', ' ') || 'Unknown'}
    </span>
  );
}

function formatBytes(bytes) {
  if (!bytes) return 'No stored media';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDuration(seconds = 0) {
  const totalSeconds = Math.max(0, Math.round(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${remainingSeconds}s`;
  return `${remainingSeconds}s`;
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const isSubmitter = user?.role === 'EDITOR';
  const [summary, setSummary] = useState(null);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [error, setError] = useState('');

  const applySummary = (data) => {
    const statuses = data.content.byStatus;
    setSummary(data);
    setRecentArticles(data.content.recent);
    setStats({
      total: data.content.total,
      published: statuses.PUBLISHED,
      drafts: statuses.DRAFT,
      inReview: statuses.IN_REVIEW,
    });
  };

  const refreshAdminSummary = async () => {
    const data = await dashboardApi.getSummary();
    applySummary(data);
  };

  useEffect(() => {
    let isCurrent = true;

    const loadDashboard = async () => {
      try {
        if (isAdmin) {
          const data = await dashboardApi.getSummary();
          if (isCurrent) applySummary(data);
        } else {
          const sharedParams = {
            all: true,
            sortBy: 'createdAt',
            order: 'desc',
          };
          const [all, published, drafts, inReview] = await Promise.all([
            articleApi.getManagedArticles({ ...sharedParams, limit: 5 }),
            articleApi.getManagedArticles({ ...sharedParams, status: 'PUBLISHED', limit: 1 }),
            articleApi.getManagedArticles({ ...sharedParams, status: 'DRAFT', limit: 1 }),
            articleApi.getManagedArticles({ ...sharedParams, status: 'IN_REVIEW', limit: 1 }),
          ]);

          if (!isCurrent) return;
          const articles = Array.isArray(all) ? all : all?.articles ?? [];
          setRecentArticles(articles);
          setStats({
            total: all?.meta?.total ?? articles.length,
            published: published?.meta?.total ?? 0,
            drafts: drafts?.meta?.total ?? 0,
            inReview: inReview?.meta?.total ?? 0,
          });
        }
      } catch (err) {
        if (isCurrent) {
          setError(err?.message || 'Could not load the newsroom dashboard.');
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      isCurrent = false;
    };
  }, [isAdmin, user?._id]);

  const updateReviewStatus = async (articleId, status) => {
    setActingId(articleId);
    setError('');
    try {
      await articleApi.updateStatus(articleId, status);
      await refreshAdminSummary();
    } catch (err) {
      setError(err?.message || 'Could not update the article status.');
    } finally {
      setActingId(null);
    }
  };

  const archiveArticle = async (article) => {
    if (!window.confirm(`Archive "${article.title}" and remove it from public view? It can be restored later.`)) return;

    setActingId(article._id);
    setError('');
    try {
      await articleApi.archiveArticle(article._id);
      if (isAdmin) {
        await refreshAdminSummary();
      } else {
        setRecentArticles((current) => current.filter((item) => item._id !== article._id));
      }
    } catch (err) {
      setError(err?.message || 'Could not archive the article.');
    } finally {
      setActingId(null);
    }
  };

  const content = summary?.content;
  const adminStats = summary && [
    {
      icon: <FileText size={19} />,
      label: 'Articles',
      value: loading ? '…' : summary.content.total.toLocaleString(),
      detail: `${summary.content.byStatus.PUBLISHED} published · ${summary.content.byStatus.DRAFT} drafts · ${summary.content.byStatus.IN_REVIEW} in review · ${summary.content.byStatus.SCHEDULED} scheduled · ${summary.content.byStatus.ARCHIVED} archived`,
    },
    {
      icon: <MessageSquare size={19} />,
      label: 'Awaiting moderation',
      value: loading ? '…' : summary.moderation.pending.toLocaleString(),
      detail: 'Comments pending review',
    },
    {
      icon: <Users size={19} />,
      label: 'Active staff',
      value: loading ? '…' : summary.staff.active.toLocaleString(),
      detail: `${summary.staff.total} accounts · ${summary.staff.byRole.ADMIN} admins`,
    },
    {
      icon: <Eye size={19} />,
      label: 'Lifetime pageviews',
      value: loading ? '…' : summary.content.totalViews.toLocaleString(),
      detail: `${summary.content.totalUniqueReaders.toLocaleString()} unique readers · ${formatDuration(summary.content.averageReadSeconds)} average read`,
    },
    {
      icon: <Mail size={19} />,
      label: 'Email signups',
      value: loading ? '…' : summary.newsletter.total.toLocaleString(),
      detail: `${summary.newsletter.byStatus.PENDING} pending · ${summary.newsletter.active} active · ${summary.newsletter.byStatus.UNSUBSCRIBED} unsubscribed`,
      to: '/newsroom/subscribers',
    },
    {
      icon: <Image size={19} />,
      label: 'Media assets',
      value: loading ? '…' : summary.media.total.toLocaleString(),
      detail: `${summary.media.active} active · ${formatBytes(summary.media.sizeBytes)}`,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-savanna)]">
            {isAdmin ? 'Administration' : 'Your workspace'}
          </p>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
            Newsroom dashboard
          </h1>
        </div>
        <Link
          to="/newsroom/editor"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--color-savanna)] text-white text-sm font-medium rounded-xs hover:opacity-90 transition-opacity"
        >
          <PlusCircle size={16} />
          Write an article
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xs" role="alert">
          {error}
        </div>
      )}
      {isSubmitter && location.state?.notice && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xs" role="status">
          {location.state.notice}
        </div>
      )}

      {isAdmin ? (
        <>
          <section aria-label="Newsroom overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {loading
              ? Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-sm bg-gray-100" />
              ))
              : adminStats
                ? adminStats.map((stat) => <StatCard key={stat.label} {...stat} />)
                : <p className="col-span-full text-sm text-gray-500">Newsroom metrics are unavailable.</p>}
          </section>
          <p className="mt-2 text-xs text-gray-500">
            Historical pageviews include pre-tracking article opens; unique-reader and reading-time metrics start with this update.
          </p>
        </>
      ) : (
        <section aria-label="Your article overview" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard icon={<FileText size={19} />} label={isSubmitter ? 'Your submissions' : 'Your articles'} value={loading ? '…' : stats.total} />
          <StatCard icon={<Eye size={19} />} label="Published" value={loading ? '…' : stats.published} />
          <StatCard icon={<PenLine size={19} />} label="Drafts" value={loading ? '…' : stats.drafts} />
          <StatCard icon={<MessageSquare size={19} />} label="In review" value={loading ? '…' : stats.inReview} />
        </section>
      )}

      {isAdmin && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="bg-white border border-gray-200 rounded-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-[var(--color-ink)]">Article review queue</h2>
                <p className="text-xs text-gray-500 mt-0.5">Stories submitted for editorial review</p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                {loading ? '…' : content?.byStatus.IN_REVIEW ?? 0}
              </span>
            </div>
            {loading ? (
              <div className="p-5 space-y-3">
                {[1, 2, 3].map((item) => <div key={item} className="h-10 animate-pulse rounded bg-gray-100" />)}
              </div>
            ) : content?.reviewQueue?.length ? (
              <div className="divide-y divide-gray-100">
                {content.reviewQueue.map((article) => (
                  <div key={article._id} className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link
                        to={`/newsroom/editor?id=${article._id}`}
                        className="font-medium text-sm text-[var(--color-ink)] hover:text-[var(--color-savanna)]"
                      >
                        {article.title}
                      </Link>
                      <p className="text-xs text-gray-500 mt-1">
                        {article.author?.name || 'Unknown author'} · Updated {formatRelativeTime(article.updatedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actingId === article._id}
                        onClick={() => updateReviewStatus(article._id, 'DRAFT')}
                      >
                        Return to draft
                      </Button>
                      <Button
                        size="sm"
                        variant="savanna"
                        disabled={actingId === article._id}
                        onClick={() => updateReviewStatus(article._id, 'PUBLISHED')}
                      >
                        Approve &amp; publish
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-6 text-sm text-center text-gray-500">
                {!content && error ? 'Could not load the review queue.' : 'No articles are waiting for review.'}
              </p>
            )}
          </section>

          <section className="bg-white border border-gray-200 rounded-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <h2 className="font-semibold text-[var(--color-ink)]">Most-read stories</h2>
              <p className="text-xs text-gray-500 mt-0.5">Published stories ranked by pageviews</p>
            </div>
            {loading ? (
              <div className="p-5 space-y-3">
                {[1, 2, 3].map((item) => <div key={item} className="h-8 animate-pulse rounded bg-gray-100" />)}
              </div>
            ) : content?.topViewed?.length ? (
              <ol className="divide-y divide-gray-100">
                {content.topViewed.map((article, index) => (
                  <li key={article._id} className="flex items-center gap-3 px-4 py-3">
                    <span className="w-6 text-sm font-serif font-bold text-gray-400">{index + 1}</span>
                    <Link
                      to={`/newsroom/editor?id=${article._id}`}
                      className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-savanna)]"
                    >
                      {article.title}
                    </Link>
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                      <Eye size={13} /> {(article.viewCount ?? 0).toLocaleString()}
                    </span>
                    <span className="hidden sm:inline text-xs text-gray-500">
                      {(article.uniqueReaderCount ?? 0).toLocaleString()} unique · {formatDuration(article.averageReadSeconds)}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="p-6 text-sm text-center text-gray-500">
                {!content && error ? 'Could not load most-read stories.' : 'No published stories yet.'}
              </p>
            )}
          </section>
        </div>
      )}

      {isAdmin && (
        <div className="flex flex-wrap gap-2">
          <Link to="/newsroom/moderation" className="dashboard-quick-link">
            <MessageSquare size={15} /> Moderate comments
          </Link>
          <Link to="/newsroom/media" className="dashboard-quick-link">
            <Image size={15} /> Manage media
          </Link>
          <Link to="/newsroom/users" className="dashboard-quick-link">
            <Users size={15} /> Manage staff
          </Link>
          <Link to="/newsroom/subscribers" className="dashboard-quick-link">
            <Mail size={15} /> View email signups
          </Link>
        </div>
      )}

      <section>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--color-ink)]">
              {isSubmitter ? 'My submissions' : 'Recent articles'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isSubmitter
                ? 'Track your article status. Submitted articles cannot be edited.'
                : 'Edit, review, or remove newsroom content.'}
            </p>
          </div>
          <Link to="/newsroom/editor" className="text-xs font-semibold text-[var(--color-savanna)] hover:underline">
            Create article
          </Link>
        </div>

        <div className="bg-white border border-gray-200 rounded-sm overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((item) => <div key={item} className="h-5 animate-pulse rounded bg-gray-100" />)}
            </div>
          ) : recentArticles.length === 0 ? (
            <p className="p-6 text-sm text-gray-500 text-center">
              {error ? 'Could not load recent articles.' : 'No articles yet. Start with a new story.'}
            </p>
          ) : (
            <table className="w-full min-w-[36rem] text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {isSubmitter ? 'Updated' : 'Engagement'}
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentArticles.map((article) => (
                  <tr key={article._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-[var(--color-ink)] max-w-xs truncate">
                      {article.title}
                    </td>
                    <td className="px-4 py-3"><ArticleStatus status={article.status} /></td>
                    <td className="px-4 py-3 text-gray-500">
                      {isSubmitter ? formatRelativeTime(article.updatedAt || article.createdAt) : (
                        <>
                          <span className="block">{(article.viewCount ?? 0).toLocaleString()} views</span>
                          <span className="text-xs text-gray-400">
                            {(article.uniqueReaderCount ?? 0).toLocaleString()} unique · {formatDuration(
                              article.readSessionCount
                                ? (article.totalReadSeconds ?? 0) / article.readSessionCount
                                : 0
                            )} avg
                          </span>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        {(isAdmin || (!isSubmitter || article.status === 'DRAFT')) && (
                          <Link
                            to={`/newsroom/editor?id=${article._id}`}
                            className="inline-flex items-center gap-1 text-xs text-[var(--color-savanna)] hover:underline"
                          >
                            <PenLine size={13} /> {isSubmitter ? 'Continue draft' : 'Edit'}
                          </Link>
                        )}
                        {isAdmin && article.status !== 'ARCHIVED' && (
                          <button
                            type="button"
                            disabled={actingId === article._id}
                            onClick={() => archiveArticle(article)}
                            className="inline-flex items-center gap-1 text-xs text-gray-600 hover:underline disabled:opacity-50"
                          >
                            <Archive size={13} /> Archive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
