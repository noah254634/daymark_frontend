import { Link } from 'react-router-dom';
import { Clock, Eye, Calendar } from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import ShareBar from './ShareBar';
import useScrollProgress from '../../../hooks/useScrollProgress';
import { formatDate, formatRelativeTime } from '../../../utils/formatDate';

/**
 * Full-width article reader layout.
 * Expects `article` matching the shape returned by articleApi.
 */
export default function ArticleReader({ article }) {
  const progress = useScrollProgress();

  if (!article) return null;

  const {
    title,
    excerpt,
    content,
    featuredImage,
    byline,
    publishedAt,
    readingTimeMinutes,
    viewCount,
    tags = [],
    isBreaking,
    isFeatured,
    category,
  } = article;

  return (
    <>
      {/* Reading progress bar */}
      <div
        className="fixed top-0 left-0 z-50 h-0.5 bg-[var(--color-savanna)] transition-all duration-100"
        style={{ width: `${progress}%` }}
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuenow={Math.round(progress)}
      />

      <article className="max-w-3xl mx-auto px-4 py-10">
        {/* Category + badges */}
        <div className="flex items-center gap-2 mb-4">
          {isBreaking && <Badge variant="breaking">Breaking</Badge>}
          {isFeatured && <Badge variant="savanna">Featured</Badge>}
          {category && (
            <Link
              to={`/category/${category.slug}`}
              className="text-xs font-semibold uppercase tracking-wider text-[var(--color-savanna)] hover:underline"
            >
              {category.name}
            </Link>
          )}
        </div>

        {/* Headline */}
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-ink)] leading-tight mb-4">
          {title}
        </h1>

        {/* Excerpt / deck */}
        {excerpt && (
          <p className="text-lg text-gray-600 leading-relaxed mb-6 border-l-4 border-[var(--color-savanna)] pl-4 italic">
            {excerpt}
          </p>
        )}

        {/* Byline row */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
          {byline && (
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              {byline}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-gray-500 ml-auto flex-wrap">
            {publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                <time dateTime={publishedAt} title={formatDate(publishedAt)}>
                  {formatRelativeTime(publishedAt)}
                </time>
              </span>
            )}
            {readingTimeMinutes > 0 && (
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {readingTimeMinutes} min read
              </span>
            )}
            {viewCount > 0 && (
              <span className="flex items-center gap-1">
                <Eye size={12} />
                {viewCount.toLocaleString()} views
              </span>
            )}
          </div>
        </div>

        {/* Featured image */}
        {featuredImage?.publicUrl && (
          <figure className="mb-8 -mx-4 sm:mx-0">
            <img
              src={featuredImage.publicUrl}
              alt={featuredImage.altText || title}
              className="w-full object-cover rounded-xs max-h-[520px]"
            />
            {featuredImage.caption && (
              <figcaption className="mt-2 text-xs text-center text-gray-400 italic px-4">
                {featuredImage.caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Article body */}
        <div className="article-body prose prose-lg max-w-none text-[var(--color-ink)]">
          <ArticleBody content={content} />
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-gray-200 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag._id || tag}
                to={`/search?tag=${tag.slug || tag}`}
                className="px-3 py-1 text-xs border border-gray-300 rounded-full text-gray-600 hover:border-[var(--color-savanna)] hover:text-[var(--color-savanna)] transition-colors"
              >
                #{tag.name || tag}
              </Link>
            ))}
          </div>
        )}

        {/* Share bar */}
        <ShareBar title={title} />
      </article>
    </>
  );
}

/** Renders content — handles plain string, array of blocks, or raw HTML string */
function ArticleBody({ content }) {
  if (!content) return null;

  // Plain string — render as paragraphs
  if (typeof content === 'string') {
    return content
      .split(/\r?\n(?:[ \t]*\r?\n)+/)
      .filter(Boolean)
      .map((para, i) => (
        <p key={i} className="mb-4 leading-relaxed">
          {para}
        </p>
      ));
  }

  // Array of content blocks (structured editor output)
  if (Array.isArray(content)) {
    return content.map((block, i) => <ContentBlock key={i} block={block} />);
  }

  // Object with `html` property
  if (content?.html) {
    return (
      <div dangerouslySetInnerHTML={{ __html: content.html }} />
    );
  }

  return null;
}

function ContentBlock({ block }) {
  switch (block.type) {
    case 'paragraph':
      return <p className="mb-4 leading-relaxed">{block.text}</p>;
    case 'heading':
      return (
        <h2 className="font-serif text-2xl font-bold text-[var(--color-ink)] mt-8 mb-4">
          {block.text}
        </h2>
      );
    case 'subheading':
      return (
        <h3 className="font-serif text-xl font-semibold text-[var(--color-ink)] mt-6 mb-3">
          {block.text}
        </h3>
      );
    case 'quote':
      return (
        <blockquote className="border-l-4 border-[var(--color-savanna)] pl-6 my-6 italic text-gray-700 text-xl">
          {block.text}
          {block.attribution && (
            <footer className="mt-2 text-sm not-italic text-gray-500">
              — {block.attribution}
            </footer>
          )}
        </blockquote>
      );
    case 'image':
      return (
        <figure className="my-8">
          <img src={block.url} alt={block.alt || ''} className="w-full rounded-xs" />
          {block.caption && (
            <figcaption className="mt-2 text-xs text-center text-gray-400 italic">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    case 'list':
      return (
        <ul className="list-disc list-inside mb-4 space-y-1 text-gray-800">
          {(block.items || []).map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      );
    default:
      return null;
  }
}
