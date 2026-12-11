import { useEffect, useState } from 'react';
import { getMediaList, deleteMedia } from '../../features/media/services/mediaApi';
import R2Uploader from '../../features/media/components/R2Uploader';
import { SkeletonBlock } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';
import { Trash2, Upload } from 'lucide-react';

export default function MediaLibraryPage() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [showUploader, setShowUploader] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const fetchMedia = async (p = 1) => {
    try {
      const res = await getMediaList({ page: p, limit: 30, isActive: true });
      const items = Array.isArray(res) ? res : res?.media ?? [];
      setError('');
      setMedia((prev) => (p === 1 ? items : [...prev, ...items]));
      setTotal(res?.meta?.total ?? items.meta?.total ?? items.length);
      setHasMore(res?.meta?.hasNextPage ?? items.meta?.hasNextPage ?? items.length === 30);
      setPage(p);
    } catch (err) {
      setError(err?.message || 'Could not load media files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isCurrent = true;
    getMediaList({ page: 1, limit: 30, isActive: true })
      .then((res) => {
        if (!isCurrent) return;
        const items = Array.isArray(res) ? res : res?.media ?? [];
        setError('');
        setMedia(items);
        setTotal(res?.meta?.total ?? items.meta?.total ?? items.length);
        setHasMore(res?.meta?.hasNextPage ?? items.meta?.hasNextPage ?? items.length === 30);
      })
      .catch((err) => {
        if (isCurrent) setError(err?.message || 'Could not load media files.');
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const handleUploaded = (item) => {
    setMedia((prev) => [item, ...prev]);
    setTotal((current) => current + 1);
    setShowUploader(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this media file? This cannot be undone.')) return;
    setDeleting(id);
    setDeleteError('');
    try {
      await deleteMedia(id);
      setMedia((prev) => prev.filter((m) => m._id !== id));
      setTotal((current) => Math.max(0, current - 1));
    } catch (err) {
      setDeleteError(err?.message || 'Could not delete this file. It may be in use.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">Media Library</h1>
          <p className="mt-1 text-sm text-gray-500">{total.toLocaleString()} active media assets</p>
        </div>
        <Button variant="savanna" onClick={() => setShowUploader((p) => !p)} className="shrink-0">
          <Upload size={15} className="mr-1.5" />
          Upload
        </Button>
      </div>

      {showUploader && (
        <div className="bg-white border border-gray-200 rounded-sm p-6">
          <R2Uploader onUploaded={handleUploaded} />
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <span>{error}</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setLoading(true);
              setError('');
              fetchMedia(1);
            }}
          >
            Retry
          </Button>
        </div>
      )}
      {deleteError && (
        <p className="rounded-xs border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {deleteError}
        </p>
      )}

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {loading && page === 1
          ? Array.from({ length: 12 }).map((_, i) => (
              <SkeletonBlock key={i} className="aspect-square rounded-xs" />
            ))
          : media.map((item) => (
              <div key={item._id} className="relative group aspect-square rounded-xs overflow-hidden border border-gray-200 bg-gray-50">
                {item.mediaType === 'IMAGE' ? (
                  <img
                    src={item.publicUrl}
                    alt={item.altText || item.originalName}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 p-2 text-center">
                    {item.originalName}
                  </div>
                )}

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2">
                  <span className="text-white text-xs truncate max-w-[70%]">
                    {item.originalName}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    disabled={deleting === item._id}
                    aria-label={`Delete ${item.originalName}`}
                    className="text-white/80 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
      </div>

      {!loading && media.length === 0 && !error && (
        <p className="text-sm text-gray-400 text-center py-16">
          No media files yet. Upload your first image above.
        </p>
      )}

      {hasMore && !loading && !error && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => {
              setLoading(true);
              setError('');
              fetchMedia(page + 1);
            }}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}
