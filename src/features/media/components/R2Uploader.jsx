import { useCallback, useState } from 'react';
import { uploadFile } from '../services/mediaApi';
import { UploadCloud, CheckCircle, AlertCircle, X } from 'lucide-react';

/**
 * Drag-and-drop / click-to-upload component.
 * Calls `onUploaded(mediaRecord)` with the confirmed Media document.
 */
export default function R2Uploader({
  onUploaded,
  onUploadStateChange,
  accept = 'image/*',
  maxSizeMB = 20,
  label = 'Upload image',
}) {
  const [state, setState] = useState('idle'); // idle | uploading | success | error
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const reset = () => {
    setState('idle');
    setProgress(0);
    setErrorMsg('');
    setPreview(null);
  };

  const processFile = useCallback(
    async (file) => {
      if (!file) return;
      if (file.size > maxSizeMB * 1024 * 1024) {
        setErrorMsg(`File exceeds ${maxSizeMB} MB limit.`);
        setState('error');
        return;
      }

      // Show preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target.result);
        reader.readAsDataURL(file);
      }

      setState('uploading');
      setProgress(0);
      onUploadStateChange?.(true);

      try {
        const media = await uploadFile(file, (pct) => setProgress(pct));
        setState('success');
        onUploaded?.(media);
      } catch (err) {
        setErrorMsg(err?.response?.data?.message || err?.message || 'Upload failed. Please try again.');
        setState('error');
      } finally {
        onUploadStateChange?.(false);
      }
    },
    [maxSizeMB, onUploaded, onUploadStateChange]
  );

  const handleInputChange = (e) => {
    processFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="w-full">
      {state === 'idle' || state === 'error' ? (
        <>
          <label
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={[
              'flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xs cursor-pointer',
              'p-8 text-center transition-colors duration-150',
              isDragOver
                ? 'border-[var(--color-savanna)] bg-orange-50'
                : 'border-gray-300 bg-gray-50 hover:border-[var(--color-savanna)] hover:bg-orange-50/40',
            ].join(' ')}
          >
            <UploadCloud size={36} className="text-gray-400 mb-3" />
            <p className="text-sm font-medium text-gray-600">{label}</p>
            <p className="text-xs text-gray-400 mt-1">
              Drag & drop or <span className="text-[var(--color-savanna)] underline">browse</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">Max {maxSizeMB} MB</p>
            <input
              type="file"
              accept={accept}
              onChange={handleInputChange}
              className="sr-only"
            />
          </label>

          {state === 'error' && (
            <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
              <AlertCircle size={14} />
              {errorMsg}
            </div>
          )}
        </>
      ) : state === 'uploading' ? (
        <div className="p-6 border border-gray-200 rounded-xs bg-gray-50">
          {preview && (
            <img src={preview} alt="preview" className="w-24 h-24 object-cover rounded-xs mb-4" />
          )}
          <p className="text-sm font-medium text-[var(--color-ink)] mb-2">Uploading…</p>
          <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-1.5 bg-[var(--color-savanna)] transition-all duration-200 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1 text-right">{progress}%</p>
        </div>
      ) : (
        // success
        <div className="p-6 border border-green-200 rounded-xs bg-green-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {preview && (
              <img src={preview} alt="uploaded" className="w-12 h-12 object-cover rounded-xs" />
            )}
            <span className="flex items-center gap-2 text-sm font-medium text-green-700">
              <CheckCircle size={16} />
              Upload successful
            </span>
          </div>
          <button onClick={reset} aria-label="Upload another" className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
