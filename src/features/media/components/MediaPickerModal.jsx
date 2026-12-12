import { useEffect, useState } from 'react';
import Modal from '../../../components/ui/Modal';
import { getMediaList } from '../services/mediaApi';
import { SkeletonBlock } from '../../../components/ui/Skeleton';
import Button from '../../../components/ui/Button';
import R2Uploader from './R2Uploader';
import { Check } from 'lucide-react';

/**
 * Modal for browsing and selecting existing media from the library.
 * Also supports uploading new files inline.
 * @param {boolean} isOpen
 * @param {function} onClose
 * @param {function} onSelect - called with selected media record
 */
export default function MediaPickerModal({ isOpen, onClose, onSelect, onUploadStateChange }) {
  const [tab, setTab] = useState('library'); // 'library' | 'upload'
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchMedia = async (p = 1) => {
    setLoading(true);
    try {
      const res = await getMediaList({ page: p, limit: 24, mediaType: 'IMAGE', isActive: true });
      const items = Array.isArray(res) ? res : res?.media ?? [];
      setMedia((prev) => (p === 1 ? items : [...prev, ...items]));
      setHasMore(items.length === 24);
    } catch {
      // silent — show empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && tab === 'library') {
      setPage(1);
      fetchMedia(1);
    }
  }, [isOpen, tab]);

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected);
      onClose();
      setSelected(null);
    }
  };

  const handleUploaded = (mediaRecord) => {
    setMedia((prev) => [mediaRecord, ...prev]);
    setSelected(mediaRecord);
    setTab('library');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Media Library" size="xl">
      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200 -mt-2">
        {['library', 'upload'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={[
              'pb-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors',
              tab === t
                ? 'border-[var(--color-savanna)] text-[var(--color-savanna)]'
                : 'border-transparent text-gray-500 hover:text-[var(--color-ink)]',
            ].join(' ')}
          >
            {t === 'library' ? 'Media Library' : 'Upload New'}
          </button>
        ))}
      </div>

      {tab === 'upload' ? (
        <R2Uploader
          onUploaded={handleUploaded}
          onUploadStateChange={onUploadStateChange}
        />
      ) : (
        <>
          {/* Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-[420px] overflow-y-auto pr-1">
            {loading && page === 1
              ? Array.from({ length: 12 }).map((_, i) => (
                  <SkeletonBlock key={i} className="aspect-square rounded-xs" />
                ))
              : media.map((item) => (
                  <button
                    key={item._id}
                    onClick={() => setSelected(item)}
                    title={item.originalName}
                    className={[
                      'relative aspect-square rounded-xs overflow-hidden border-2 transition-all',
                      selected?._id === item._id
                        ? 'border-[var(--color-savanna)]'
                        : 'border-transparent hover:border-gray-300',
                    ].join(' ')}
                  >
                    <img
                      src={item.publicUrl}
                      alt={item.altText || item.originalName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {selected?._id === item._id && (
                      <div className="absolute inset-0 bg-[var(--color-savanna)]/20 flex items-center justify-center">
                        <Check size={20} className="text-white drop-shadow" />
                      </div>
                    )}
                  </button>
                ))}
          </div>

          {/* Load more */}
          {hasMore && !loading && (
            <div className="mt-4 text-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => { const next = page + 1; setPage(next); fetchMedia(next); }}
              >
                Load more
              </Button>
            </div>
          )}

          {!loading && media.length === 0 && (
            <p className="text-sm text-center text-gray-400 py-10">
              No media found. Switch to the Upload tab to add images.
            </p>
          )}
        </>
      )}

      {/* Footer */}
      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button
          variant="savanna"
          disabled={!selected}
          onClick={handleConfirm}
        >
          Use selected image
        </Button>
      </div>
    </Modal>
  );
}
