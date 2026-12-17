import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import {
  createArticle,
  updateArticle,
  getManagedArticleByIdOrSlug,
} from '../../features/articles/services/articleApi';
import { getCategories } from '../../features/categories/services/categoryApi';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import R2Uploader from '../../features/media/components/R2Uploader';
import MediaPickerModal from '../../features/media/components/MediaPickerModal';
import MarkdownContent from '../../features/articles/components/MarkdownContent';
import { Image, Save, Send } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: '',
  tags: '',
  seoMetaTitle: '',
  seoMetaDescription: '',
  seoKeywords: '',
  isFeatured: false,
  isBreaking: false,
};
const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;

export default function EditorPage() {
  const { user, isAdmin } = useAuth();
  const isSubmitter = user?.role === 'EDITOR';
  const [searchParams] = useSearchParams();
  const articleId = searchParams.get('id');
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [contentView, setContentView] = useState('write');
  const [articleMetadata, setArticleMetadata] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const editExpiresAt = articleMetadata?.publishedAt
    ? Date.parse(articleMetadata.publishedAt) + EDIT_WINDOW_MS
    : null;
  const hasBeenPublished = articleMetadata?.status === 'PUBLISHED' || Boolean(articleMetadata?.publishedAt);
  const editWindowExpired = !isAdmin && hasBeenPublished && (
    !Number.isFinite(editExpiresAt) || currentTime >= editExpiresAt
  );

  useEffect(() => {
    if (!Number.isFinite(editExpiresAt) || !currentTime || editExpiresAt <= currentTime) {
      return undefined;
    }
    const timeout = window.setTimeout(
      () => setCurrentTime(Date.now()),
      editExpiresAt - currentTime
    );
    return () => window.clearTimeout(timeout);
  }, [currentTime, editExpiresAt]);

  // Load categories
  useEffect(() => {
    setCategoriesLoading(true);
    setCategoriesError('');
    getCategories({ isActive: true, limit: 100 })
      .then((res) => {
        const items = Array.isArray(res) ? res : res?.categories ?? [];
        setCategories(items);
      })
      .catch((err) => {
        setCategories([]);
        setCategoriesError(err?.message || 'Could not load categories.');
      })
      .finally(() => setCategoriesLoading(false));
  }, []);

  // Load article if editing
  useEffect(() => {
    if (!articleId) return;
    setLoading(true);
    getManagedArticleByIdOrSlug(articleId)
      .then((a) => {
        setArticleMetadata({ status: a.status, publishedAt: a.publishedAt });
        setCurrentTime(Date.now());
        setForm({
          title: a.title ?? '',
          slug: a.slug ?? '',
          excerpt: a.excerpt ?? '',
          content: typeof a.content === 'string' ? a.content : JSON.stringify(a.content, null, 2),
          category: a.category?._id ?? a.category ?? '',
          tags: (a.tags ?? []).map((t) => t.name ?? t).join(', '),
          seoMetaTitle: a.seo?.metaTitle ?? '',
          seoMetaDescription: a.seo?.metaDescription ?? '',
          seoKeywords: (a.seo?.keywords ?? []).join(', '),
          isFeatured: a.isFeatured ?? false,
          isBreaking: a.isBreaking ?? false,
        });
        if (a.featuredImage) setFeaturedImage(a.featuredImage);
      })
      .catch((err) => {
        setServerError(err?.message || 'Could not load this article.');
      })
      .finally(() => setLoading(false));
  }, [articleId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
    setServerError('');
    setSaveMessage('');
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    else if (form.title.trim().length < 5) errs.title = 'Title must be at least 5 characters.';
    if (!form.excerpt.trim()) errs.excerpt = 'Excerpt is required.';
    if (!form.content.trim()) errs.content = 'Content is required.';
    if (!form.category) errs.category = 'Category is required.';
    if (form.seoMetaTitle.trim().length > 70) errs.seoMetaTitle = 'SEO title cannot exceed 70 characters.';
    if (form.seoMetaDescription.trim().length > 170) errs.seoMetaDescription = 'SEO description cannot exceed 170 characters.';
    if (featuredImage && !featuredImage._id) errs.featuredImage = 'Wait for the image upload to finish before saving.';
    return errs;
  };

  const buildPayload = (status) => {
    const parsedTags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedKeywords = form.seoKeywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    return {
      title: form.title.trim(),
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      excerpt: form.excerpt.trim(),
      content: form.content,
      category: form.category,
      tags: parsedTags,
      ...(!isSubmitter && {
        isFeatured: form.isFeatured,
        isBreaking: form.isBreaking,
        seo: {
          metaTitle: form.seoMetaTitle.trim(),
          metaDescription: form.seoMetaDescription.trim(),
          keywords: parsedKeywords,
        },
      }),
      featuredImage: featuredImage?._id ?? null,
      status,
    };
  };

  const save = async (status = 'DRAFT') => {
    if (imageUploading) {
      setServerError('Please wait for the featured image upload to finish.');
      return;
    }
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    setServerError('');
    setSaveMessage('');
    try {
      const payload = buildPayload(status);
      let saved;
      if (articleId) {
        saved = await updateArticle(articleId, payload);
      } else {
        saved = await createArticle(payload);
      }
      const savedId = saved._id ?? saved.id;
      const finalStatus = saved.status ?? status;
      setSaveMessage(
        finalStatus === 'PUBLISHED'
          ? 'Article published.'
          : finalStatus === 'IN_REVIEW'
            ? 'Article submitted for admin review.'
            : 'Draft saved.'
      );
      if (isSubmitter && finalStatus === 'IN_REVIEW') {
        navigate('/newsroom', {
          replace: true,
          state: { notice: 'Your article was submitted for review. You can track its status from this page.' },
        });
      } else if (!articleId && savedId) {
        navigate(`/newsroom/editor?id=${savedId}`, { replace: true });
      }
    } catch (err) {
      setServerError(err?.message || 'Could not save article.');
    } finally {
      setSaving(false);
    }
  };

  const submitArticle = async () => {
    await save(isAdmin ? 'PUBLISHED' : 'IN_REVIEW');
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded-xs" />
        <div className="h-48 bg-gray-100 rounded-xs" />
      </div>
    );
  }

  if (editWindowExpired) {
    return (
      <div className="w-full max-w-4xl space-y-4">
        <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
          Editing window expired
        </h1>
        <p className="text-sm text-gray-600">
          Editors can change a published article for 24 hours. After that, only an admin can revise it.
        </p>
        <Button type="button" variant="outline" onClick={() => navigate('/newsroom')}>
          Back to newsroom
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
          {articleId ? 'Edit Article' : 'New Article'}
        </h1>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
          <Button type="button" variant="outline" onClick={() => save('DRAFT')} disabled={saving || imageUploading} className="justify-center">
            <Save size={15} className="mr-1.5" />
            {saving ? 'Saving…' : imageUploading ? 'Uploading image…' : 'Save Draft'}
          </Button>
          <Button type="button" variant="savanna" onClick={submitArticle} disabled={saving || imageUploading} className="justify-center">
            <Send size={15} className="mr-1.5" />
            {imageUploading ? 'Uploading image…' : isAdmin ? 'Publish' : 'Submit for review'}
          </Button>
        </div>
      </div>

      {serverError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xs" role="alert">
          {serverError}
        </div>
      )}
      {saveMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xs" role="status">
          {saveMessage}
        </div>
      )}

      {/* Title */}
      <Input
        label="Headline"
        name="title"
        value={form.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="Article headline…"
      />

      {/* Excerpt */}
      <div>
        <label className="text-sm font-medium text-[var(--color-ink)]">Excerpt / Deck</label>
        <textarea
          name="excerpt"
          rows={2}
          value={form.excerpt}
          onChange={handleChange}
          placeholder="One-sentence summary shown in article cards…"
          className="mt-1 w-full border border-gray-300 rounded-xs px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] resize-y"
        />
        {errors.excerpt && <p className="text-xs text-red-600 mt-1">{errors.excerpt}</p>}
      </div>

      {/* Content */}
      <div>
        <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            {contentView === 'write' ? (
              <label htmlFor="article-content" className="text-sm font-medium text-[var(--color-ink)]">
                Body Content
              </label>
            ) : (
              <p className="text-sm font-medium text-[var(--color-ink)]">Body Content</p>
            )}
            <p className="mt-0.5 text-xs text-gray-500">
              Use Markdown to structure your story. Preview it before publishing.
            </p>
          </div>
          <div className="inline-flex rounded border border-[var(--color-line)] bg-white p-1" aria-label="Article content view">
            {['write', 'preview'].map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setContentView(view)}
                aria-pressed={contentView === view}
                className={`rounded px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  contentView === view
                    ? 'bg-[var(--color-ink)] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {view}
              </button>
            ))}
          </div>
        </div>
        {errors.content && <p className="text-xs text-red-600 mt-0.5">{errors.content}</p>}
        {contentView === 'write' ? (
          <textarea
            id="article-content"
            name="content"
            rows={14}
            value={form.content}
            onChange={handleChange}
            placeholder={'Start with a strong opening paragraph…\n\n## Add a section heading\n\nWrite your paragraphs here.'}
            aria-describedby="markdown-guide"
            className={`cms-writing-area mt-1 w-full min-h-64 border rounded-xs px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] resize-y ${
              errors.content ? 'border-red-500' : 'border-gray-300'
            }`}
          />
        ) : (
          <div className="article-preview mt-1 min-h-64 rounded border border-[var(--color-line)] bg-[#fffefa] px-5 py-6 sm:px-8 sm:py-8">
            {form.title.trim() && <h1>{form.title}</h1>}
            {form.excerpt.trim() && <p className="article-preview-deck">{form.excerpt}</p>}
            {form.content.trim() ? (
              <div className="article-body">
                <MarkdownContent content={form.content} />
              </div>
            ) : (
              <p className="text-sm text-gray-400">Your article preview will appear here as you write.</p>
            )}
          </div>
        )}
        <div id="markdown-guide" className="markdown-guide mt-3 flex flex-wrap gap-x-4 gap-y-2 rounded border border-[var(--color-line)] bg-white/70 px-3 py-2.5 text-xs text-gray-600">
          <span><code># Heading</code> Main section</span>
          <span><code>## Heading</code> Subsection</span>
          <span><code>**text**</code> Bold</span>
          <span><code>*text*</code> Italic</span>
          <span><code>&gt; quote</code> Pull quote</span>
          <span><code>- item</code> Bulleted list</span>
        </div>
      </div>

      {/* Meta row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Category */}
        <div>
          <label htmlFor="category" className="text-sm font-medium text-[var(--color-ink)]">
            Category <span className="text-red-600">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            disabled={categoriesLoading}
            aria-invalid={Boolean(errors.category)}
            className={`mt-1 w-full border rounded-xs px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] bg-white disabled:bg-gray-100 disabled:text-gray-400 ${
              errors.category ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">
              {categoriesLoading
                ? 'Loading categories…'
                : categories.length === 0
                  ? 'No categories available'
                  : 'Select a category'}
            </option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
          {categoriesError && (
            <p className="text-xs text-red-600 mt-1">{categoriesError}</p>
          )}
        </div>

        {/* Tags */}
        <Input
          label="Tags (comma-separated)"
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="politics, east africa, climate"
        />
      </div>

      {/* URL Slug */}
      <Input
        label="URL Slug (optional)"
        name="slug"
        value={form.slug}
        onChange={handleChange}
        placeholder="auto-generated-from-headline"
        helperText="Lowercase words separated by hyphens. Leave blank to generate automatically."
      />

      {!isSubmitter && (
        <section className="bg-white border border-gray-200 rounded-sm p-4 sm:p-5 space-y-4">
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--color-ink)]">
              Search &amp; Social SEO
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Customize how this story appears in Google Search and social cards. Defaults to headline and excerpt if left blank.
            </p>
          </div>

          <Input
            label={`SEO Title (${form.seoMetaTitle.length}/70)`}
            name="seoMetaTitle"
            maxLength={70}
            value={form.seoMetaTitle}
            onChange={handleChange}
            error={errors.seoMetaTitle}
            placeholder={form.title || 'Concise headline for search engines…'}
          />

          <div>
            <label htmlFor="seoMetaDescription" className="text-sm font-medium text-[var(--color-ink)]">
              Meta Description ({form.seoMetaDescription.length}/170)
            </label>
            <textarea
              id="seoMetaDescription"
              name="seoMetaDescription"
              rows={2}
              maxLength={170}
              value={form.seoMetaDescription}
              onChange={handleChange}
              placeholder={form.excerpt || 'Compelling summary for search snippets…'}
              className={`mt-1 w-full border rounded-xs px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] resize-y ${
                errors.seoMetaDescription ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.seoMetaDescription && (
              <p className="text-xs text-red-600 mt-1">{errors.seoMetaDescription}</p>
            )}
          </div>

          <Input
            label="SEO Keywords (comma-separated)"
            name="seoKeywords"
            value={form.seoKeywords}
            onChange={handleChange}
            placeholder="kenya economy, central bank, east africa trade"
          />

          <div className="bg-gray-50 border border-gray-200 rounded-xs p-3 space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
              Search Preview
            </p>
            <p className="text-sm font-medium text-blue-700 truncate">
              {(form.seoMetaTitle || form.title || 'Article headline').trim()} | Daymark
            </p>
            <p className="text-xs text-green-700 truncate">
              /article/{form.slug.trim() || 'your-story-slug'}
            </p>
            <p className="text-xs text-gray-600 line-clamp-2">
              {(form.seoMetaDescription || form.excerpt || 'Your story summary appears here.').trim()}
            </p>
          </div>
        </section>
      )}

      {!isSubmitter && (
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
          {[
            { name: 'isFeatured', label: 'Featured story' },
            { name: 'isBreaking', label: 'Breaking news' },
          ].map(({ name, label }) => (
            <label key={name} className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                name={name}
                checked={form[name]}
                onChange={handleChange}
                className="w-4 h-4 accent-[var(--color-savanna)]"
              />
              <span className="text-sm text-[var(--color-ink)]">{label}</span>
            </label>
          ))}
        </div>
      )}

      {/* Featured image */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-[var(--color-ink)]">Featured Image</label>
          <button
            type="button"
            onClick={() => setShowMediaPicker(true)}
            className="inline-flex items-center gap-1 text-xs text-[var(--color-savanna)] hover:underline"
          >
            <Image size={13} />
            Pick from library
          </button>
        </div>

        {featuredImage ? (
          <div className="relative inline-block">
            <img
              src={featuredImage.publicUrl}
              alt={featuredImage.altText || 'Featured'}
              className="h-40 w-auto rounded-xs border border-gray-200 object-cover"
            />
            <button
              onClick={() => setFeaturedImage(null)}
              className="absolute top-1 right-1 bg-black/50 text-white text-xs px-2 py-0.5 rounded-xs hover:bg-black/70"
            >
              Remove
            </button>
          </div>
        ) : (
          <R2Uploader
            onUploaded={setFeaturedImage}
            onUploadStateChange={setImageUploading}
            label="Upload featured image"
          />
        )}
        {errors.featuredImage && <p className="mt-1 text-xs text-red-600">{errors.featuredImage}</p>}
      </div>

      <MediaPickerModal
        isOpen={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={(m) => { setFeaturedImage(m); setShowMediaPicker(false); }}
        onUploadStateChange={setImageUploading}
      />
    </div>
  );
}
