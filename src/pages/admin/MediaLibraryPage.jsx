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
  const [showUploader, setShowUploader] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchMedia = async (p = 1) => {
    setLoading(true);
    try {
      const res = await getMediaList({ page: p, limit: 30, isActive: true });
      const items = Array.isArray(res) ? res : res?.media ?? [];
      setMedia((prev) => (p === 1 ? items : [...prev, ...items]));
      setHasMore(items.length === 30);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMedia(1); }, []);

  const handleUploaded = (item) => {
    setMedia((prev) => [item, ...prev]);
    setShowUploader(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this media file? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await deleteMedia(id);
      setMedia((prev) => prev.filter((m) => m._id !== id));
    } catch {
      alert('Could not delete file. It may be in use.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">Media Library</h1>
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
                    onClick={() => handleDelete(item._id)}
                    disabled={deleting === item._id}
                    aria-label="Delete"
                    className="text-white/80 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
      </div>

      {!loading && media.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-16">
          No media files yet. Upload your first image above.
        </p>
      )}

      {hasMore && !loading && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => { const next = page + 1; setPage(next); fetchMedia(next); }}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}
