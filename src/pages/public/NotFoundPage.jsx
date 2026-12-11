import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SEOHead from '../../components/SEOHead';

export default function NotFoundPage({ story = false }) {
  const title = story ? 'Story not found' : 'Page not found';

  return (
    <>
      <SEOHead
        title={`${title} | Daymark`}
        description="The page you requested could not be found."
        url={`${window.location.origin}${window.location.pathname}`}
        robots="noindex,follow"
      />
      <section className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-[var(--color-savanna)]">
          404
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[var(--color-ink)]">
          {title}
        </h1>
        <p className="mt-3 text-gray-600">
          {story
            ? 'This story may have been moved or is no longer available.'
            : 'The address may be incorrect, or the page may have moved.'}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-8 text-sm font-semibold text-[var(--color-savanna)] hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Return to Daymark
        </Link>
      </section>
    </>
  );
}
